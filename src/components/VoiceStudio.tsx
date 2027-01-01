import { useEffect, useRef, useState } from "react";
import {
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Smartphone,
  Sparkles,
  Square,
  Upload,
  Volume2,
  Wand2,
} from "lucide-react";
import {
  AI_VOICE_PRESETS,
  QUICK_SCRIPT_TOPICS,
  VOICE_LANGUAGES,
  VOICE_STYLES,
} from "../data/presets";
import { audioEngine } from "../utils/audioEngine";
import { extractWaveformPeaks, trimAndCleanAudio } from "../utils/audioTrim";
import { isNativeCapacitorApp } from "../utils/quranClient";
import { AudioTrackAsset, VideoSlide } from "../types";

interface VoiceStudioProps {
  currentAudio: AudioTrackAsset | null;
  onAttachAudio: (asset: AudioTrackAsset) => void;
  onApplySlides: (slides: VideoSlide[], title?: string) => void;
}

export function VoiceStudio({
  currentAudio,
  onAttachAudio,
  onApplySlides,
}: VoiceStudioProps) {
  const [mode, setMode] = useState<"record" | "upload" | "ai">("record");
  const [text, setText] = useState(
    "Beshak har mushkil ke saath aasani hai. Apne dil ko sukoon do, Allah par tawakkul rakho, aur yaad rakho ke raat jitni bhi gehri ho, Fajr zaroor aati hai."
  );
  const [voice, setVoice] = useState("Charon");
  const [language, setLanguage] = useState("hi-IN");
  const [styleId, setStyleId] = useState("serene");
  const [scriptTopic, setScriptTopic] = useState("");
  const [generatingVoice, setGeneratingVoice] = useState(false);
  const [generatingScript, setGeneratingScript] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [isTestingPreview, setIsTestingPreview] = useState(false);

  // Audio Trim & Noise Cut state
  const [waveform, setWaveform] = useState<number[]>([]);
  const [audioDur, setAudioDur] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [noiseReduce, setNoiseReduce] = useState(true);
  const [normalizeAudio, setNormalizeAudio] = useState(true);
  const [processingTrim, setProcessingTrim] = useState(false);
  const [trimOpen, setTrimOpen] = useState(false);

  // Live microphone recording state
  const [recState, setRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [recSeconds, setRecSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const meterCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneRecInputRef = useRef<HTMLInputElement | null>(null);

  const cleanupRecordingResources = () => {
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (meterRafRef.current) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (recStreamRef.current) {
      recStreamRef.current.getTracks().forEach((t) => t.stop());
      recStreamRef.current = null;
    }
    if (meterCtxRef.current) {
      void meterCtxRef.current.close().catch(() => {});
      meterCtxRef.current = null;
    }
    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
    };
  }, []);

  const activeAudioSrc = currentAudio?.url || generatedUrl || "";

  useEffect(() => {
    if (!activeAudioSrc || !trimOpen) return;
    let cancelled = false;
    extractWaveformPeaks(activeAudioSrc, 48)
      .then((res) => {
        if (cancelled) return;
        setWaveform(res.peaks);
        setAudioDur(res.duration);
        setTrimStart(0);
        setTrimEnd(Number(res.duration.toFixed(1)));
      })
      .catch(() => {
        if (!cancelled) {
          setWaveform([]);
          setAudioDur(currentAudio?.duration || 0);
          setTrimStart(0);
          setTrimEnd(currentAudio?.duration || 0);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeAudioSrc, trimOpen, currentAudio?.duration]);

  const handleApplyTrimAndClean = async () => {
    if (!activeAudioSrc || audioDur <= 0) return;
    setError("");
    setSuccessMsg("");
    setProcessingTrim(true);
    try {
      const safeStart = Math.max(0, Math.min(audioDur - 0.5, trimStart));
      const safeEnd = Math.max(safeStart + 0.5, Math.min(audioDur, trimEnd || audioDur));
      const result = await trimAndCleanAudio({
        url: activeAudioSrc,
        startSec: safeStart,
        endSec: safeEnd,
        noiseReduce,
        normalize: normalizeAudio,
      });
      setGeneratedUrl(result.dataUrl);
      onAttachAudio({
        id: `clean-${Date.now()}`,
        label: `${(currentAudio?.label || "Voice").replace(/\s*\(Cleaned\)$/i, "")} (Cleaned)`,
        source: "upload",
        url: result.dataUrl,
        duration: result.duration,
        mimeType: "audio/wav",
      });
      setTrimOpen(false);
      setSuccessMsg(
        `Audio trimmed & cleaned (${result.duration.toFixed(1)}s)${noiseReduce ? " · Noise reduced" : ""}!`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not trim audio.");
    } finally {
      setProcessingTrim(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleStartRecording = async () => {
    setError("");
    setSuccessMsg("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone recording is not supported on this device. Please use Upload Audio.");
      return;
    }
    try {
      await audioEngine.resumeContext();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      recStreamRef.current = stream;
      recChunksRef.current = [];

      // Live volume meter
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const mCtx = new AudioCtx();
        meterCtxRef.current = mCtx;
        const src = mCtx.createMediaStreamSource(stream);
        const analyser = mCtx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        const bins = new Uint8Array(analyser.frequencyBinCount);
        const tickMeter = () => {
          analyser.getByteFrequencyData(bins);
          let sum = 0;
          for (let i = 0; i < bins.length; i++) sum += bins[i];
          setMicLevel(Math.min(1, sum / (bins.length * 140)));
          meterRafRef.current = window.requestAnimationFrame(tickMeter);
        };
        meterRafRef.current = window.requestAnimationFrame(tickMeter);
      } catch {
        // meter optional
      }

      const preferredMime =
        typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || preferredMime || "audio/webm";
        const blob = new Blob(recChunksRef.current, { type: mime });
        cleanupRecordingResources();
        setRecState("idle");

        if (blob.size < 200) {
          setError("Recording was empty. Please speak closer to the mic and try again.");
          return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = typeof reader.result === "string" ? reader.result : "";
          if (!dataUrl) return;
          setGeneratedUrl(dataUrl);
          const duration = await audioEngine.probeDuration(dataUrl);
          onAttachAudio({
            id: `rec-${Date.now()}`,
            label: `My Voice Recording (${formatTimer(Math.round(duration || recSeconds))})`,
            source: "upload",
            url: dataUrl,
            duration: duration || recSeconds,
            mimeType: mime,
          });
          setSuccessMsg("Voice recorded & attached! Add Makkah Echo or Voice Changer in Audio tab.");
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecSeconds(0);
      setRecState("recording");
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      cleanupRecordingResources();
      setError(
        err instanceof Error && err.name === "NotAllowedError"
          ? "Microphone permission denied. Allow Mic permission in phone settings and try again."
          : "Could not start microphone. Please check mic access or use Upload Audio."
      );
    }
  };

  const handlePauseResume = () => {
    const rec = mediaRecorderRef.current;
    if (!rec) return;
    if (recState === "recording") {
      try {
        rec.pause();
      } catch {
        return;
      }
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      setRecState("paused");
    } else if (recState === "paused") {
      try {
        rec.resume();
      } catch {
        return;
      }
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
      setRecState("recording");
    }
  };

  const handleStopRecording = () => {
    const rec = mediaRecorderRef.current;
    if (!rec || rec.state === "inactive") return;
    rec.stop();
  };

  const handleGenerateScript = async (customTopic?: string) => {
    if (isNativeCapacitorApp()) {
      setError(
        "AI Script writer needs the online web server. Inside Android APK, Record your own voice, Upload MP3/WAV, or pick any of the 22 Quran Qaris!"
      );
      return;
    }
    const topic = (customTopic || scriptTopic || "Sabr and hope in difficult times").trim();
    setError("");
    setSuccessMsg("");
    setGeneratingScript(true);
    try {
      const langName =
        VOICE_LANGUAGES.find((l) => l.code === language)?.label || "Hinglish";
      const res = await fetch("/api/script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language: langName, slides: 3 }),
      });
      const data = (await res.json()) as {
        title?: string;
        narration?: string;
        reference?: string;
        slides?: Array<{ arabic: string; text: string; duration: number }>;
        error?: string;
      };
      if (!res.ok || data.error) {
        setError(data.error || "Could not write script.");
        return;
      }
      if (data.narration) setText(data.narration);
      if (Array.isArray(data.slides) && data.slides.length > 0) {
        const mapped: VideoSlide[] = data.slides.map((s, i) => ({
          id: `gen-${Date.now()}-${i}`,
          arabic: s.arabic || "",
          translation: s.text || "",
          reference: data.reference || "",
          duration: Math.max(4, Math.min(12, Number(s.duration) || 6)),
        }));
        onApplySlides(mapped, data.title);
        setSuccessMsg("AI script & slides added!");
      }
    } catch {
      setError("Network error while creating script.");
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleGenerateVoice = async () => {
    if (isNativeCapacitorApp()) {
      setError(
        "AI Voiceover server works in the Web Studio. In this APK, use Live Mic Recording, Upload your own MP3/WAV, or 22 Quran Qaris with Makkah Echo & 220+ Voice Changers!"
      );
      return;
    }
    if (!text.trim()) {
      setError("Enter narration text first.");
      return;
    }
    setError("");
    setSuccessMsg("");
    setGeneratingVoice(true);
    try {
      const selectedStyle =
        VOICE_STYLES.find((s) => s.id === styleId)?.instruction ||
        VOICE_STYLES[0].instruction;
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          voice,
          language,
          style: selectedStyle,
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || data.error || !data.audioBase64) {
        setError(data.error || "Voice generation failed.");
        return;
      }
      const mime = data.mimeType || "audio/wav";
      const dataUrl = `data:${mime};base64,${data.audioBase64}`;
      setGeneratedUrl(dataUrl);
      const duration = await audioEngine.probeDuration(dataUrl);

      onAttachAudio({
        id: `tts-${Date.now()}`,
        label: `AI ${voice} (${VOICE_LANGUAGES.find((l) => l.code === language)?.label || language})`,
        source: "ai-tts",
        url: dataUrl,
        duration,
        mimeType: mime,
      });
      setSuccessMsg("AI voice generated & attached to your video!");
    } catch {
      setError("Network error during voice generation.");
    } finally {
      setGeneratingVoice(false);
    }
  };

  const handleUploadAudio = (file: File) => {
    setError("");
    setSuccessMsg("");
    const reader = new FileReader();
    reader.onload = async () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      if (!url) return;
      const duration = await audioEngine.probeDuration(url);
      if (!duration) {
        setError("Could not decode that audio format. Try MP3, WAV, M4A, or WebM.");
      }
      setGeneratedUrl(url);
      onAttachAudio({
        id: `upload-${Date.now()}`,
        label: file.name,
        source: "upload",
        url,
        duration: duration || undefined,
        mimeType: file.type,
      });
      setSuccessMsg(`Attached "${file.name}" — open Audio tab for 500% Boost, Makkah Echo & 220+ Voice Changers!`);
    };
    reader.readAsDataURL(file);
  };

  const handleTestWithFx = async () => {
    const src = currentAudio?.url || generatedUrl;
    if (!src) return;
    if (isTestingPreview) {
      audioEngine.stopVoice();
      setIsTestingPreview(false);
      return;
    }
    setIsTestingPreview(true);
    try {
      await audioEngine.playPreview(src, 220, () => setIsTestingPreview(false));
    } catch {
      setIsTestingPreview(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[#FFC847]">
          Own Voice · Recording · AI Audio
        </p>
        <p className="text-xs text-[#9BA6A0] mt-0.5 leading-relaxed">
          Record your own tilawat/bayan, upload any MP3/WAV, or generate AI voiceover — then apply Makkah Echo & 220+ Voice Changers!
        </p>
      </div>

      {/* 3D Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl studio-3d-well border border-[#24322C]">
        {(
          [
            { id: "record", label: "Record", icon: Mic },
            { id: "upload", label: "Upload", icon: Upload },
            { id: "ai", label: "AI Voice", icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                active
                  ? "studio-3d-btn-gold"
                  : "text-[#A7B2AC] hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* PHONE RECORDER (NATIVE) + LIVE MICROPHONE RECORDING */}
      {mode === "record" && (
        <div className="space-y-3">
          <input
            ref={phoneRecInputRef}
            type="file"
            accept="audio/*"
            capture="user"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadAudio(f);
              e.currentTarget.value = "";
            }}
          />
          <div className="p-3.5 rounded-2xl bg-[#0E1E19] border border-[#34D399]/50 space-y-2">
            <button
              type="button"
              onClick={() => phoneRecInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-extrabold text-[#0B1411] bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-[#FFC847] shadow-[0_8px_22px_rgba(52,211,153,0.35)]"
            >
              <Smartphone className="w-5 h-5" />
              Phone Recorder se Record Karein (Mobile App)
            </button>
            <p className="text-[11px] text-[#A7E8C9] text-center">
              Sidhe mobile ka built-in Voice Recorder open hoga aur audio attach ho jayega!
            </p>
          </div>
          <div className="p-4 rounded-2xl border border-[#2A3B34] studio-3d-card space-y-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 text-2xl font-mono font-bold tabular-nums text-[#FFC847]">
              {recState === "recording" && (
                <span className="w-3 h-3 rounded-full bg-[#FF4D6D] animate-pulse" />
              )}
              {formatTimer(recSeconds)}
            </div>
            <p className="text-xs text-[#9BA6A0]">
              {recState === "recording"
                ? "Recording live... recite or speak clearly"
                : recState === "paused"
                  ? "Recording paused — tap Resume or Save"
                  : "Tap Start to record your own voice / tilawat"}
            </p>

            {/* Live animated level bar */}
            <div className="h-3 w-full rounded-full bg-[#090D0C] overflow-hidden border border-[#24322C] p-0.5">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${Math.max(4, Math.round(micLevel * 100))}%`,
                  background: "linear-gradient(90deg, #34D399, #FFC847, #FF5C8A)",
                }}
              />
            </div>
          </div>

          {recState === "idle" ? (
            <button
              type="button"
              onClick={() => void handleStartRecording()}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#E11D48] via-[#F43F5E] to-[#FB7185] shadow-[0_8px_24px_rgba(244,63,94,0.4)] hover:brightness-110 transition-all"
            >
              <Mic className="w-5 h-5" />
              Start Live Recording
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handlePauseResume}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                {recState === "recording" ? (
                  <>
                    <Pause className="w-4 h-4 text-[#FFC847]" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#34D399]" />
                    Resume
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleStopRecording}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold studio-3d-btn-gold"
              >
                <Square className="w-4 h-4 fill-current" />
                Save & Attach
              </button>
            </div>
          )}
        </div>
        </div>
      )}

      {/* CUSTOM AUDIO UPLOAD */}
      {mode === "upload" && (
        <div className="p-4 rounded-2xl border border-dashed border-[#3B5248] studio-3d-card text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#34D399]/25 to-[#3B82F6]/25 flex items-center justify-center border border-[#34D399]/40">
            <Upload className="w-6 h-6 text-[#34D399]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F4F1E8]">
              Use Your Own Audio / Tilawat / Naat
            </p>
            <p className="text-xs text-[#9BA6A0] mt-1">
              Supports MP3, WAV, M4A, AAC, OGG, WebM — full duration supported!
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadAudio(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold studio-3d-btn-gold"
          >
            <Upload className="w-4 h-4" />
            Choose Audio From Phone
          </button>
        </div>
      )}

      {/* AI AUDIO GENERATOR */}
      {mode === "ai" && (
        <div className="space-y-4">
          <div className="space-y-2 pb-3 border-b border-[#1F2C27]">
            <label className="block text-xs font-medium text-[#B5C0BA]">
              AI Islamic Script & Slides
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={scriptTopic}
                onChange={(e) => setScriptTopic(e.target.value)}
                placeholder="Topic (e.g. Sabr, Dua, Parents)"
                className="flex-1 min-w-0 px-3 py-2.5 text-sm bg-[#0D1210] border border-[#273630] rounded-xl text-[#EAE8E1] placeholder:text-[#6C7872] focus:border-[#FFC847] focus:outline-none"
              />
              <button
                type="button"
                disabled={generatingScript}
                onClick={() => void handleGenerateScript()}
                className="px-4 py-2.5 text-xs font-bold bg-[#1F2D27] border border-[#344A40] text-[#F4F1E8] rounded-xl hover:border-[#FFC847] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {generatingScript ? <Loader2 className="w-4 h-4 animate-spin" /> : "Write"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_SCRIPT_TOPICS.slice(0, 3).map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={generatingScript}
                  onClick={() => {
                    setScriptTopic(topic);
                    void handleGenerateScript(topic);
                  }}
                  className="text-left text-xs text-[#9BA6A0] hover:text-[#FFC847] underline underline-offset-2"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[#B5C0BA]">AI Voiceover Text</label>
              <span className="text-xs font-mono tabular-nums text-[#7C8882]">
                {text.length}/1800
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={1800}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type Arabic, Urdu, Hindi, Hinglish, or English narration..."
              className="w-full px-3 py-2.5 text-sm leading-relaxed bg-[#0D1210] border border-[#273630] rounded-xl text-[#EAE8E1] placeholder:text-[#6C7872] focus:border-[#FFC847] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs text-[#B5C0BA] mb-1">Voice Persona</label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#0D1210] border border-[#273630] rounded-xl text-[#EAE8E1]"
              >
                {AI_VOICE_PRESETS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.tone.split(",")[0]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#B5C0BA] mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#0D1210] border border-[#273630] rounded-xl text-[#EAE8E1]"
              >
                {VOICE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#B5C0BA] mb-1.5">Delivery Tone</label>
            <div className="grid grid-cols-2 gap-2">
              {VOICE_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyleId(s.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all ${
                    styleId === s.id
                      ? "bg-[#223029] border-[#FFC847] text-[#F4F1E8]"
                      : "bg-[#0D1210] border-[#24322C] text-[#9BA6A0] hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={generatingVoice}
            onClick={() => void handleGenerateVoice()}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold studio-3d-btn-gold rounded-xl disabled:opacity-50"
          >
            {generatingVoice ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating AI Voice...
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                Generate AI Voice & Attach
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-[#FF9E9E] bg-[#36161B] border border-[#732A34] rounded-xl p-3">
          {error}
        </p>
      )}
      {successMsg && (
        <p className="text-xs text-[#86F7C7] bg-[#102E23] border border-[#1E6149] rounded-xl p-3">
          {successMsg}
        </p>
      )}

      {/* Attached Audio Preview Card */}
      {(generatedUrl || currentAudio) && (
        <div className="p-3.5 rounded-2xl border border-[#2A3B34] studio-3d-well space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#F4F1E8] truncate">
              {currentAudio?.label || "Attached Audio"}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleTestWithFx()}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#1F2D27] border border-[#344A40] text-[#FFC847]"
              >
                {isTestingPreview ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3" />}
                {isTestingPreview ? "Stop" : "Hear FX"}
              </button>
              {(generatedUrl || currentAudio?.url?.startsWith("data:")) && (
                <a
                  href={generatedUrl || currentAudio?.url}
                  download={`noorreel-audio-${Date.now()}.webm`}
                  className="flex items-center gap-1 text-xs text-[#34D399] hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </a>
              )}
            </div>
          </div>
          <audio
            controls
            src={currentAudio?.url || generatedUrl || undefined}
            className="w-full h-9"
          />

          {/* Audio Trim & Noise Reduction Toggle */}
          <div className="pt-1 border-t border-[#22302A] space-y-2.5">
            <button
              type="button"
              onClick={() => setTrimOpen((v) => !v)}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[#16211D] border border-[#2C3F37] text-[#DFBF73] hover:border-[#FFC847] transition-colors"
            >
              <Scissors className="w-3.5 h-3.5" />
              {trimOpen ? "Close Trim & Noise Cut" : "Trim Start/End & Noise Cut"}
            </button>

            {trimOpen && (
              <div className="p-3 rounded-xl bg-[#090F0D] border border-[#25362F] space-y-3">
                {waveform.length > 0 && (
                  <div className="relative h-12 flex items-end gap-[2px] px-1 pt-2 pb-1 rounded-lg bg-[#050807] border border-[#1B2621] overflow-hidden">
                    {waveform.map((pk, idx) => {
                      const posSec = audioDur > 0 ? (idx / waveform.length) * audioDur : 0;
                      const inRange = posSec >= trimStart && posSec <= (trimEnd || audioDur);
                      return (
                        <div
                          key={idx}
                          className="flex-1 rounded-t-sm transition-colors"
                          style={{
                            height: `${Math.max(10, Math.round(pk * 100))}%`,
                            backgroundColor: inRange ? "#34D399" : "#28332E",
                            opacity: inRange ? 0.95 : 0.45,
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <div className="flex justify-between text-[#9BA6A0] mb-1">
                      <span>Start</span>
                      <span className="font-mono text-[#FFC847]">{trimStart.toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0.5, audioDur - 0.5)}
                      step={0.1}
                      value={Math.min(trimStart, Math.max(0, audioDur - 0.5))}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setTrimStart(v);
                        if (v >= trimEnd - 0.5) setTrimEnd(Math.min(audioDur, v + 0.5));
                      }}
                      className="w-full studio-slider"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[#9BA6A0] mb-1">
                      <span>End</span>
                      <span className="font-mono text-[#FFC847]">
                        {(trimEnd || audioDur).toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={Math.max(0.5, audioDur)}
                      step={0.1}
                      value={Math.min(audioDur || 0.5, Math.max(trimStart + 0.5, trimEnd || audioDur))}
                      onChange={(e) => setTrimEnd(Number(e.target.value))}
                      className="w-full studio-slider"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-[11px]">
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#C6D1CB]">
                    <input
                      type="checkbox"
                      checked={noiseReduce}
                      onChange={(e) => setNoiseReduce(e.target.checked)}
                      className="accent-[#34D399] w-3.5 h-3.5"
                    />
                    <Wand2 className="w-3 h-3 text-[#34D399]" />
                    Noise Cut (Fan/Hiss)
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#C6D1CB]">
                    <input
                      type="checkbox"
                      checked={normalizeAudio}
                      onChange={(e) => setNormalizeAudio(e.target.checked)}
                      className="accent-[#FFC847] w-3.5 h-3.5"
                    />
                    Clean Loudness
                  </label>
                </div>

                <button
                  type="button"
                  disabled={processingTrim || audioDur <= 0}
                  onClick={() => void handleApplyTrimAndClean()}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold studio-3d-btn-gold disabled:opacity-50"
                >
                  {processingTrim ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Cleaning Audio...
                    </>
                  ) : (
                    <>
                      <Scissors className="w-3.5 h-3.5" />
                      Apply Trim &amp; Clean ({Math.max(0.5, (trimEnd || audioDur) - trimStart).toFixed(1)}s)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {mode === "record" && (
            <button
              type="button"
              onClick={() => void handleStartRecording()}
              className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-xs text-[#A7B2AC] hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Record Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
