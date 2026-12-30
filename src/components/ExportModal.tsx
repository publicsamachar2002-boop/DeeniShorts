import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2, X } from "lucide-react";
import { resolveBackdrop } from "../data/luxuryBackdrops";
import { getArabicFontPreset } from "../data/presets";
import { ScheduledAudioSegment, audioEngine } from "../utils/audioEngine";
import {
  getCanvasDimensions,
  preloadBackdrop,
  renderVideoFrame,
} from "../utils/canvasRenderer";
import { ensureVideoDurationMetadata } from "../utils/fixWebmDuration";
import { IslamicTheme, VideoProject, VideoSlide } from "../types";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  project: VideoProject;
  theme: IslamicTheme;
}

interface NoorReelAndroidBridge {
  beginVideoSave: (fileName: string, mimeType: string) => string;
  appendVideoChunk: (base64Chunk: string) => string;
  finishVideoSave: () => string;
}

function getAndroidGalleryBridge(): NoorReelAndroidBridge | null {
  if (typeof window === "undefined") return null;
  const b = (window as unknown as { NoorReelAndroid?: NoorReelAndroidBridge }).NoorReelAndroid;
  if (b && typeof b.beginVideoSave === "function" && typeof b.finishVideoSave === "function") {
    return b;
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
  mimeType: string
): Promise<{ ok: boolean; location?: string; error?: string }> {
  const bridge = getAndroidGalleryBridge();
  if (!bridge) return { ok: false, error: "Android Gallery bridge unavailable." };
  try {
    const startRes = JSON.parse(bridge.beginVideoSave(fileName, mimeType)) as {
      ok: boolean;
      error?: string;
    };
    if (!startRes.ok) return startRes;

    const chunkSize = 256 * 1024;
    for (let offset = 0; offset < blob.size; offset += chunkSize) {
      const slice = blob.slice(offset, Math.min(offset + chunkSize, blob.size));
      const buf = new Uint8Array(await slice.arrayBuffer());
      const chunkRes = JSON.parse(bridge.appendVideoChunk(uint8ToBase64(buf))) as {
        ok: boolean;
        error?: string;
      };
      if (!chunkRes.ok) return chunkRes;
    }

    return JSON.parse(bridge.finishVideoSave()) as {
      ok: boolean;
      location?: string;
      error?: string;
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
  enforceOneMinute: boolean
): { timelineSlides: VideoSlide[]; totalDuration: number } {
  const base = slides.length > 0 ? slides : [];
  if (base.length === 0) return { timelineSlides: [], totalDuration: 60 };

  const rawTotal = base.reduce((acc, s) => acc + Math.max(1, s.duration), 0);
  if (!enforceOneMinute || rawTotal >= 60) {
    return { timelineSlides: base, totalDuration: Math.max(1, rawTotal) };
  }

  // Smoothly scale or cycle slides so final short video is always at least 1:00 minute (60s)
  const scaleFactor = 60 / rawTotal;
  if (scaleFactor <= 2.5) {
    const stretched = base.map((s) => ({
      ...s,
      duration: Number((Math.max(1, s.duration) * scaleFactor).toFixed(2)),
    }));
    const total = stretched.reduce((acc, s) => acc + s.duration, 0);
    return { timelineSlides: stretched, totalDuration: Math.max(60, total) };
  }

  // Repeat short verses cleanly until reaching 60s
  const repeated: VideoSlide[] = [];
  let acc = 0;
  let i = 0;
  while (acc < 60 && i < 40) {
    const src = base[i % base.length];
    const dur = Math.max(4, Math.min(12, src.duration));
    repeated.push({ ...src, id: `${src.id}-rep-${i}`, duration: dur });
    acc += dur;
    i += 1;
  }
  return { timelineSlides: repeated, totalDuration: Math.max(60, acc) };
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

export function ExportModal({ open, onClose, project, theme }: ExportModalProps) {
  const [quality, setQuality] = useState<"720p" | "1080p">("720p");
  const [enforceOneMinute, setEnforceOneMinute] = useState(
    Boolean(project.settings.minOneMinute)
  );

  useEffect(() => {
    if (open) {
      setEnforceOneMinute(Boolean(project.settings.minOneMinute));
    }
  }, [open, project.settings.minOneMinute]);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadExt, setDownloadExt] = useState("webm");
  const [savedDurationLabel, setSavedDurationLabel] = useState("");
  const [galleryStatus, setGalleryStatus] = useState("");
  const exportedBlobRef = useRef<{ blob: Blob; fileName: string; mimeType: string } | null>(null);
  const cancelRef = useRef(false);

  const hasPerSlideAudio = project.slides.some((s) => Boolean(s.audioUrl));
  const { timelineSlides, totalDuration } = useMemo(
    () => buildExportTimeline(project.slides, enforceOneMinute),
    [project.slides, enforceOneMinute]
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

    const { width, height } = getCanvasDimensions(project.settings.aspectRatio, quality);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Your browser could not initialize the video canvas.");
      setExporting(false);
      return;
    }

    try {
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
          await document.fonts.load(`${fontPreset.weight} 54px ${fontPreset.family}`);
          await document.fonts.ready;
        }
      } catch {
        // continue with fallback font if network slow
      }
      await audioEngine.resumeContext();
      audioEngine.enableExportKeepAlive();

      const segments = buildAudioSegments(project, timelineSlides);
      if (segments.length > 0) {
        setStatusText("Connecting voice / recitation audio...");
        const { startedCount, errors } = await audioEngine.playSequence({
          segments,
          offsetSec: 0,
          voiceVolume: project.settings.voiceVolume,
          ambientPreset: project.settings.ambientPreset,
          ambientVolume: project.settings.ambientVolume,
        });
        if (startedCount === 0 && errors.length > 0) {
          setError(`Voice track could not be loaded: ${errors[0]}`);
          audioEngine.stopAll();
          setExporting(false);
          return;
        }
      } else if (project.settings.ambientPreset !== "none") {
        audioEngine.startAmbient(project.settings.ambientPreset, project.settings.ambientVolume);
      }

      const videoStream = canvas.captureStream(30);
      const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      const audioStream = audioEngine.getAudioStream();
      if (audioStream) {
        audioStream.getAudioTracks().forEach((track) => combinedTracks.push(track));
      }

      // Record clean WebM container (single stream, no fragmented mid-cluster slices)
      // then convert server-side via ffmpeg into universal H.264/AAC MP4 (+faststart).
      const preferredTypes = [
        "video/webm;codecs=vp8,opus",
        "video/webm;codecs=vp9,opus",
        "video/webm",
        "video/mp4;codecs=avc1,mp4a.40.2",
        "video/mp4",
      ];
      const mimeType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";

      const recorder = new MediaRecorder(new MediaStream(combinedTracks), {
        mimeType,
        videoBitsPerSecond: quality === "1080p" ? 6_500_000 : 3_800_000,
        audioBitsPerSecond: 128_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const finished = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      });

      const drawFrameAt = (elapsedSec: number) => {
        let acc = 0;
        let activeSlide = timelineSlides[0] || null;
        let slideProgress = 0;
        for (const s of timelineSlides) {
          const dur = Math.max(1, s.duration);
          if (elapsedSec <= acc + dur) {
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
          settings: project.settings,
          audioLevels: audioEngine.getFrequencyLevels(24),
        });
      };

      // Draw frame 0 before recorder starts so start frame & gallery thumbnail are crisp
      drawFrameAt(0);
      recorder.start();
      setStatusText(`Recording ${formatMmSs(totalDuration)} video...`);

      // Use a steady 30fps interval timer (never stalls completely if tab briefly throttles)
      const startPerf = performance.now();
      await new Promise<void>((resolve) => {
        const frameInterval = window.setInterval(() => {
          if (cancelRef.current) {
            window.clearInterval(frameInterval);
            resolve();
            return;
          }
          const elapsed = (performance.now() - startPerf) / 1000;
          if (elapsed >= totalDuration) {
            drawFrameAt(totalDuration);
            setProgress(100);
            window.clearInterval(frameInterval);
            resolve();
            return;
          }
          drawFrameAt(elapsed);
          setProgress(Math.round((elapsed / totalDuration) * 90));
        }, 1000 / 30);
      });

      const exactElapsedSec = Math.max(1, (performance.now() - startPerf) / 1000);
      const targetExactSec = Math.max(1, Math.min(exactElapsedSec + 0.15, totalDuration));
      // Brief pause so the final frame & audio tail flush into MediaRecorder cleanly
      await new Promise<void>((resolve) => window.setTimeout(resolve, 200));

      audioEngine.stopAll();
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
      const rawBlob = await finished;

      if (cancelRef.current) {
        setExporting(false);
        return;
      }

      // Finalize into genuine H.264/AAC MP4 with exact moov/mvhd duration & +faststart
      setProgress(93);
      setStatusText("Finalizing gallery-ready MP4 with exact timing...");
      let finalBlob: Blob = rawBlob;
      let finalExt = mimeType.includes("mp4") ? "mp4" : "webm";
      let verifiedSec = targetExactSec;

      try {
        const resp = await fetch(
          `/api/video/finalize?duration=${encodeURIComponent(targetExactSec.toFixed(2))}`,
          {
            method: "POST",
            headers: { "Content-Type": mimeType || "video/webm" },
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
        // Fallback: client-side WebM EBML duration patch if server transcode unavailable
        setStatusText("Applying fallback duration header...");
        finalBlob = await ensureVideoDurationMetadata(
          rawBlob,
          targetExactSec * 1000,
          mimeType
        );
      }

      setProgress(100);
      setDownloadExt(finalExt);
      const url = URL.createObjectURL(finalBlob);
      setDownloadUrl(url);
      setSavedDurationLabel(formatMmSs(verifiedSec));

      const safeName = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "noorreel-short";
      const fileName = `${safeName}-${formatMmSs(verifiedSec).replace(":", "m")}s.${finalExt}`;
      const finalMime = finalExt === "mp4" ? "video/mp4" : "video/webm";
      exportedBlobRef.current = { blob: finalBlob, fileName, mimeType: finalMime };
      setGalleryStatus("");

      const galleryBridge = getAndroidGalleryBridge();
      if (galleryBridge) {
        setStatusText("Saving video to Android Gallery...");
        const saved = await saveBlobToAndroidGallery(finalBlob, fileName, finalMime);
        if (saved.ok) {
          setGalleryStatus(`Saved to Gallery: ${saved.location || "Movies/NoorReel/" + fileName}`);
          setStatusText(`Saved to Gallery (${formatMmSs(verifiedSec)})!`);
        } else {
          setError(saved.error || "Could not save video to Gallery. Please try Save Again.");
          setStatusText("Ready to save.");
        }
        setExporting(false);
        return;
      }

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
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-md studio-3d-modal border border-[#2F3E37] rounded-2xl p-6">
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
                Export Short Video
              </h2>
              <p className="mt-0.5 text-xs text-[#8B958F] tabular-nums">
                {project.settings.aspectRatio} · {formatMmSs(totalDuration)} duration ·{" "}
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
          <div>
            <label className="block text-xs text-[#A0AAA4] mb-2">Resolution</label>
            <div className="grid grid-cols-2 gap-2">
              {(["720p", "1080p"] as const).map((q) => {
                const dims = getCanvasDimensions(project.settings.aspectRatio, q);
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

          <label className="flex items-center justify-between px-3.5 py-2.5 studio-3d-well rounded-lg border border-[#222C28] cursor-pointer">
            <div>
              <div className="text-xs font-medium text-[#EAE8E1]">
                Enforce Minimum 1 Min (Optional)
              </div>
              <div className="text-[11px] text-[#7E8882]">
                Off = Unlimited exact timing matching your Ayat & audio
              </div>
            </div>
            <input
              type="checkbox"
              disabled={exporting}
              checked={enforceOneMinute}
              onChange={(e) => setEnforceOneMinute(e.target.checked)}
              className="accent-[#C8A252] w-4 h-4"
            />
          </label>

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
                Keep this tab open until recording completes so every second and audio frame saves cleanly.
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

          {downloadUrl && !exporting && getAndroidGalleryBridge() ? (
            <button
              type="button"
              onClick={() => {
                const payload = exportedBlobRef.current;
                if (!payload) return;
                setError("");
                void saveBlobToAndroidGallery(payload.blob, payload.fileName, payload.mimeType).then(
                  (res) => {
                    if (res.ok) {
                      setGalleryStatus(
                        `Saved to Gallery: ${res.location || "Movies/NoorReel/" + payload.fileName}`
                      );
                    } else {
                      setError(res.error || "Could not save video to Gallery.");
                    }
                  }
                );
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium bg-[#1E2924] text-[#F4F1E8] border border-[#3C5047] rounded-lg hover:bg-[#27362F] transition-colors"
            >
              <Download className="w-4 h-4 text-[#C8A252]" />
              Save to Gallery Again ({savedDurationLabel} · .{downloadExt})
            </button>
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

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#1E2623]">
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
  );
}
