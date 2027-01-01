import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Feather,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Trash2,
  Upload,
} from "lucide-react";
import {
  CONTENT_CATEGORIES,
  CONTENT_LANGUAGES,
  ContentCategoryId,
  ContentLanguageId,
  SHAYARI_PACKS,
  ShayariPack,
} from "../data/shayariPacks";
import {
  ECHO_PRESETS,
  VOICE_CHANGERS,
  VOICE_CHANGER_CATEGORIES,
  getVoiceChangerById,
} from "../data/voiceChangers";
import { audioEngine } from "../utils/audioEngine";
import {
  URDU_FONT_CATEGORIES,
  URDU_STYLISH_FONTS,
  UrduFontCategory,
  ensureUrduFontLoaded,
  getUrduFontPreset,
  preloadAllUrduFontsBatch,
} from "../data/urduFonts";
import { AudioTrackAsset, EchoPresetId, ProjectSettings, VideoSlide } from "../types";

interface AllInOneShayariStudioProps {
  settings: ProjectSettings;
  onUpdateSettings: (patch: Partial<ProjectSettings>) => void;
  onCompleteBuild: (payload: {
    title: string;
    slides: VideoSlide[];
    masterAudio: AudioTrackAsset | null;
  }) => void;
}

interface EditableLine {
  id: string;
  main: string;
  sub: string;
}

function packToEditableLines(pack: ShayariPack): EditableLine[] {
  return pack.slides.map((sl, i) => ({
    id: `${pack.id}-${i}-${Date.now()}`,
    main: sl.main,
    sub: sl.sub || "",
  }));
}

