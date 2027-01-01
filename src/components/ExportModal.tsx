import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImageDown, Loader2, X } from "lucide-react";
import { resolveBackdrop } from "../data/luxuryBackdrops";
import { getArabicFontPreset } from "../data/presets";
import { ScheduledAudioSegment, audioEngine } from "../utils/audioEngine";
import {
  getCanvasDimensions,
  preloadBackdrop,
  renderVideoFrame,
} from "../utils/canvasRenderer";
import { ensureVideoDurationMetadata } from "../utils/fixWebmDuration";
import { isNativeCapacitorApp } from "../utils/quranClient";
import { AspectRatioKey, IslamicTheme, VideoProject, VideoSlide } from "../types";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  project: VideoProject;
  theme: IslamicTheme;
  onChangeAspectRatio?: (ratio: AspectRatioKey) => void;
}

interface NoorReelGalleryPluginAPI {
  saveBegin: (opts: { fileName: string; mimeType: string }) => Promise<{ ok: boolean }>;
  saveChunk: (opts: { data: string }) => Promise<{ ok: boolean }>;
  saveFinish: (opts: {
    durationMs: number;
    width: number;
    height: number;
  }) => Promise<{
    ok: boolean;
    location?: string;
    uri?: string;
    bytes?: number;
    realDurationMs?: number;
  }>;
  setKeepScreenOn?: (opts: { enabled: boolean }) => Promise<{ ok: boolean }>;
  openLastVideo?: () => Promise<{ ok: boolean }>;
  shareLastVideo?: () => Promise<{ ok: boolean }>;
}

function getNativeGalleryPlugin(): NoorReelGalleryPluginAPI | null {
  if (typeof window === "undefined") return null;
  const cap = (
    window as unknown as {
      Capacitor?: { Plugins?: { NoorReelGallery?: NoorReelGalleryPluginAPI } };
    }
  ).Capacitor;
  const plugin = cap?.Plugins?.NoorReelGallery;
  if (
    plugin &&
    typeof plugin.saveBegin === "function" &&
    typeof plugin.saveChunk === "function" &&
    typeof plugin.saveFinish === "function"
  ) {
    return plugin;
  }
  return null;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

async function saveBlobToAndroidGallery(
  blob: Blob,
  fileName: string,
  mimeType: string,
  meta: { durationMs: number; width: number; height: number },
  onProgress?: (pct: number) => void
): Promise<{
  ok: boolean;
  location?: string;
  realDurationMs?: number;
  bytes?: number;
  error?: string;
}> {
  const plugin = getNativeGalleryPlugin();
  if (!plugin) {
    return {
      ok: false,
      error: "Gallery plugin unavailable in this build. Please update to the latest APK.",
    };
  }
  if (!blob || blob.size <= 0) {
    return { ok: false, error: "Recorded video is empty (0 bytes). Please try 720p HD." };
  }
  try {
    await plugin.saveBegin({ fileName, mimeType });

    const chunkSize = 256 * 1024;
    const totalChunks = Math.max(1, Math.ceil(blob.size / chunkSize));
    let chunkIdx = 0;
    for (let offset = 0; offset < blob.size; offset += chunkSize) {
      const slice = blob.slice(offset, Math.min(offset + chunkSize, blob.size));
      const buf = new Uint8Array(await slice.arrayBuffer());
      await plugin.saveChunk({ data: uint8ToBase64(buf) });
      chunkIdx += 1;
      onProgress?.(Math.round((chunkIdx / totalChunks) * 100));
    }

    const res = await plugin.saveFinish({
      durationMs: Math.max(1000, Math.round(meta.durationMs)),
      width: Math.round(meta.width),
      height: Math.round(meta.height),
    });
    return {
      ok: Boolean(res?.ok),
      location: res?.location,
      realDurationMs: res?.realDurationMs,
      bytes: res?.bytes,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not save video to Gallery.",
    };
  }
}

function buildExportTimeline(
  slides: VideoSlide[],
  targetMinSec: number,
  masterAudioDuration?: number
): { timelineSlides: VideoSlide[]; totalDuration: number } {
  const base = slides.length > 0 ? slides : [];
  if (base.length === 0) return { timelineSlides: [], totalDuration: Math.max(60, targetMinSec) };

  let workingSlides = base;
  let rawTotal = base.reduce((acc, s) => acc + Math.max(1, s.duration), 0);

  // Never clip before a continuous recorded/uploaded masterAudio track finishes!
  if (masterAudioDuration && masterAudioDuration > rawTotal + 0.5) {
    const audioScale = masterAudioDuration / Math.max(1, rawTotal);
    workingSlides = base.map((s) => ({
      ...s,
      duration: Number((Math.max(1, s.duration) * audioScale).toFixed(2)),
    }));
    rawTotal = workingSlides.reduce((acc, s) => acc + s.duration, 0);
  }

  if (targetMinSec <= 0 || rawTotal >= targetMinSec) {
    return { timelineSlides: workingSlides, totalDuration: Math.max(1, rawTotal) };
  }

  // Smoothly scale slides when close to the requested length (keeps gentle natural pacing)
  const scaleFactor = targetMinSec / rawTotal;
  if (scaleFactor <= 1.8) {
    const stretched = workingSlides.map((s) => ({
      ...s,
      duration: Number((Math.max(1, s.duration) * scaleFactor).toFixed(2)),
    }));
    const total = stretched.reduce((acc, s) => acc + s.duration, 0);
    return { timelineSlides: stretched, totalDuration: Math.max(targetMinSec, total) };
  }

  // Loop slides seamlessly to build full Long Videos (2 Min, 3 Min, 5 Min, 10 Min, 15 Min)
  const repeated: VideoSlide[] = [];
  let acc = 0;
  let i = 0;
  while (acc < targetMinSec && i < 240) {
    const src = workingSlides[i % workingSlides.length];
    const dur = Math.max(4, Math.min(15, src.duration));
    repeated.push({ ...src, id: `${src.id}-rep-${i}`, duration: dur });
    acc += dur;
    i += 1;
  }
  return { timelineSlides: repeated, totalDuration: Math.max(targetMinSec, acc) };
}

function buildAudioSegments(
  project: VideoProject,
  timelineSlides: VideoSlide[]
): ScheduledAudioSegment[] {
  if (project.masterAudio?.url) {
    return [{ url: project.masterAudio.url, startSec: 0 }];
  }
  const segments: ScheduledAudioSegment[] = [];
  let acc = 0;
  for (const s of timelineSlides) {
    if (s.audioUrl) {
      segments.push({ url: s.audioUrl, startSec: acc, durationSec: s.duration });
    }
    acc += Math.max(1, s.duration);
  }
  return segments;
}

export function ExportModal({
  open,
  onClose,
  project,
  theme,
  onChangeAspectRatio,
}: ExportModalProps) {
  const [quality, setQuality] = useState<"720p" | "1080p">("720p");
  const [exportFormat, setExportFormat] = useState<AspectRatioKey>(project.settings.aspectRatio);
  const [targetMinSec, setTargetMinSec] = useState<number>(
    project.settings.minOneMinute ? 60 : 0
  );

  useEffect(() => {
    if (open) {
      setExportFormat(project.settings.aspectRatio);
      setTargetMinSec(project.settings.minOneMinute ? 60 : 0);
    }
  }, [open, project.settings.aspectRatio, project.settings.minOneMinute]);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadExt, setDownloadExt] = useState("webm");
  const [savedDurationLabel, setSavedDurationLabel] = useState("");
  const [galleryStatus, setGalleryStatus] = useState("");
  const exportedBlobRef = useRef<{
    blob: Blob;
    fileName: string;
    mimeType: string;
    durationMs: number;
    width: number;
    height: number;
  } | null>(null);
  const cancelRef = useRef(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const hasPerSlideAudio = project.slides.some((s) => Boolean(s.audioUrl));
  const { timelineSlides, totalDuration } = useMemo(
    () => buildExportTimeline(project.slides, targetMinSec, project.masterAudio?.duration),
    [project.slides, targetMinSec, project.masterAudio?.duration]
  );

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  if (!open) return null;

  const formatMmSs = (sec: number) => {
    const whole = Math.max(0, Math.round(sec));
    return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(
      whole % 60
    ).padStart(2, "0")}`;
  };

  const handleClose = () => {
    cancelRef.current = true;
    audioEngine.stopAll();
    setExporting(false);
    onClose();
  };

  const handleExport = async () => {
    setError("");
    setProgress(0);
    setDownloadUrl(null);
    setSavedDurationLabel("");
    cancelRef.current = false;
    setExporting(true);
    setStatusText("Decoding audio & preparing 3D canvas...");

    const { width, height } = getCanvasDimensions(exportFormat, quality);
    // Use the visible live preview <canvas> inside the modal so Android WebView
    // ALWAYS composites every frame cleanly without culling or throttling at ~5s!
    const canvas = previewCanvasRef.current || document.createElement("canvas");
    const createdTempCanvas = canvas !== previewCanvasRef.current;
    canvas.width = width;
    canvas.height = height;
    if (createdTempCanvas) {
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if (createdTempCanvas) canvas.remove();
      setError("Your browser could not initialize the video canvas.");
      setExporting(false);
      return;
    }

    let wakeLock: { release?: () => Promise<void> } | null = null;
    try {
      void getNativeGalleryPlugin()?.setKeepScreenOn?.({ enabled: true });
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: string) => Promise<{ release?: () => Promise<void> }> };
        };
        if (nav.wakeLock?.request) {
          wakeLock = await nav.wakeLock.request("screen");
        }
      } catch {
        // ignore if unsupported
      }
      const bp = resolveBackdrop(project.settings.backdropPhoto);
      if (bp?.src) {
        const img = preloadBackdrop(bp.src);
        if (img && !img.complete) {
          await new Promise<void>((resolve) => {
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            window.setTimeout(done, 1500);
          });
        }
      }
      const fontPreset = getArabicFontPreset(project.settings.arabicFont);
      try {
        if ("fonts" in document) {
          await Promise.all([
            document.fonts.load(`${fontPreset.weight} 54px ${fontPreset.family}`),
            document.fonts.load(`700 28px "Amiri"`),
          ]);
          await document.fonts.ready;
        }
      } catch {
        // continue with fallback font if network slow
      }
      await audioEngine.resumeContext();
      audioEngine.enableExportKeepAlive();

      const inAndroidApk = Boolean(getNativeGalleryPlugin()) || isNativeCapacitorApp();

      // Pre-decode all audio buffers FIRST so recording & Qari recitation start together at 0.00s!
      const segments = buildAudioSegments(project, timelineSlides);
      if (segments.length > 0) {
        setStatusText("Preloading voice / recitation audio...");
        const preloaded = await Promise.allSettled(
          segments.map((seg) => audioEngine.decodeUrlToBuffer(seg.url))
        );
        const anyOk = preloaded.some((r) => r.status === "fulfilled");
        if (!anyOk) {
          const firstErr = preloaded.find((r) => r.status === "rejected") as
            | PromiseRejectedResult
            | undefined;
          setError(
            `Voice track could not load: ${
              firstErr?.reason instanceof Error ? firstErr.reason.message : "Check internet connection"
            }`
          );
          audioEngine.stopAll();
          setExporting(false);
          return;
        }
      }

      // Wait 2 animation frames so the visible export <canvas> is fully composited on screen
      // before captureStream() binds to it (prevents frozen/blank/truncated clips on Android!).
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const drawFrameAt = (elapsedSec: number) => {
        let acc = 0;
        let activeSlide = timelineSlides[timelineSlides.length - 1] || null;
        let slideProgress = 1;
        for (const s of timelineSlides) {
          const dur = Math.max(1, s.duration);
          if (elapsedSec < acc + dur) {
            activeSlide = s;
            slideProgress = Math.max(0, Math.min(1, (elapsedSec - acc) / dur));
            break;
          }
          acc += dur;
        }
        renderVideoFrame({
          ctx,
          width,
          height,
          theme,
          slide: activeSlide,
          slideProgress,
          globalTime: elapsedSec,
          settings: { ...project.settings, aspectRatio: exportFormat },
          audioLevels: audioEngine.getFrequencyLevels(24),
        });
      };

      // Draw frame 0 before recorder starts so start frame & gallery thumbnail are crisp
      drawFrameAt(0);

      const videoStream = canvas.captureStream(30);
      const videoTracks = videoStream.getVideoTracks();
      const primaryVideoTrack = videoTracks[0] as
        | (MediaStreamTrack & { requestFrame?: () => void })
        | undefined;
      const combinedTracks: MediaStreamTrack[] = [...videoTracks];
      const audioStream = audioEngine.getAudioStream();
      if (audioStream) {
        audioStream.getAudioTracks().forEach((track) => {
          if (track.readyState === "live") combinedTracks.push(track);
        });
      }
      const mediaStream = new MediaStream(combinedTracks);

      // Inside Android APK prefer native H.264/AAC MP4 with single contiguous container
      // so EVERY phone Gallery plays the complete 100% duration smoothly.
      const preferredTypes = inAndroidApk
        ? [
            "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
            "video/mp4;codecs=avc1,mp4a.40.2",
            "video/mp4",
            "video/webm;codecs=vp8,opus",
            "video/webm;codecs=vp9,opus",
            "video/webm",
          ]
        : [
            "video/webm;codecs=vp8,opus",
            "video/webm;codecs=vp9,opus",
            "video/webm",
            "video/mp4;codecs=avc1,mp4a.40.2",
            "video/mp4",
          ];

      const supportedCandidates = preferredTypes.filter(
        (t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)
      );
      const videoBps = inAndroidApk
        ? totalDuration > 300
          ? quality === "1080p"
            ? 1_800_000
            : 1_200_000
          : totalDuration > 120
          ? quality === "1080p"
            ? 2_400_000
            : 1_500_000
          : quality === "1080p"
          ? 3_200_000
          : 2_000_000
        : quality === "1080p"
        ? 6_500_000
        : 3_800_000;

      let recorder: MediaRecorder | null = null;
      let mimeType = supportedCandidates[0] || "";
      for (const candidate of [...supportedCandidates, ""]) {
        try {
          recorder = candidate
            ? new MediaRecorder(mediaStream, {
                mimeType: candidate,
                videoBitsPerSecond: videoBps,
                audioBitsPerSecond: 128_000,
              })
            : new MediaRecorder(mediaStream);
          mimeType = recorder.mimeType || candidate || "video/webm";
          break;
        } catch {
          recorder = null;
        }
      }
      if (!recorder) {
        throw new Error("This device does not support video recording.");
      }

      const chunks: BlobPart[] = [];
      let recorderErrMsg = "";
      let fatalStoppedEarly = false;
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onerror = (ev) => {
        const errEvt = ev as unknown as { error?: { message?: string } };
        recorderErrMsg = errEvt?.error?.message || "MediaRecorder encoding error";
      };

      // Build stop waiter WITHOUT starting a premature timer before recording finishes!
      let resolveStop!: (blob: Blob) => void;
      const finished = new Promise<Blob>((resolve) => {
        let done = false;
        resolveStop = (blob: Blob) => {
          if (done) return;
          done = true;
          resolve(blob);
        };
      });
      recorder.addEventListener(
        "stop",
        () => {
          resolveStop(new Blob(chunks, { type: mimeType || "video/webm" }));
        },
        { once: true }
      );

      // Use 1000ms chunks for WebM (prevents RAM drop + fixed by ensureVideoDurationMetadata)
      // and single contiguous stream for MP4 so Gallery players read full duration.
      const isWebmRec = mimeType.toLowerCase().includes("webm");
      if (isWebmRec) {
        recorder.start(1000);
      } else {
        recorder.start();
      }

      // Launch pre-decoded voice / ambient audio right at 0.00s in lockstep!
      if (segments.length > 0) {
        await audioEngine.playSequence({
          segments,
          offsetSec: 0,
          voiceVolume: project.settings.voiceVolume,
          ambientPreset: project.settings.ambientPreset,
          ambientVolume: project.settings.ambientVolume,
          fx: {
            echoPreset: project.settings.echoPreset,
            echoAmount: project.settings.echoAmount,
            echoDelay: project.settings.echoDelay,
            voiceChangerId: project.settings.voiceChangerId,
          },
        });
      } else if (project.settings.ambientPreset !== "none") {
        audioEngine.startAmbient(project.settings.ambientPreset, project.settings.ambientVolume);
      }

      setStatusText(`Recording 00:00 / ${formatMmSs(totalDuration)}...`);

      // Non-overlapping self-scheduling frame loop (never piles up heavy frames on Android CPUs)
      const startPerf = performance.now();
      let lastLabelSec = -1;
      await new Promise<void>((resolve) => {
        let stopped = false;
        const step = () => {
          if (stopped) return;
          if (cancelRef.current) {
            stopped = true;
            resolve();
            return;
          }
          if (recorder && recorder.state === "inactive") {
            fatalStoppedEarly = true;
            stopped = true;
            resolve();
            return;
          }
          const elapsed = (performance.now() - startPerf) / 1000;
          if (elapsed >= totalDuration) {
            drawFrameAt(totalDuration);
            try {
              primaryVideoTrack?.requestFrame?.();
            } catch {
              // ignore
            }
            setProgress(90);
            stopped = true;
            resolve();
            return;
          }
          drawFrameAt(elapsed);
          try {
            primaryVideoTrack?.requestFrame?.();
          } catch {
            // ignore
          }
          const wholeSec = Math.floor(elapsed);
          if (wholeSec !== lastLabelSec) {
            lastLabelSec = wholeSec;
            setStatusText(
              `Recording ${formatMmSs(wholeSec)} / ${formatMmSs(totalDuration)}...`
            );
          }
          setProgress(Math.round((elapsed / totalDuration) * 88));
          const frameCostMs = performance.now() - (startPerf + elapsed * 1000);
          const nextDelay = Math.max(8, Math.round(1000 / 30 - frameCostMs));
          window.setTimeout(step, nextDelay);
        };
        step();
      });

      const exactElapsedSec = Math.max(1, (performance.now() - startPerf) / 1000);
      const targetExactSec = Math.max(1, Math.min(exactElapsedSec + 0.1, totalDuration));
      // Hold final frame briefly so the complete ending & audio tail flush into the container
      drawFrameAt(totalDuration);
      try {
        primaryVideoTrack?.requestFrame?.();
      } catch {
        // ignore
      }
      await new Promise<void>((resolve) => window.setTimeout(resolve, 600));

      audioEngine.stopAll();
      if (recorder.state !== "inactive") {
        setStatusText("Finalizing video frames...");
        // Only start flush timeout RIGHT when stopping, scaled cleanly for long 8+ min videos
        const flushTimeoutMs = Math.max(15000, Math.min(60000, Math.round(totalDuration * 80)));
        const flushTimer = window.setTimeout(() => {
          resolveStop(new Blob(chunks, { type: mimeType || "video/webm" }));
        }, flushTimeoutMs);
        try {
          recorder.stop();
        } catch {
          window.clearTimeout(flushTimer);
          resolveStop(new Blob(chunks, { type: mimeType || "video/webm" }));
        }
        const rawBlobFlush = await finished;
        window.clearTimeout(flushTimer);
        if (fatalStoppedEarly && !cancelRef.current && rawBlobFlush.size === 0) {
          throw new Error(recorderErrMsg || "Recorder stopped unexpectedly before finishing.");
        }
      }
      const rawBlob = await finished;

      if (cancelRef.current) {
        setExporting(false);
        return;
      }
      if (fatalStoppedEarly && exactElapsedSec < totalDuration * 0.85) {
        throw new Error(
          `Recording stopped early at ${formatMmSs(exactElapsedSec)}${
            recorderErrMsg ? ` (${recorderErrMsg})` : ""
          }. Please try 720p HD and keep the app open.`
        );
      }
      if (!rawBlob || rawBlob.size === 0) {
        throw new Error("Export produced an empty video (0 bytes). Try 720p HD resolution.");
      }

      // Match extension & MIME type strictly to the actual recorded bytes
      const actualMime = (rawBlob.type || mimeType || "video/webm").split(";")[0].trim().toLowerCase();
      let finalBlob: Blob = rawBlob;
      let finalExt = actualMime.includes("mp4") ? "mp4" : "webm";
      let verifiedSec = targetExactSec;

      if (!inAndroidApk) {
        // Web mode: finalize via server ffmpeg into universal H.264/AAC MP4 (+faststart)
        setProgress(92);
        setStatusText("Finalizing gallery-ready MP4 with exact timing...");
        try {
          const resp = await fetch(
            `/api/video/finalize?duration=${encodeURIComponent(targetExactSec.toFixed(2))}`,
            {
              method: "POST",
              headers: { "Content-Type": actualMime || "video/webm" },
              body: rawBlob,
            }
          );
          if (!resp.ok) {
            throw new Error(`MP4 finalize status ${resp.status}`);
          }
          const mp4Blob = await resp.blob();
          if (mp4Blob.size > 0) {
            finalBlob = mp4Blob;
            finalExt = "mp4";
            const hdrDur = Number(resp.headers.get("X-Video-Duration") || 0);
            if (Number.isFinite(hdrDur) && hdrDur > 0) {
              verifiedSec = hdrDur;
            }
          }
        } catch {
          setStatusText("Applying fallback duration header...");
          finalBlob = await ensureVideoDurationMetadata(
            rawBlob,
            targetExactSec * 1000,
            actualMime
          );
        }
      } else if (finalExt === "webm") {
        // Android fallback WebM: patch EBML Duration header so Gallery shows exact full timing
        setProgress(92);
        setStatusText("Fixing exact video duration header...");
        finalBlob = await ensureVideoDurationMetadata(
          rawBlob,
          targetExactSec * 1000,
          actualMime
        );
      }

      setDownloadExt(finalExt);
      const url = URL.createObjectURL(finalBlob);
      setDownloadUrl(url);
      setSavedDurationLabel(formatMmSs(verifiedSec));

      const safeName = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "noorreel-short";
      const uniq = Date.now().toString().slice(-4);
      const fileName = `${safeName}-${formatMmSs(verifiedSec).replace(":", "m")}s-${uniq}.${finalExt}`;
      const finalMime = finalExt === "mp4" ? "video/mp4" : "video/webm";
      const saveMeta = {
        durationMs: Math.round(verifiedSec * 1000),
        width,
        height,
      };
      exportedBlobRef.current = { blob: finalBlob, fileName, mimeType: finalMime, ...saveMeta };
      setGalleryStatus("");

      const nativeGallery = getNativeGalleryPlugin();
      if (inAndroidApk) {
        setProgress(94);
        setStatusText("Saving video to Android Gallery...");
        if (!nativeGallery) {
          setError(
            "Please install the latest NoorReel APK from GitHub Releases so videos save directly to Gallery."
          );
          setStatusText("Ready to save.");
          setExporting(false);
          return;
        }
        const saved = await saveBlobToAndroidGallery(
          finalBlob,
          fileName,
          finalMime,
          saveMeta,
          (pct) => {
            setProgress(92 + Math.round(pct * 0.08));
            setStatusText(`Saving to Gallery... ${pct}%`);
          }
        );
        if (saved.ok) {
          const finalSec =
            saved.realDurationMs && saved.realDurationMs > 0
              ? saved.realDurationMs / 1000
              : verifiedSec;
          const sizeMb =
            saved.bytes && saved.bytes > 0
              ? ` · ${(saved.bytes / (1024 * 1024)).toFixed(1)} MB`
              : "";
          setSavedDurationLabel(formatMmSs(finalSec));
          setProgress(100);
          setGalleryStatus(
            `Saved to Gallery! (${formatMmSs(finalSec)}${sizeMb} · ${
              saved.location || "Movies/NoorReel/" + fileName
            })`
          );
          if (saved.realDurationMs && saved.realDurationMs > 0 && finalSec < totalDuration * 0.85) {
            setError(
              `Warning: Video saved with ${formatMmSs(finalSec)} instead of ${formatMmSs(
                totalDuration
              )}. Try 720p HD and keep the screen open until 100%.`
            );
          }
          setStatusText(`Saved to Gallery (${formatMmSs(finalSec)})!`);
        } else {
          setError(saved.error || "Could not save video to Gallery. Please tap Save Again.");
          setStatusText("Ready to save.");
        }
        setExporting(false);
        return;
      }

      setProgress(100);
      setStatusText(
        finalExt === "mp4"
          ? `Ready: Universal MP4 (${formatMmSs(verifiedSec)}) for Gallery.`
          : `Ready: Patched ${finalExt.toUpperCase()} (${formatMmSs(verifiedSec)}).`
      );
      setExporting(false);

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
    } catch (err) {
      audioEngine.stopAll();
      setError(
        err instanceof Error
          ? err.message
          : "Export failed in this browser. Try Chrome or Edge for full audio + video recording."
      );
      setExporting(false);
    } finally {
      void getNativeGalleryPlugin()?.setKeepScreenOn?.({ enabled: false });
      try {
        await wakeLock?.release?.();
      } catch {
        // ignore
      }
      if (createdTempCanvas) {
        canvas.remove();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto studio-3d-modal border border-[#2F3E37] rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1E2623]">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/noorreel-icon.png"
              alt="NoorReel"
              className="w-9 h-9 rounded-[22%] object-cover ring-1 ring-[#F4C44E]/25 shadow-md shrink-0"
            />
            <div>
              <h2
                id="export-modal-title"
                className="text-xl font-semibold text-[#F4F1E8] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Export Video (Short &amp; Long)
              </h2>
              <p className="mt-0.5 text-xs text-[#8B958F] tabular-nums">
                {exportFormat} · {formatMmSs(totalDuration)} duration ·{" "}
                {timelineSlides.length} slides
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close export modal"
            className="p-1.5 text-[#8B958F] hover:text-[#EAE8E1] rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-4">
          {/* Video Format: TikTok / Square / YouTube */}
          <div>
            <label className="block text-xs text-[#A0AAA4] mb-2">
              Video Size / Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "9:16", title: "TikTok", sub: "9:16 Reels" },
                  { id: "1:1", title: "Square", sub: "1:1 Post" },
                  { id: "16:9", title: "YouTube", sub: "16:9 Long" },
                ] as const
              ).map((fmt) => {
                const active = exportFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    disabled={exporting}
                    onClick={() => {
                      setExportFormat(fmt.id);
                      onChangeAspectRatio?.(fmt.id);
                    }}
                    className={`px-2.5 py-2.5 rounded-xl border text-center transition-all ${
                      active
                        ? "bg-[#1C2723] border-[#FFC847] text-white ring-1 ring-[#FFC847]/50"
                        : "studio-3d-well border-[#222B27] text-[#9BA49E] hover:border-[#3A4741]"
                    }`}
                  >
                    <div className="text-xs font-extrabold">{fmt.title}</div>
                    <div className="text-[10px] font-mono text-[#FFC847] mt-0.5">
                      {fmt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A0AAA4] mb-2">Resolution</label>
            <div className="grid grid-cols-2 gap-2">
              {(["720p", "1080p"] as const).map((q) => {
                const dims = getCanvasDimensions(exportFormat, q);
                return (
                  <button
                    key={q}
                    type="button"
                    disabled={exporting}
                    onClick={() => setQuality(q)}
                    className={`px-3 py-2.5 text-left rounded-lg border transition-colors ${
                      quality === q
                        ? "bg-[#1D2522] border-[#C8A252] text-[#F4F1E8]"
                        : "studio-3d-well border-[#222B27] text-[#9BA49E] hover:border-[#3A4741]"
                    }`}
                  >
                    <div className="text-sm font-medium">
                      {q === "1080p" ? "1080p Full HD" : "720p HD"}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#7F8983]">
                      {dims.width} × {dims.height}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Short or Long Video Duration Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#EAE8E1]">
                Video Length (Short / Long Video)
              </label>
              <span className="text-[11px] font-mono text-[#FFC847]">
                {formatMmSs(totalDuration)}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: "Auto", sec: 0 },
                { label: "1 Min", sec: 60 },
                { label: "2 Min", sec: 120 },
                { label: "3 Min", sec: 180 },
                { label: "5 Min", sec: 300 },
                { label: "10 Min", sec: 600 },
                { label: "15 Min", sec: 900 },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  disabled={exporting}
                  onClick={() => setTargetMinSec(opt.sec)}
                  className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition-all ${
                    targetMinSec === opt.sec
                      ? "bg-[#232010] border-[#FFC847] text-[#FFC847]"
                      : "studio-3d-well border-[#222B27] text-[#9BA49E] hover:border-[#3D4E47]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#7E8882]">
              {targetMinSec === 0
                ? "Auto: Poori Ayat / Audio ki exact timing."
                : `Long Video: Slides ${Math.round(targetMinSec / 60)} min tak smoothly repeat hokar save honge.`}
            </p>
          </div>

          <div className="text-xs text-[#8B958F] space-y-1.5 studio-3d-well p-3.5 rounded-lg border border-[#1E2623]">
            <div className="flex justify-between">
              <span>Theme</span>
              <span className="text-[#EAE8E1] truncate max-w-[200px]">{theme.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Ayat animation</span>
              <span className="text-[#EAE8E1] capitalize">
                {(project.settings.ayatAnimation || "celestialReveal").replace(/([A-Z])/g, " $1")}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Connected voice</span>
              <span className="text-[#C8A252] truncate max-w-[200px]">
                {project.masterAudio?.label
                  ? project.masterAudio.label
                  : hasPerSlideAudio
                  ? "Synced Quran recitation"
                  : "Ambient sound only"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Output format</span>
              <span className="text-[#8FC69E]">Universal MP4 (H.264 / AAC)</span>
            </div>
            <div className="flex justify-between">
              <span>Gallery timing</span>
              <span className="text-[#8FC69E]">Verified exact duration header</span>
            </div>
          </div>

          <div
            className={
              exporting
                ? "rounded-xl overflow-hidden border border-[#C8A252]/40 bg-black flex items-center justify-center max-h-44"
                : "hidden"
            }
          >
            <canvas
              ref={previewCanvasRef}
              className="w-auto max-w-full max-h-44 object-contain"
            />
          </div>

          {exporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D4CCB8] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8A252]" />
                  {statusText}
                </span>
                <span className="font-mono tabular-nums text-[#C8A252]">{progress}%</span>
              </div>
              <div className="h-2 w-full bg-[#1E2623] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C8A252] transition-[width] duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[11px] text-[#7F8983]">
                Keep this screen open until recording hits 100% so every second and audio frame saves cleanly.
              </p>
            </div>
          )}

          {error && (
            <p className="text-xs text-[#E58A7E] bg-[#2B1715] border border-[#522B27] rounded-lg p-3">
              {error}
            </p>
          )}

          {galleryStatus && !exporting && (
            <p className="text-xs text-[#9CE2B1] bg-[#102619] border border-[#2C6442] rounded-lg p-3">
              {galleryStatus}
            </p>
          )}

          {downloadUrl && !exporting && getNativeGalleryPlugin() ? (
            <div className="space-y-2">
              {galleryStatus && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void getNativeGalleryPlugin()?.openLastVideo?.()}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg studio-3d-btn-gold"
                  >
                    Open in Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => void getNativeGalleryPlugin()?.shareLastVideo?.()}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold bg-[#1E2924] text-[#F4F1E8] border border-[#3C5047] rounded-lg hover:bg-[#27362F] transition-colors"
                  >
                    Share Video
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  const payload = exportedBlobRef.current;
                  if (!payload) return;
                  setError("");
                  void saveBlobToAndroidGallery(
                    payload.blob,
                    payload.fileName,
                    payload.mimeType,
                    {
                      durationMs: payload.durationMs,
                      width: payload.width,
                      height: payload.height,
                    }
                  ).then((res) => {
                    if (res.ok) {
                      setGalleryStatus(
                        `Saved to Gallery! (${savedDurationLabel} · ${res.location || "Movies/NoorReel/" + payload.fileName})`
                      );
                    } else {
                      setError(res.error || "Could not save video to Gallery.");
                    }
                  });
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium bg-[#1E2924] text-[#F4F1E8] border border-[#3C5047] rounded-lg hover:bg-[#27362F] transition-colors"
              >
                <Download className="w-4 h-4 text-[#C8A252]" />
                Save to Gallery Again ({savedDurationLabel} · .{downloadExt})
              </button>
            </div>
          ) : (
            downloadUrl &&
            !exporting && (
              <a
                href={downloadUrl}
                download={`${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "noorreel"}.${downloadExt}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium bg-[#1E2924] text-[#F4F1E8] border border-[#3C5047] rounded-lg hover:bg-[#27362F] transition-colors"
              >
                <Download className="w-4 h-4 text-[#C8A252]" />
                Download Again ({savedDurationLabel} · .{downloadExt})
              </a>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-[#1E2623]">
          <button
            type="button"
            disabled={exporting}
            onClick={() => {
              try {
                const dims = getCanvasDimensions(exportFormat, quality);
                const off = document.createElement("canvas");
                off.width = dims.width;
                off.height = dims.height;
                const ctx = off.getContext("2d");
                if (!ctx) return;
                renderVideoFrame({
                  ctx,
                  width: dims.width,
                  height: dims.height,
                  theme,
                  slide: timelineSlides[0] || null,
                  slideProgress: 0.45,
                  globalTime: 2.2,
                  settings: { ...project.settings, aspectRatio: exportFormat },
                  audioLevels: Array.from({ length: 32 }, (_, i) =>
                    0.25 + 0.5 * Math.abs(Math.sin(i * 0.45 + 1.2))
                  ),
                });
                const pngUrl = off.toDataURL("image/png");
                const a = document.createElement("a");
                a.href = pngUrl;
                a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "noorreel"}-cover.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setGalleryStatus("Thumbnail Cover PNG saved!");
              } catch {
                setError("Could not generate thumbnail PNG.");
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold studio-3d-chip text-[#A7F3D0] border-[#34D399]/50 rounded-lg hover:border-[#34D399] disabled:opacity-50"
          >
            <ImageDown className="w-3.5 h-3.5" />
            Save Cover PNG
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-medium text-[#A0AAA4] hover:text-[#EAE8E1] rounded-lg"
            >
              {exporting ? "Cancel" : "Close"}
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport()}
              className="px-5 py-2 text-xs font-semibold rounded-lg studio-3d-btn-gold disabled:opacity-50"
            >
              {exporting ? "Recording..." : "Start Export"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