export function AllInOneShayariStudio({
  settings,
  onUpdateSettings,
  onCompleteBuild,
}: AllInOneShayariStudioProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [language, setLanguage] = useState<ContentLanguageId>("urdu");
  const [category, setCategory] = useState<ContentCategoryId>("all");
  const [selectedPackId, setSelectedPackId] = useState<string>(SHAYARI_PACKS[0].id);

  const [projectTitle, setProjectTitle] = useState<string>(SHAYARI_PACKS[0].title);
  const [creditLine, setCreditLine] = useState<string>(SHAYARI_PACKS[0].credit);
  const [lines, setLines] = useState<EditableLine[]>(() => packToEditableLines(SHAYARI_PACKS[0]));
  const [showMetaFields, setShowMetaFields] = useState(false);

  // Audio choice: super clear 3 main options + optional expandable live mic
  const [audioSource, setAudioSource] = useState<"ambient" | "phone" | "upload" | "mic">("ambient");
  const [secPerSlide, setSecPerSlide] = useState<number>(5);
  const [showLiveMic, setShowLiveMic] = useState(false);
  const [showAdvancedFx, setShowAdvancedFx] = useState(false);

  // Voice Changer filter (inside Advanced)
  const [vcCategory, setVcCategory] = useState<string>("All");
  const [vcSearch, setVcSearch] = useState<string>("");
  const [showUrduFontPicker, setShowUrduFontPicker] = useState(false);
  const [urduFontCat, setUrduFontCat] = useState<"All" | UrduFontCategory>("All");

  // Live Mic Teleprompter state
  const [recState, setRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [recSeconds, setRecSeconds] = useState(0);
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [recordedAsset, setRecordedAsset] = useState<AudioTrackAsset | null>(null);
  const [recordedDurations, setRecordedDurations] = useState<number[]>([]);
  const [uploadedAsset, setUploadedAsset] = useState<AudioTrackAsset | null>(null);
  const [testingFx, setTestingFx] = useState(false);

  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [building, setBuilding] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recStartPerfRef = useRef<number>(0);
  const recPausedAccumRef = useRef<number>(0);
  const recPauseStartRef = useRef<number>(0);
  const recTimerRef = useRef<number | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const meterCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneRecInputRef = useRef<HTMLInputElement | null>(null);
  const lineMarksRef = useRef<number[]>([0]);

  const langMeta = useMemo(
    () => CONTENT_LANGUAGES.find((l) => l.id === language) || CONTENT_LANGUAGES[0],
    [language]
  );

  const filteredPacks = useMemo(() => {
    return SHAYARI_PACKS.filter((p) => {
      if (p.language !== language) return false;
      if (category !== "all" && p.category !== category) return false;
      return true;
    });
  }, [language, category]);

  const validLines = useMemo(
    () => lines.filter((l) => l.main.trim().length > 0),
    [lines]
  );

  const applyPack = (pack: ShayariPack) => {
    setSelectedPackId(pack.id);
    setProjectTitle(pack.title);
    setCreditLine(pack.credit);
    setLines(packToEditableLines(pack));
    setActivePromptIdx(0);
    lineMarksRef.current = [0];
    setRecordedDurations([]);
    setError("");
    setStatusMsg(`"${pack.title}" (${pack.slides.length} lines) select ho gaya!`);
  };

  const handleLanguageChange = (nextLang: ContentLanguageId) => {
    setLanguage(nextLang);
    const first =
      SHAYARI_PACKS.find(
        (p) => p.language === nextLang && (category === "all" || p.category === category)
      ) || SHAYARI_PACKS.find((p) => p.language === nextLang);
    if (first) applyPack(first);
  };

  const handleUpdateLine = (id: string, patch: Partial<Pick<EditableLine, "main" | "sub">>) => {
    setSelectedPackId("");
    setLines((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleAddLine = () => {
    setSelectedPackId("");
    setLines((prev) => [
      ...prev,
      { id: `line-${Date.now()}-${prev.length}`, main: "", sub: "" },
    ]);
  };

  const handleRemoveLine = (id: string) => {
    if (lines.length <= 1) return;
    setSelectedPackId("");
    setLines((prev) => prev.filter((item) => item.id !== id));
  };

  const cleanupMic = () => {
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
      cleanupMic();
      audioEngine.stopVoice();
    };
  }, []);

  const currentElapsedSec = () => {
    if (recState === "idle") return recSeconds;
    const base = recState === "paused" ? recPauseStartRef.current : performance.now();
    return Math.max(0.1, (base - recStartPerfRef.current - recPausedAccumRef.current) / 1000);
  };

  const formatTimer = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  const handleStartMic = async () => {
    setError("");
    setStatusMsg("");
    if (validLines.length === 0) {
      setError("Pehle Step 1 mein kam se kam 1 line likhein.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Live mic is phone par open nahi hua. 'Phone se Record Karein' use karein.");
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
      setRecordedAsset(null);
      setRecordedDurations([]);
      setActivePromptIdx(0);
      lineMarksRef.current = [0];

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
        const tick = () => {
          analyser.getByteFrequencyData(bins);
          let sum = 0;
          for (let i = 0; i < bins.length; i++) sum += bins[i];
          setMicLevel(Math.min(1, sum / (bins.length * 135)));
          meterRafRef.current = window.requestAnimationFrame(tick);
        };
        meterRafRef.current = window.requestAnimationFrame(tick);
      } catch {
        // meter optional
      }

      const preferredMime =
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

      const rec = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunksRef.current.push(ev.data);
      };

      rec.onstop = () => {
        const finalTotal = Math.max(2, currentElapsedSec());
        const marksSnapshot = [...lineMarksRef.current];
        const mime = rec.mimeType || preferredMime || "audio/webm";
        const blob = new Blob(recChunksRef.current, { type: mime });
        cleanupMic();
        setRecState("idle");

        if (blob.size < 200) {
          setError("Awaaz record nahi hui. Mic ke paas bolkar phir try karein.");
          return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = typeof reader.result === "string" ? reader.result : "";
          if (!dataUrl) return;
          const realDur = (await audioEngine.probeDuration(dataUrl)) || finalTotal;
          const slidesCount = Math.max(1, validLines.length);
          const durs: number[] = validLines.map((_, idx) => {
            const start = marksSnapshot[idx];
            if (start === undefined) {
              return Number(Math.max(2.5, realDur / slidesCount).toFixed(1));
            }
            const nextStart = marksSnapshot[idx + 1] ?? realDur;
            return Number(Math.max(1.8, nextStart - start).toFixed(1));
          });

          setRecordedDurations(durs);
          setAudioSource("mic");
          setRecordedAsset({
            id: `shayari-rec-${Date.now()}`,
            label: `Meri Awaaz (${formatTimer(Math.round(realDur))})`,
            source: "upload",
            url: dataUrl,
            duration: realDur,
            mimeType: mime,
          });
          setStatusMsg(`Awaaz (${formatTimer(Math.round(realDur))}) save ho gayi! Ab Aage badhein.`);
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = rec;
      recStartPerfRef.current = performance.now();
      recPausedAccumRef.current = 0;
      rec.start(250);
      setRecSeconds(0);
      setRecState("recording");
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds(
          Math.floor((performance.now() - recStartPerfRef.current - recPausedAccumRef.current) / 1000)
        );
      }, 250);
    } catch {
      cleanupMic();
      setError("Mic ki permission allow karein, ya 'Phone se Record Karein' dabayein.");
    }
  };

  const handleNextLineTap = () => {
    if (recState !== "recording") return;
    if (activePromptIdx >= validLines.length - 1) return;
    const elapsed = currentElapsedSec();
    const nextIdx = activePromptIdx + 1;
    const updatedMarks = [...lineMarksRef.current];
    updatedMarks[nextIdx] = elapsed;
    lineMarksRef.current = updatedMarks;
    setActivePromptIdx(nextIdx);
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
      recPauseStartRef.current = performance.now();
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
      recPausedAccumRef.current += performance.now() - recPauseStartRef.current;
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds(
          Math.floor((performance.now() - recStartPerfRef.current - recPausedAccumRef.current) / 1000)
        );
      }, 250);
      setRecState("recording");
    }
  };

  const handleStopMic = () => {
    const rec = mediaRecorderRef.current;
    if (!rec || rec.state === "inactive") return;
    rec.stop();
  };

  const handleUploadFile = (file: File, fromPhoneRecorder = false) => {
    setError("");
    setStatusMsg("");
    const reader = new FileReader();
    reader.onload = async () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      if (!url) return;
      const dur = await audioEngine.probeDuration(url);
      setUploadedAsset({
        id: `${fromPhoneRecorder ? "shayari-phone-rec" : "shayari-up"}-${Date.now()}`,
        label: fromPhoneRecorder
          ? `Phone Recording (${formatTimer(Math.round(dur || 0))})`
          : file.name,
        source: "upload",
        url,
        duration: dur || 30,
        mimeType: file.type || "audio/mp4",
      });
      setAudioSource(fromPhoneRecorder ? "phone" : "upload");
      setStatusMsg(
        fromPhoneRecorder
          ? `Phone se recording (${formatTimer(Math.round(dur || 0))}) lag gayi!`
          : `"${file.name}" (${formatTimer(Math.round(dur || 0))}) lag gaya!`
      );
    };
    reader.readAsDataURL(file);
  };

  const activeAudioAsset =
    audioSource === "mic"
      ? recordedAsset
      : audioSource === "phone" || audioSource === "upload"
      ? uploadedAsset
      : null;

  const handleHearFx = async () => {
    if (!activeAudioAsset?.url) {
      setError("Awaaz sunne ke liye pehle audio lagayein.");
      return;
    }
    if (testingFx) {
      audioEngine.stopVoice();
      setTestingFx(false);
      return;
    }
    setTestingFx(true);
    try {
      await audioEngine.playPreview(
        activeAudioAsset.url,
        settings.voiceVolume,
        () => setTestingFx(false),
        {
          echoPreset: settings.echoPreset,
          echoAmount: settings.echoAmount,
          echoDelay: settings.echoDelay,
          voiceChangerId: settings.voiceChangerId,
        }
      );
    } catch {
      setTestingFx(false);
      setError("Audio play nahi ho saka. Dubara try karein.");
    }
  };

  const applyQuickSoundPreset = (
    preset: "normal" | "soft" | "makkah" | "deep" | "loud"
  ) => {
    if (preset === "normal") {
      onUpdateSettings({
        voiceChangerId: "vc-normal",
        echoPreset: "none",
        echoAmount: 0,
        echoDelay: 15,
        voiceVolume: 120,
      });
    } else if (preset === "soft") {
      onUpdateSettings({
        voiceChangerId: "vc-normal",
        echoPreset: "warm_studio",
        echoAmount: 28,
        echoDelay: 25,
        voiceVolume: 180,
      });
    } else if (preset === "makkah") {
      onUpdateSettings({
        voiceChangerId: "vc-normal",
        echoPreset: "makkah_haram",
        echoAmount: 42,
        echoDelay: 36,
        voiceVolume: 240,
      });
    } else if (preset === "deep") {
      onUpdateSettings({
        voiceChangerId: "vc-normal",
        echoPreset: "hagia_sophia",
        echoAmount: 38,
        echoDelay: 30,
        voiceVolume: 220,
      });
      const deepMatch = VOICE_CHANGERS.find((v) =>
        v.name.toLowerCase().includes("deep") || v.name.toLowerCase().includes("baritone")
      );
      if (deepMatch) {
        onUpdateSettings({ voiceChangerId: deepMatch.id });
      }
    } else {
      onUpdateSettings({
        voiceChangerId: "vc-normal",
        echoPreset: "marble_courtyard",
        echoAmount: 35,
        echoDelay: 28,
        voiceVolume: 350,
      });
    }
  };

  const handleBuildCompleteVideo = (forceMusicOnly = false) => {
    if (validLines.length === 0) {
      setError("Pehle kam se kam 1 Shayari line likhein.");
      setStep(1);
      return;
    }
    setError("");
    setBuilding(true);
    try {
      const finalTitle = `${projectTitle.trim() || "Shayari Reel"} (${langMeta.label})`;
      const refText = creditLine.trim() || langMeta.label;
      const mode = forceMusicOnly ? "ambient" : audioSource;

      if (mode === "mic") {
        if (!recordedAsset) {
          setError("Pehle apni awaaz record karein ya 'Bina Awaaz' chunein.");
          setStep(2);
          setBuilding(false);
          return;
        }
        const totalDur = recordedAsset.duration || validLines.length * 4;
        const slides: VideoSlide[] = validLines.map((s, idx) => ({
          id: `shy-mic-${Date.now()}-${idx}`,
          arabic: s.main.trim(),
          translation: s.sub.trim(),
          reference: refText,
          duration:
            recordedDurations[idx] ||
            Number(Math.max(2.5, totalDur / validLines.length).toFixed(1)),
        }));
        onCompleteBuild({
          title: `${finalTitle} — Meri Awaaz`,
          slides,
          masterAudio: recordedAsset,
        });
      } else if (mode === "phone" || mode === "upload") {
        if (!uploadedAsset) {
          setError("Pehle phone se record karein ya audio file chunein, ya 'Bina Awaaz' chunein.");
          setStep(2);
          setBuilding(false);
          return;
        }
        const totalDur = Math.max(validLines.length * 2.5, uploadedAsset.duration || 30);
        const perSlide = Number((totalDur / validLines.length).toFixed(1));
        const slides: VideoSlide[] = validLines.map((s, idx) => ({
          id: `shy-up-${Date.now()}-${idx}`,
          arabic: s.main.trim(),
          translation: s.sub.trim(),
          reference: refText,
          duration: perSlide,
        }));
        onCompleteBuild({
          title: `${finalTitle} — Audio`,
          slides,
          masterAudio: uploadedAsset,
        });
      } else {
        const slides: VideoSlide[] = validLines.map((s, idx) => ({
          id: `shy-amb-${Date.now()}-${idx}`,
          arabic: s.main.trim(),
          translation: s.sub.trim(),
          reference: refText,
          duration: secPerSlide,
        }));
        onCompleteBuild({
          title: finalTitle,
          slides,
          masterAudio: null,
        });
      }
    } finally {
      setBuilding(false);
    }
  };

  const filteredVoices = useMemo(() => {
    const q = vcSearch.trim().toLowerCase();
    return VOICE_CHANGERS.filter((vc) => {
      if (vcCategory !== "All" && vc.category !== vcCategory) return false;
      if (!q) return true;
      return (
        vc.name.toLowerCase().includes(q) ||
        vc.category.toLowerCase().includes(q) ||
        vc.desc.toLowerCase().includes(q)
      );
    });
  }, [vcCategory, vcSearch]);

  const currentPrompt = validLines[activePromptIdx] || validLines[0];

  const steps: Array<{
    id: 1 | 2 | 3;
    title: string;
    border: string;
    activeBg: string;
  }> = [
    {
      id: 1,
      title: "1. Shayari",
      border: "border-[#38BDF8]/80",
      activeBg: "bg-gradient-to-br from-[#0C4A6E] to-[#0284C7] text-white",
    },
    {
      id: 2,
      title: "2. Awaaz",
      border: "border-[#34D399]/80",
      activeBg: "bg-gradient-to-br from-[#064E3B] to-[#059669] text-white",
    },
    {
      id: 3,
      title: "3. Banayein",
      border: "border-[#FFC847]/85",
      activeBg: "bg-gradient-to-br from-[#92400E] to-[#D97706] text-white",
    },
  ];

  const audioModeLabel =
    audioSource === "ambient"
      ? `Bina Awaaz (${secPerSlide}s / line)`
      : audioSource === "phone"
      ? uploadedAsset?.label || "Abhi record nahi hua"
      : audioSource === "upload"
      ? uploadedAsset?.label || "Abhi file nahi chuni"
      : recordedAsset?.label || "Abhi record nahi hua";

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Hidden native mobile phone audio recorder & file picker */}
      <input
        ref={phoneRecInputRef}
        type="file"
        accept="audio/*"
        capture="user"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadFile(f, true);
          e.currentTarget.value = "";
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadFile(f, false);
          e.currentTarget.value = "";
        }}
      />

      {/* Super Clear 3-Step Bar */}
      <div className="shrink-0 px-4 pt-3 pb-2 max-w-3xl w-full mx-auto">
        <div className="grid grid-cols-3 gap-2.5">
          {steps.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`py-3 px-2 rounded-xl text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-1.5 ${
                  active
                    ? `${s.activeBg} ${s.border} shadow-lg`
                    : done
                    ? "border-[#34D399]/60 bg-[#0F2920] text-[#86F7C7]"
                    : `${s.border} bg-[#0D151A]/85 text-[#CBD5D0] hover:text-white`
                }`}
              >
                {done && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto space-y-4 pb-8">
          {/* ==================== STEP 1: SHAYARI CHUNEIN YA LIKHEIN ==================== */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Friendly intro card */}
              <div className="p-4 rounded-2xl border-2 border-[#38BDF8]/45 studio-3d-card space-y-3">
                <div>
                  <h2 className="text-xl font-bold text-[#38BDF8] flex items-center gap-2">
                    <Feather className="w-5 h-5" />
                    Kaun si Shayari banani hai?
                  </h2>
                  <p className="text-sm text-[#B8C6C0] mt-0.5">
                    Bhasha chunein, koi tayyar Shayari select karein ya niche khud likhein.
                  </p>
                </div>

                {/* Language Pills */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {CONTENT_LANGUAGES.map((l) => {
                    const active = language === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => handleLanguageChange(l.id)}
                        className={`py-2.5 px-2 rounded-xl border text-center transition-all ${
                          active
                            ? "studio-3d-btn-gold border-transparent font-extrabold"
                            : "bg-[#0C1210] border-[#263630] text-[#CBD5D0] hover:border-[#FFC847]"
                        }`}
                      >
                        <div className="text-sm font-bold leading-tight">{l.label}</div>
                        <div className="text-xs opacity-85 leading-tight mt-0.5">{l.native}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Stylish Urdu Font Picker (64 Modern Styles) */}
                {language === "urdu" && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !showUrduFontPicker;
                        setShowUrduFontPicker(next);
                        if (next) preloadAllUrduFontsBatch();
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#101816] border border-[#FFC847]/45 text-xs font-bold text-[#F5E7C1]"
                    >
                      <span className="truncate">
                        Urdu Font:{" "}
                        <span className="text-[#FFC847]">
                          {getUrduFontPreset(settings.urduFont).label}
                        </span>{" "}
                        ({URDU_STYLISH_FONTS.length} Stylish Fonts)
                      </span>
                      {showUrduFontPicker ? (
                        <ChevronUp className="w-4 h-4 shrink-0 text-[#FFC847]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0 text-[#FFC847]" />
                      )}
                    </button>
                    {showUrduFontPicker && (
                      <div className="p-2.5 rounded-xl bg-[#090F0E] border border-[#2C3A33] space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {URDU_FONT_CATEGORIES.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setUrduFontCat(cat)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                urduFontCat === cat
                                  ? "bg-[#2C220D] border-[#FFC847] text-[#FFC847]"
                                  : "bg-[#0D1311] border-[#25332D] text-[#A6B3AD]"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                          {URDU_STYLISH_FONTS.filter(
                            (uf) => urduFontCat === "All" || uf.category === urduFontCat
                          ).map((uf) => {
                            const active =
                              (settings.urduFont || "ur-gulzar-gold") === uf.id;
                            return (
                              <button
                                key={uf.id}
                                type="button"
                                onClick={() => {
                                  ensureUrduFontLoaded(uf);
                                  onUpdateSettings({ urduFont: uf.id });
                                }}
                                className={`p-2 rounded-xl text-left border transition-all ${
                                  active
                                    ? "bg-[#1B1726] border-[#FFC847] ring-1 ring-[#FFC847]/60"
                                    : "bg-[#0C1210] border-[#222C28] hover:border-[#4D5E57]"
                                }`}
                              >
                                <div
                                  dir="rtl"
                                  className="text-base leading-[1.8] text-center py-0.5 truncate"
                                  style={{
                                    fontFamily: uf.family,
                                    fontWeight: uf.weight,
                                    ...(uf.gradientStops
                                      ? {
                                          backgroundImage: `linear-gradient(90deg, ${uf.gradientStops[0]}, ${uf.gradientStops[1]})`,
                                          WebkitBackgroundClip: "text",
                                          color: "transparent",
                                        }
                                      : { color: uf.textColor || "#F5EFE0" }),
                                    textShadow: uf.glowColor
                                      ? `0 0 10px ${uf.glowColor}`
                                      : undefined,
                                  }}
                                >
                                  خوبصورت اردو
                                </div>
                                <div className="text-[10px] font-semibold truncate text-[#EAE8E1]">
                                  {uf.label}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Category Filter */}
                <div className="flex flex-wrap gap-1.5">
                  {CONTENT_CATEGORIES.map((c) => {
                    const active = category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategory(c.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          active
                            ? "bg-[#1A382E] border-[#34D399] text-[#86F7C7]"
                            : "bg-[#0C1210] border-[#263630] text-[#A6B3AD] hover:text-white"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>

                {/* Ready-made Shayari Cards */}
                {filteredPacks.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#86F7C7] uppercase tracking-wide">
                      Ready Shayari (Tap karke select karein)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {filteredPacks.map((pack) => {
                        const active = selectedPackId === pack.id;
                        return (
                          <button
                            key={pack.id}
                            type="button"
                            onClick={() => applyPack(pack)}
                            className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                              active
                                ? "bg-gradient-to-br from-[#2B2042] to-[#1A332E] border-[#FFC847] text-white shadow-md"
                                : "bg-[#0C1210] border-[#24322C] text-[#CBD5D0] hover:border-[#38BDF8]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div
                                dir={langMeta.dir}
                                style={{ fontFamily: langMeta.fontHint }}
                                className="text-base font-bold text-[#FFC847] leading-snug"
                              >
                                {pack.title}
                              </div>
                              {active && (
                                <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                              )}
                            </div>
                            <div
                              dir={langMeta.dir}
                              style={{ fontFamily: langMeta.fontHint }}
                              className="text-sm opacity-90 line-clamp-1 mt-1"
                            >
                              {pack.slides[0]?.main}
                            </div>
                            <div className="text-xs text-[#86F7C7] mt-1.5 font-semibold">
                              {pack.slides.length} Lines
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Super Easy Card-by-Card Line Editor (NO | syntax!) */}
              <div className="p-4 rounded-2xl border border-[#2C3F37] studio-3d-card space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#F4F1E8]">
                      Aapki Lines ({validLines.length} Slides)
                    </h3>
                    <p className="text-xs text-[#9BA49E]">
                      Har box video ka ek slide banega. Jo chahein badal lein.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold studio-3d-btn-gold shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Nayi Line
                  </button>
                </div>

                <div className="space-y-2.5">
                  {lines.map((line, idx) => (
                    <div
                      key={line.id}
                      className="p-3 rounded-xl bg-[#0B1210] border border-[#263630] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#FFC847]">
                          Slide {idx + 1}
                        </span>
                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.id)}
                            aria-label="Remove line"
                            className="p-1 rounded-lg text-[#9BA49E] hover:text-[#FF7B7B] hover:bg-[#2B1715]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        dir={langMeta.dir}
                        value={line.main}
                        onChange={(e) => handleUpdateLine(line.id, { main: e.target.value })}
                        placeholder="Yahan apni shayari ya quote likhein..."
                        style={{ fontFamily: langMeta.fontHint }}
                        className="w-full px-3 py-2.5 text-base rounded-lg bg-[#080D0C] border border-[#263630] text-white focus:border-[#FFC847] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={line.sub}
                        onChange={(e) => handleUpdateLine(line.id, { sub: e.target.value })}
                        placeholder="Niche chhota matlab (optional — khaali bhi chhod sakte hain)"
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#080D0C] border border-[#1E2B26] text-[#B8C6C0] focus:border-[#34D399] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                {/* Collapsible Video Title & Poet Name */}
                <button
                  type="button"
                  onClick={() => setShowMetaFields((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#0D1614] border border-[#24352E] text-xs font-semibold text-[#B8C6C0]"
                >
                  <span>Video Title / Shayar ka Naam badlein (optional)</span>
                  {showMetaFields ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showMetaFields && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs text-[#9BA49E] mb-1">Video Title</label>
                      <input
                        type="text"
                        dir={langMeta.dir}
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="Jaise: Zindagi Motivation"
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#080D0C] border border-[#2A3B34] text-[#F4F1E8]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#9BA49E] mb-1">
                        Shayar / Naam
                      </label>
                      <input
                        type="text"
                        value={creditLine}
                        onChange={(e) => setCreditLine(e.target.value)}
                        placeholder="Jaise: Allama Iqbal"
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#080D0C] border border-[#2A3B34] text-[#F4F1E8]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Instant shortcut for Music Only video */}
              <button
                type="button"
                disabled={validLines.length === 0 || building}
                onClick={() => handleBuildCompleteVideo(true)}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold border border-[#34D399]/60 bg-[#0D211B] text-[#86F7C7] hover:bg-[#133027] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                Jaldi Video Banayein (Bina Awaaz Ke)
              </button>
            </div>
          )}

          {/* ==================== STEP 2: AWAAZ LAGAYEIN ==================== */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border-2 border-[#34D399]/45 studio-3d-card space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#34D399]">
                    Video mein kaun si awaaz lagayein?
                  </h2>
                  <p className="text-sm text-[#B8C6C0] mt-0.5">
                    Neeche se koi bhi ek aasaan tareeka chunein.
                  </p>
                </div>

                {/* Option 1: Bina Awaaz (Simplest!) */}
                <button
                  type="button"
                  onClick={() => setAudioSource("ambient")}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all space-y-3 ${
                    audioSource === "ambient"
                      ? "bg-[#112A22] border-[#34D399] shadow-md"
                      : "bg-[#0C1210] border-[#263630] hover:border-[#34D399]/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#1A3F32] text-[#86F7C7] shrink-0">
                      <Music className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-white">
                          1. Bina Awaaz (Sabse Aasaan)
                        </span>
                        {audioSource === "ambient" && (
                          <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#B8C6C0] mt-0.5">
                        Status video seedha banayein — sirf khoobsurat lines aur halka music.
                      </p>
                    </div>
                  </div>
                  {audioSource === "ambient" && (
                    <div className="grid grid-cols-3 gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                      {[
                        { label: "Fast (3.5s)", val: 3.5 },
                        { label: "Normal (5s)", val: 5 },
                        { label: "Slow (7s)", val: 7 },
                      ].map((sp) => (
                        <button
                          key={sp.val}
                          type="button"
                          onClick={() => setSecPerSlide(sp.val)}
                          className={`py-2 rounded-lg text-xs font-bold border ${
                            secPerSlide === sp.val
                              ? "studio-3d-btn-gold border-transparent"
                              : "bg-[#091210] border-[#283B34] text-[#CBD5D0]"
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  )}
                </button>

                {/* Option 2: Phone Recorder */}
                <div
                  className={`p-4 rounded-2xl border-2 transition-all space-y-3 ${
                    audioSource === "phone"
                      ? "bg-[#112A22] border-[#FFC847] shadow-md"
                      : "bg-[#0C1210] border-[#263630]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#2E2610] text-[#FFC847] shrink-0">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-extrabold text-white">
                        2. Phone se Apni Awaaz Record Karein
                      </div>
                      <p className="text-xs text-[#B8C6C0] mt-0.5">
                        Mobile ka Voice Recorder khulega — shayari padh kar save karein, video mein lag jayega.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => phoneRecInputRef.current?.click()}
                    className="w-full py-3 rounded-xl text-sm font-extrabold text-[#0B1411] bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-[#FFC847]"
                  >
                    Phone Recorder Kholein
                  </button>
                  {audioSource === "phone" && uploadedAsset && (
                    <div className="p-2.5 rounded-xl bg-[#0B1E18] border border-[#2C785B] space-y-2">
                      <div className="text-xs font-bold text-[#86F7C7] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        {uploadedAsset.label}
                      </div>
                      <audio controls src={uploadedAsset.url} className="w-full h-9" />
                    </div>
                  )}
                </div>

                {/* Option 3: Upload Audio from Phone */}
                <div
                  className={`p-4 rounded-2xl border-2 transition-all space-y-3 ${
                    audioSource === "upload"
                      ? "bg-[#10202C] border-[#38BDF8] shadow-md"
                      : "bg-[#0C1210] border-[#263630]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#103048] text-[#7DD3FC] shrink-0">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-extrabold text-white">
                        3. Mobile ki Koi Audio File Lagayein
                      </div>
                      <p className="text-xs text-[#B8C6C0] mt-0.5">
                        Phone mein pehle se save koi MP3, WAV ya M4A audio chunein.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3 rounded-xl text-sm font-extrabold bg-[#0E2B40] border border-[#38BDF8]/70 text-[#E0F2FE] hover:bg-[#133852]"
                  >
                    Audio File Chunein
                  </button>
                  {audioSource === "upload" && uploadedAsset && (
                    <div className="p-2.5 rounded-xl bg-[#0B1E18] border border-[#2C785B] space-y-2">
                      <div className="text-xs font-bold text-[#86F7C7] flex items-center gap-1.5 truncate">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span className="truncate">{uploadedAsset.label}</span>
                      </div>
                      <audio controls src={uploadedAsset.url} className="w-full h-9" />
                    </div>
                  )}
                </div>

                {/* Optional Collapsible In-App Live Mic Teleprompter */}
                <button
                  type="button"
                  onClick={() => setShowLiveMic((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0D1418] border border-[#24323A] text-xs font-semibold text-[#B8C6C0]"
                >
                  <span className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#FB7185]" />
                    App ke andar Live Mic se Line-by-Line Record karein
                  </span>
                  {showLiveMic ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showLiveMic && (
                  <div className="p-4 rounded-xl bg-[#090F12] border border-[#FB7185]/40 space-y-3">
                    {currentPrompt && (
                      <div className="p-3.5 rounded-xl bg-[#0D151A] border border-[#FFC847]/35 text-center space-y-1.5">
                        <div className="text-xs font-bold text-[#FFC847]">
                          Line {activePromptIdx + 1} / {validLines.length}
                        </div>
                        <div
                          dir={langMeta.dir}
                          style={{ fontFamily: langMeta.fontHint }}
                          className="text-2xl leading-[1.85] text-white"
                        >
                          {currentPrompt.main}
                        </div>
                        {currentPrompt.sub && (
                          <p className="text-xs text-[#CBD5D0]">{currentPrompt.sub}</p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <span className="text-lg font-mono font-bold text-[#FFC847] flex items-center gap-1.5">
                        {recState === "recording" && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D6D] animate-pulse" />
                        )}
                        {formatTimer(recSeconds)}
                      </span>
                      <div className="flex-1 h-3 rounded-full bg-[#090D0C] overflow-hidden border border-[#2A3B34]">
                        <div
                          className="h-full rounded-full transition-all duration-75"
                          style={{
                            width: `${Math.max(5, Math.round(micLevel * 100))}%`,
                            background: "linear-gradient(90deg, #34D399, #FFC847, #FF5C8A)",
                          }}
                        />
                      </div>
                    </div>

                    {recState === "idle" ? (
                      <button
                        type="button"
                        onClick={() => void handleStartMic()}
                        className="w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#E11D48] to-[#FB7185] flex items-center justify-center gap-2"
                      >
                        <Mic className="w-4 h-4" />
                        {recordedAsset ? "Dubara Record Karein" : "Record Shuru Karein"}
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {activePromptIdx < validLines.length - 1 && (
                          <button
                            type="button"
                            onClick={handleNextLineTap}
                            className="w-full py-3 rounded-xl text-sm font-extrabold studio-3d-btn-gold flex items-center justify-center gap-1.5"
                          >
                            Agli Line ({activePromptIdx + 2}/{validLines.length})
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={handlePauseResume}
                            className="py-2.5 rounded-xl text-xs font-bold studio-3d-chip text-white flex items-center justify-center gap-1.5"
                          >
                            {recState === "recording" ? (
                              <Pause className="w-4 h-4 text-[#FFC847]" />
                            ) : (
                              <Play className="w-4 h-4 text-[#34D399]" />
                            )}
                            {recState === "recording" ? "Rokein" : "Chalu Karein"}
                          </button>
                          <button
                            type="button"
                            onClick={handleStopMic}
                            className="py-2.5 rounded-xl text-xs font-bold bg-[#1B3A2F] border border-[#34D399] text-[#86F7C7] flex items-center justify-center gap-1.5"
                          >
                            <Square className="w-3.5 h-3.5 fill-current" />
                            Save Karein
                          </button>
                        </div>
                      </div>
                    )}

                    {recordedAsset && (
                      <div className="p-2.5 rounded-xl bg-[#0F2920] border border-[#2C785B] space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-[#86F7C7]">
                          <span>{recordedAsset.label}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setRecordedAsset(null);
                              setRecordedDurations([]);
                            }}
                            className="flex items-center gap-1 text-[#FFC847]"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Hatayein
                          </button>
                        </div>
                        <audio controls src={recordedAsset.url} className="w-full h-9" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== STEP 3: VIDEO BANAYEIN ==================== */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl border-2 border-[#FFC847]/65 studio-3d-card space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#FFC847] flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Aapka Video Taiyar Hai!
                  </h2>
                  <p className="text-sm text-[#B8C6C0] mt-0.5">
                    Sab check karke niche button dabayein — video turant khul jayega.
                  </p>
                </div>

                {/* Easy Visual Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#38BDF8]/40">
                    <div className="text-xs text-[#7DD3FC] font-bold">Shayari</div>
                    <div className="text-base font-bold text-white mt-0.5">
                      {langMeta.label} · {validLines.length} Slides
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#34D399]/40">
                    <div className="text-xs text-[#86F7C7] font-bold">Awaaz</div>
                    <div className="text-base font-bold text-white mt-0.5 truncate">
                      {audioModeLabel}
                    </div>
                  </div>
                </div>

                {/* Simple One-Tap Echo / Sound Presets when user has audio */}
                {audioSource !== "ambient" && (
                  <div className="p-4 rounded-xl bg-[#0B1218] border border-[#C084FC]/40 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#D8B4FE]">
                          Awaaz ka Andaaz Chunein (1-Tap)
                        </div>
                        <div className="text-xs text-[#A7B5AE]">
                          Volume: {settings.voiceVolume}% ·{" "}
                          {getVoiceChangerById(settings.voiceChangerId).name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleHearFx()}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold studio-3d-chip text-[#FFC847] shrink-0"
                      >
                        {testingFx ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        {testingFx ? "Rokein" : "Sunein"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {(
                        [
                          { id: "normal", label: "Normal" },
                          { id: "soft", label: "Soft Echo" },
                          { id: "makkah", label: "Makkah Echo" },
                          { id: "deep", label: "Deep Shayar" },
                          { id: "loud", label: "Loud 350%" },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applyQuickSoundPreset(p.id)}
                          className="py-2.5 px-2 rounded-xl text-xs font-bold border border-[#32433D] bg-[#0D1614] text-[#E2E8F0] hover:border-[#FFC847] hover:text-[#FFC847]"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    {/* Expandable Full Advanced FX & 221 Voice Changers */}
                    <button
                      type="button"
                      onClick={() => setShowAdvancedFx((v) => !v)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#0D151A] border border-[#283540] text-xs font-semibold text-[#C084FC]"
                    >
                      <span className="flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Aur Settings: 500% Boost &amp; 221 Voice Changers
                      </span>
                      {showAdvancedFx ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {showAdvancedFx && (
                      <div className="space-y-3 pt-2">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#CBD5D0]">High Volume Boost</span>
                            <span className="font-mono font-bold text-[#FFC847]">
                              {settings.voiceVolume}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={500}
                            step={5}
                            value={settings.voiceVolume}
                            onChange={(e) =>
                              onUpdateSettings({ voiceVolume: Number(e.target.value) })
                            }
                            className="w-full studio-slider"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-xs text-[#34D399] mb-1">Echo Hall</label>
                            <select
                              value={settings.echoPreset || "makkah_haram"}
                              onChange={(e) =>
                                onUpdateSettings({ echoPreset: e.target.value as EchoPresetId })
                              }
                              className="w-full px-2.5 py-2 text-xs rounded-lg bg-[#090F0E] border border-[#2A3B34] text-[#F4F1E8]"
                            >
                              {ECHO_PRESETS.map((ep) => (
                                <option key={ep.id} value={ep.id}>
                                  {ep.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-[#B5C2BC]">Echo Amount</span>
                              <span className="font-mono text-[#34D399]">
                                {settings.echoAmount ?? 38}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={settings.echoAmount ?? 38}
                              onChange={(e) =>
                                onUpdateSettings({ echoAmount: Number(e.target.value) })
                              }
                              className="w-full studio-slider mt-1"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-[#B5C2BC]">Echo Delay</span>
                              <span className="font-mono text-[#60A5FA]">
                                {settings.echoDelay ?? 30}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={settings.echoDelay ?? 30}
                              onChange={(e) =>
                                onUpdateSettings({ echoDelay: Number(e.target.value) })
                              }
                              className="w-full studio-slider mt-1"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={vcSearch}
                            onChange={(e) => setVcSearch(e.target.value)}
                            placeholder="Search 221 voices..."
                            className="px-3 py-2 text-xs rounded-lg bg-[#090F0E] border border-[#2A3B34] text-[#F4F1E8]"
                          />
                          <select
                            value={vcCategory}
                            onChange={(e) => setVcCategory(e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg bg-[#090F0E] border border-[#2A3B34] text-[#F4F1E8]"
                          >
                            <option value="All">All Categories (221)</option>
                            {VOICE_CHANGER_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                          {filteredVoices.slice(0, 60).map((vc) => {
                            const active = (settings.voiceChangerId || "vc-normal") === vc.id;
                            return (
                              <button
                                key={vc.id}
                                type="button"
                                onClick={() =>
                                  onUpdateSettings({
                                    voiceChangerId: vc.id,
                                    echoPreset: vc.echoPreset || settings.echoPreset,
                                    echoAmount: vc.recommendedEcho ?? settings.echoAmount,
                                    echoDelay: vc.recommendedDelay ?? settings.echoDelay,
                                  })
                                }
                                className={`p-2 rounded-lg border text-left transition-all ${
                                  active
                                    ? "bg-gradient-to-br from-[#2B2042] to-[#1A332E] border-[#FFC847] text-white"
                                    : "bg-[#0C1210] border-[#212E29] text-[#B4C0B9] hover:border-[#60A5FA]"
                                }`}
                              >
                                <div className="text-xs font-semibold truncate">{vc.name}</div>
                                <div className="text-[11px] opacity-80 truncate">{vc.desc}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3 Video Format Sizes: TikTok, Square 1:1, YouTube Long */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#CBD5D0]">
                    Video Size Chunein
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "9:16", title: "TikTok", sub: "9:16 Reels" },
                        { id: "1:1", title: "Square", sub: "1:1 Long" },
                        { id: "16:9", title: "YouTube", sub: "16:9 Long" },
                      ] as const
                    ).map((fmt) => {
                      const active = settings.aspectRatio === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => onUpdateSettings({ aspectRatio: fmt.id })}
                          className={`py-2.5 px-2 rounded-xl border-2 text-center transition-all ${
                            active
                              ? "bg-[#232010] border-[#FFC847] text-white"
                              : "bg-[#0C1210] border-[#263630] text-[#B5C2BC]"
                          }`}
                        >
                          <div className="text-sm font-extrabold">{fmt.title}</div>
                          <div className="text-[11px] font-mono text-[#FFC847]">{fmt.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={building}
                  onClick={() => handleBuildCompleteVideo(false)}
                  className="w-full py-4 px-6 rounded-2xl text-lg font-extrabold studio-3d-btn-gold flex items-center justify-center gap-2.5 disabled:opacity-60"
                >
                  {building ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Video Ban Raha Hai...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Video Banayein &amp; Dekhein
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-[#36161B] border border-[#7D2E38] text-sm text-[#FFADAD]">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="p-3.5 rounded-xl bg-[#102E23] border border-[#246E53] text-sm text-[#86F7C7]">
              {statusMsg}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Back / Next Bar */}
      <div className="shrink-0 px-4 py-2.5 border-t border-[#20302A] bg-[#080E10]/95">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : 1))}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold studio-3d-chip text-[#EAE8E1] disabled:opacity-35"
          >
            <ArrowLeft className="w-4 h-4" />
            Peeche
          </button>
          <span className="text-xs font-bold text-[#94A3B8]">
            Step {step} / 3
          </span>
          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold studio-3d-btn-gold"
            >
              Aage Badhein
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={building}
              onClick={() => handleBuildCompleteVideo(false)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold studio-3d-btn-gold disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              Banayein
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
