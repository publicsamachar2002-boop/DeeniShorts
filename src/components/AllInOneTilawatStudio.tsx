import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  Square,
  Upload,
  Volume2,
} from "lucide-react";
import {
  HINDI_AUTHENTIC_EDITIONS,
  QURAN_RECITERS,
  QURAN_TRANSLATIONS,
  URDU_DEOBAND_EDITIONS,
} from "../data/presets";
import {
  ECHO_PRESETS,
  VOICE_CHANGERS,
  VOICE_CHANGER_CATEGORIES,
  getVoiceChangerById,
} from "../data/voiceChangers";
import { audioEngine } from "../utils/audioEngine";
import {
  fetchAllSurahs,
  fetchSurahAyahs,
  resolvePlayableAudioUrl,
} from "../utils/quranClient";
import {
  AudioTrackAsset,
  AyahEntry,
  EchoPresetId,
  ProjectSettings,
  SurahSummary,
  VideoSlide,
} from "../types";
import {
  QuranFontSizeControl,
  getArabicReaderPx,
  getTranslationReaderPx,
  getUrduReaderPx,
} from "./QuranFontSizeControl";

interface AllInOneTilawatStudioProps {
  arabicFontFamily: string;
  settings: ProjectSettings;
  onUpdateSettings: (patch: Partial<ProjectSettings>) => void;
  onCompleteBuild: (payload: {
    title: string;
    slides: VideoSlide[];
    masterAudio: AudioTrackAsset | null;
  }) => void;
}

export function AllInOneTilawatStudio({
  arabicFontFamily,
  settings,
  onUpdateSettings,
  onCompleteBuild,
}: AllInOneTilawatStudioProps) {
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(1); // Al-Fatihah default
  const [fromAyah, setFromAyah] = useState<number>(1);
  const [toAyah, setToAyah] = useState<number>(7);
  const [translation, setTranslation] = useState<string>("cdn:eng-muhammadtaqiusm");
  const [includeUrdu, setIncludeUrdu] = useState<boolean>(true);
  const [urduEdition, setUrduEdition] = useState<string>("cdn:urd-mahmoodulhassan");
  const [includeHindi, setIncludeHindi] = useState<boolean>(true);
  const [hindiEdition, setHindiEdition] = useState<string>("hi.farooq");
  const [reciter, setReciter] = useState<string>("ar.abdurrahmaansudais");
  const [ayahs, setAyahs] = useState<AyahEntry[]>([]);
  const [surahMeta, setSurahMeta] = useState<SurahSummary | null>(null);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [loadingAyahs, setLoadingAyahs] = useState(false);

  const [page, setPage] = useState<1 | 2 | 3 | 4>(1);
  const [audioSource, setAudioSource] = useState<"mic" | "upload" | "qari">("upload");
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [building, setBuilding] = useState(false);

  // Voice Changer filter
  const [vcCategory, setVcCategory] = useState<string>("All");
  const [vcSearch, setVcSearch] = useState<string>("");

  // Live Mic Teleprompter Recording state
  const [recState, setRecState] = useState<"idle" | "recording" | "paused">("idle");
  const [recSeconds, setRecSeconds] = useState(0);
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [ayahMarks, setAyahMarks] = useState<number[]>([0]); // elapsed sec when each Ayah started
  const [micLevel, setMicLevel] = useState(0);
  const [recordedAsset, setRecordedAsset] = useState<AudioTrackAsset | null>(null);
  const [recordedDurations, setRecordedDurations] = useState<number[]>([]);
  const [uploadedAsset, setUploadedAsset] = useState<AudioTrackAsset | null>(null);
  const [uploadedDurations, setUploadedDurations] = useState<number[]>([]);
  const [autoSyncing, setAutoSyncing] = useState(false);
  const [tapSyncActive, setTapSyncActive] = useState(false);
  const [tapSyncIdx, setTapSyncIdx] = useState(0);
  const [tapSyncMarks, setTapSyncMarks] = useState<number[]>([0]);
  const [testingFx, setTestingFx] = useState(false);
  const uploadAudioElRef = useRef<HTMLAudioElement | null>(null);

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
  const ayahMarksRef = useRef<number[]>([0]);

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
    let alive = true;
    fetchAllSurahs()
      .then((list) => {
        if (alive) setSurahs(list);
      })
      .catch((err) => {
        if (alive) {
          setError(err instanceof Error ? err.message : "Could not load Surahs.");
        }
      })
      .finally(() => {
        if (alive) setLoadingSurahs(false);
      });
    return () => {
      alive = false;
      cleanupMic();
      audioEngine.stopVoice();
    };
  }, []);

  const loadRange = async (
    sNum: number,
    from: number,
    to: number,
    rec: string,
    tr: string,
    urEd: string = includeUrdu ? urduEdition : "",
    hiEd: string = includeHindi ? hindiEdition : ""
  ) => {
    setLoadingAyahs(true);
    setError("");
    try {
      const data = await fetchSurahAyahs({
        surah: sNum,
        from,
        to,
        reciter: rec,
        translation: tr,
        urduEdition: urEd || undefined,
        hindiEdition: hiEd || undefined,
      });
      setSurahMeta(data.surah);
      setAyahs(data.ayahs);
      setActivePromptIdx(0);
      ayahMarksRef.current = [0];
      setAyahMarks([0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Ayahs.");
    } finally {
      setLoadingAyahs(false);
    }
  };

  useEffect(() => {
    const info = surahs.find((s) => s.number === selectedSurah);
    const maxAyah = info?.numberOfAyahs || 7;
    const f = Math.min(Math.max(1, fromAyah), maxAyah);
    const t = Math.min(maxAyah, Math.max(f, toAyah));
    void loadRange(
      selectedSurah,
      f,
      t,
      reciter,
      translation,
      includeUrdu ? urduEdition : "",
      includeHindi ? hindiEdition : ""
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurah, translation, reciter, includeUrdu, urduEdition, includeHindi, hindiEdition]);

  const currentElapsedSec = () => {
    if (recState === "idle") return recSeconds;
    const base =
      recState === "paused" ? recPauseStartRef.current : performance.now();
    return Math.max(0.1, (base - recStartPerfRef.current - recPausedAccumRef.current) / 1000);
  };

  const formatTimer = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  const handleStartMic = async () => {
    setError("");
    setStatusMsg("");
    if (ayahs.length === 0) {
      setError("Pehle Surah aur Ayah load hone dein.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone is device par available nahi hai. Upload Audio use karein.");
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
      ayahMarksRef.current = [0];
      setAyahMarks([0]);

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
        typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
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
        const marksSnapshot = [...ayahMarksRef.current];
        const mime = rec.mimeType || preferredMime || "audio/webm";
        const blob = new Blob(recChunksRef.current, { type: mime });
        cleanupMic();
        setRecState("idle");

        if (blob.size < 200) {
          setError("Recording khali thi. Mic ke paas bolkar phir try karein.");
          return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = typeof reader.result === "string" ? reader.result : "";
          if (!dataUrl) return;
          const realDur = (await audioEngine.probeDuration(dataUrl)) || finalTotal;

          // Calculate exact per-Ayah duration from tapped timestamps!
          const durs: number[] = ayahs.map((_, idx) => {
            const start = marksSnapshot[idx];
            if (start === undefined) {
              // If user stopped early, distribute remaining evenly
              const perFallback = Math.max(3, realDur / Math.max(1, ayahs.length));
              return Number(perFallback.toFixed(1));
            }
            const nextStart = marksSnapshot[idx + 1] ?? realDur;
            return Number(Math.max(2.0, nextStart - start).toFixed(1));
          });

          setRecordedDurations(durs);
          const asset: AudioTrackAsset = {
            id: `tilawat-rec-${Date.now()}`,
            label: `${surahMeta?.englishName || "Surah"} — My Tilawat (${formatTimer(Math.round(realDur))})`,
            source: "upload",
            url: dataUrl,
            duration: realDur,
            mimeType: mime,
          };
          setRecordedAsset(asset);
          setStatusMsg(
            `Mashallah! ${formatTimer(Math.round(realDur))} ki tilawat record ho gayi aur ${ayahs.length} Ayahs sync ho gayin!`
          );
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
        setRecSeconds(Math.floor((performance.now() - recStartPerfRef.current - recPausedAccumRef.current) / 1000));
      }, 250);
    } catch {
      cleanupMic();
      setError("Mic permission allow karein, phir Record dabayein.");
    }
  };

  const handleNextAyahTap = () => {
    if (recState !== "recording") return;
    if (activePromptIdx >= ayahs.length - 1) return;
    const elapsed = currentElapsedSec();
    const nextIdx = activePromptIdx + 1;
    const updatedMarks = [...ayahMarksRef.current];
    updatedMarks[nextIdx] = elapsed;
    ayahMarksRef.current = updatedMarks;
    setAyahMarks(updatedMarks);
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
        setRecSeconds(Math.floor((performance.now() - recStartPerfRef.current - recPausedAccumRef.current) / 1000));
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
      const asset: AudioTrackAsset = {
        id: `${fromPhoneRecorder ? "tilawat-phone-rec" : "tilawat-up"}-${Date.now()}`,
        label: fromPhoneRecorder
          ? `${surahMeta?.englishName || "Tilawat"} — Phone Recording (${formatTimer(Math.round(dur || 0))})`
          : file.name,
        source: "upload",
        url,
        duration: dur || 60,
        mimeType: file.type || "audio/mp4",
      };
      setUploadedAsset(asset);
      setAudioSource("upload");
      setStatusMsg(
        fromPhoneRecorder
          ? `Phone Recorder se audio (${formatTimer(Math.round(dur || 0))}) aa gaya! Ab "Mukammal Quran Video Banayein" dabayein.`
          : `"${file.name}" (${formatTimer(Math.round(dur || 0))}) ready! Ab "Mukammal Quran Video Banayein" dabayein.`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleHearFx = async () => {
    const url =
      audioSource === "mic"
        ? recordedAsset?.url
        : audioSource === "upload"
          ? uploadedAsset?.url
          : ayahs[0]?.audioUrl
            ? resolvePlayableAudioUrl(ayahs[0].audioUrl)
            : "";
    if (!url) {
      setError("Pehle audio record, upload ya Qari select karein.");
      return;
    }
    if (testingFx) {
      audioEngine.stopVoice();
      setTestingFx(false);
      return;
    }
    setTestingFx(true);
    try {
      await audioEngine.playPreview(url, settings.voiceVolume, () => setTestingFx(false), {
        echoPreset: settings.echoPreset,
        echoAmount: settings.echoAmount,
        echoDelay: settings.echoDelay,
        voiceChangerId: settings.voiceChangerId,
      });
    } catch {
      setTestingFx(false);
      setError("Audio preview play nahi ho saka. Internet ya file check karein.");
    }
  };

  const handleBuildCompleteVideo = async () => {
    if (ayahs.length === 0) {
      setError("Pehle Surah aur Ayah load karein.");
      return;
    }
    setError("");
    setBuilding(true);
    try {
      const baseTitle = `${surahMeta?.englishName || `Surah ${selectedSurah}`} (${ayahs[0].numberInSurah}-${ayahs[ayahs.length - 1].numberInSurah})`;

      if (audioSource === "mic") {
        if (!recordedAsset) {
          setError("Pehle 'Start Recording' daba kar apni tilawat record karein!");
          setBuilding(false);
          return;
        }
        const totalDur = recordedAsset.duration || 30;
        const slides: VideoSlide[] = ayahs.map((a, idx) => ({
          id: `aio-mic-${Date.now()}-${idx}`,
          arabic: a.arabic,
          translation: a.translation,
          urduTranslation: includeUrdu ? a.urduTranslation : undefined,
          hindiTranslation: includeHindi ? a.hindiTranslation : undefined,
          reference: `${surahMeta?.englishName || `Surah ${selectedSurah}`} ${selectedSurah}:${a.numberInSurah}`,
          duration:
            recordedDurations[idx] ||
            Number(Math.max(3, totalDur / ayahs.length).toFixed(1)),
        }));
        onCompleteBuild({
          title: `${baseTitle} — My Voice`,
          slides,
          masterAudio: recordedAsset,
        });
      } else if (audioSource === "upload") {
        if (!uploadedAsset) {
          setError("Pehle apna MP3/WAV audio file choose karein!");
          setBuilding(false);
          return;
        }
        const totalDur = Math.max(ayahs.length * 3, uploadedAsset.duration || 60);
        const perSlide = Number((totalDur / ayahs.length).toFixed(1));
        const slides: VideoSlide[] = ayahs.map((a, idx) => ({
          id: `aio-up-${Date.now()}-${idx}`,
          arabic: a.arabic,
          translation: a.translation,
          urduTranslation: includeUrdu ? a.urduTranslation : undefined,
          hindiTranslation: includeHindi ? a.hindiTranslation : undefined,
          reference: `${surahMeta?.englishName || `Surah ${selectedSurah}`} ${selectedSurah}:${a.numberInSurah}`,
          duration: uploadedDurations[idx] || perSlide,
        }));
        onCompleteBuild({
          title: `${baseTitle} — Own Audio`,
          slides,
          masterAudio: uploadedAsset,
        });
      } else {
        // 22 Qaris auto-synced slides
        const slides: VideoSlide[] = [];
        for (let i = 0; i < ayahs.length; i++) {
          const a = ayahs[i];
          const playable = resolvePlayableAudioUrl(a.audioUrl);
          setStatusMsg(`Loading Qari Ayah ${i + 1} / ${ayahs.length}...`);
          const dur = await audioEngine.probeDuration(playable);
          slides.push({
            id: `aio-qari-${Date.now()}-${i}`,
            arabic: a.arabic,
            translation: a.translation,
            urduTranslation: includeUrdu ? a.urduTranslation : undefined,
            hindiTranslation: includeHindi ? a.hindiTranslation : undefined,
            reference: `${surahMeta?.englishName || `Surah ${selectedSurah}`} ${selectedSurah}:${a.numberInSurah}`,
            duration: Number(Math.max(3.5, dur || 7).toFixed(1)),
            audioUrl: playable,
          });
        }
        onCompleteBuild({
          title: `${baseTitle} — Qari`,
          slides,
          masterAudio: null,
        });
      }
    } finally {
      setBuilding(false);
      setStatusMsg("");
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

  const currentPromptAyah = ayahs[activePromptIdx] || ayahs[0];

  const quranPages: Array<{ id: 1 | 2 | 3 | 4; label: string; border: string; activeBg: string }> = [
    {
      id: 1,
      label: "1. Surah",
      border: "border-[#34D399]/75",
      activeBg: "bg-gradient-to-br from-[#064E3B] to-[#059669] text-white",
    },
    {
      id: 2,
      label: "2. Audio",
      border: "border-[#38BDF8]/75",
      activeBg: "bg-gradient-to-br from-[#0C4A6E] to-[#0284C7] text-white",
    },
    {
      id: 3,
      label: "3. Echo",
      border: "border-[#C084FC]/75",
      activeBg: "bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] text-white",
    },
    {
      id: 4,
      label: "4. Build",
      border: "border-[#FFC847]/80",
      activeBg: "bg-gradient-to-br from-[#92400E] to-[#D97706] text-white",
    },
  ];

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden">
      {/* Compact Page-by-Page Stepper Bar */}
      <div className="shrink-0 px-2.5 pt-1 pb-1 max-w-4xl w-full mx-auto">
        <div className="grid grid-cols-4 gap-1">
          {quranPages.map((p) => {
            const active = page === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPage(p.id)}
                className={`py-1 px-1 rounded-lg text-[11px] sm:text-xs font-bold border transition-all whitespace-nowrap ${
                  active
                    ? `${p.activeBg} ${p.border} shadow-sm`
                    : `${p.border} bg-[#0D151A]/85 text-[#CBD5D0] hover:text-white`
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Dedicated Active Page — uses full remaining screen height */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-6 lg:px-10 py-1.5 sm:py-3">
        <div className="max-w-4xl mx-auto space-y-3 pb-4">
        {/* PAGE 1: CHOOSE SURAH & AYAH RANGE */}
        {page === 1 && (
        <section className="p-3 sm:p-5 rounded-2xl border border-[#34D399]/50 studio-3d-card space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-lg font-bold text-[#34D399] flex items-center gap-1.5 leading-tight">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              Quran Surah &amp; Ayah Chunein
            </h2>
            {loadingAyahs && <Loader2 className="w-4 h-4 animate-spin text-[#FFC847] shrink-0" />}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="block text-xs sm:text-sm font-medium text-[#B5C2BC] mb-1">Surah</label>
              <select
                value={selectedSurah}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  const info = surahs.find((s) => s.number === num);
                  setSelectedSurah(num);
                  setFromAyah(1);
                  setToAyah(Math.min(info?.numberOfAyahs || 7, 7));
                }}
                className="w-full max-w-full min-w-0 px-2.5 py-2 text-sm sm:text-base rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              >
                {loadingSurahs ? (
                  <option>Loading 114 Surahs...</option>
                ) : (
                  surahs.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.englishName} — {s.name} ({s.numberOfAyahs} Ayahs)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#B5C2BC] mb-1">
                Primary Translation (English / Main)
              </label>
              <select
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                className="w-full px-3 py-3 text-base rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              >
                {QURAN_TRANSLATIONS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-Language Authentic Deobandi Urdu & Hindi Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0B1411] border border-[#FFC847]/40 space-y-2">
              <label className="flex items-center justify-between text-sm font-bold text-[#F5E7C1] cursor-pointer">
                <span>Urdu Tarjuma (Ulama-e-Deoband)</span>
                <input
                  type="checkbox"
                  checked={includeUrdu}
                  onChange={(e) => setIncludeUrdu(e.target.checked)}
                  className="accent-[#FFC847] w-4 h-4"
                />
              </label>
              {includeUrdu && (
                <select
                  value={urduEdition}
                  onChange={(e) => setUrduEdition(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#080F0D] border border-[#2A3B34] text-[#F4F1E8]"
                >
                  {URDU_DEOBAND_EDITIONS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B1411] border border-[#34D399]/40 space-y-2">
              <label className="flex items-center justify-between text-sm font-bold text-[#D8F0E4] cursor-pointer">
                <span>Hindi Tarjuma (Authentic)</span>
                <input
                  type="checkbox"
                  checked={includeHindi}
                  onChange={(e) => setIncludeHindi(e.target.checked)}
                  className="accent-[#34D399] w-4 h-4"
                />
              </label>
              {includeHindi && (
                <select
                  value={hindiEdition}
                  onChange={(e) => setHindiEdition(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#080F0D] border border-[#2A3B34] text-[#F4F1E8]"
                >
                  {HINDI_AUTHENTIC_EDITIONS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 items-end">
            <div>
              <label className="block text-sm font-medium text-[#B5C2BC] mb-1">From Ayah</label>
              <input
                type="number"
                min={1}
                max={surahMeta?.numberOfAyahs || 286}
                value={fromAyah}
                onChange={(e) => setFromAyah(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2.5 text-base font-mono rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#FFC847]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#B5C2BC] mb-1">To Ayah</label>
              <input
                type="number"
                min={fromAyah}
                max={surahMeta?.numberOfAyahs || 286}
                value={toAyah}
                onChange={(e) => setToAyah(Math.max(fromAyah, Number(e.target.value) || fromAyah))}
                className="w-full px-3 py-2.5 text-base font-mono rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#FFC847]"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadRange(selectedSurah, fromAyah, toAyah, reciter, translation)}
              className="py-3 px-3 rounded-xl text-sm font-bold studio-3d-chip text-[#FFC847]"
            >
              Load Ayahs
            </button>
          </div>
          <QuranFontSizeControl
            compact
            arabicSize={settings.arabicFontSize}
            translationSize={settings.translationFontSize}
            arabicFontFamily={arabicFontFamily}
            onChange={(patch) => onUpdateSettings(patch)}
          />
          {ayahs.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#0A1311] border border-[#34D399]/35 space-y-2">
              <div className="text-xs font-bold text-[#86F7C7]">
                Loaded: {surahMeta?.englishName || `Surah ${selectedSurah}`} · {ayahs.length} Ayahs ready
              </div>
              <div
                dir="rtl"
                style={{
                  fontFamily: arabicFontFamily,
                  fontSize: `${getArabicReaderPx(settings.arabicFontSize, true)}px`,
                }}
                className="font-bold leading-[1.85] text-white line-clamp-3"
              >
                {ayahs[0]?.arabic}
              </div>
              {ayahs[0]?.translation && (
                <div
                  style={{ fontSize: `${getTranslationReaderPx(settings.translationFontSize, true)}px` }}
                  className="text-[#CBD5D0] line-clamp-2"
                >
                  {ayahs[0].translation}
                </div>
              )}
              {includeUrdu && ayahs[0]?.urduTranslation && ayahs[0].urduTranslation !== ayahs[0].translation && (
                <div
                  dir="rtl"
                  style={{
                    fontFamily: '"Noto Nastaliq Urdu", "Amiri", serif',
                    fontSize: `${getUrduReaderPx(settings.translationFontSize, true)}px`,
                  }}
                  className="leading-[1.9] text-[#F5E7C1] line-clamp-2"
                >
                  {ayahs[0].urduTranslation}
                </div>
              )}
              {includeHindi && ayahs[0]?.hindiTranslation && ayahs[0].hindiTranslation !== ayahs[0].translation && (
                <div
                  style={{
                    fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
                    fontSize: `${getTranslationReaderPx(settings.translationFontSize, true)}px`,
                  }}
                  className="text-[#D8F0E4] line-clamp-2"
                >
                  {ayahs[0].hindiTranslation}
                </div>
              )}
            </div>
          )}
        </section>
        )}

        {/* PAGE 2: AUDIO SOURCE + PHONE RECORDER */}
        {page === 2 && (
        <section className="p-3.5 sm:p-5 rounded-2xl border border-[#38BDF8]/50 studio-3d-card space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#FFC847] leading-tight">
            Apni Awaaz Record / Upload / Qari Chunein
          </h2>

          {/* Hidden native mobile phone audio recorder trigger */}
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

          {/* PRIMARY ONE-TAP PHONE RECORDER ACTION */}
          <div className="p-3.5 rounded-2xl bg-[#0E1E19] border border-[#34D399]/50 space-y-2">
            <button
              type="button"
              onClick={() => phoneRecInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-base font-extrabold text-[#0B1411] bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-[#FFC847] shadow-[0_8px_22px_rgba(52,211,153,0.38)]"
            >
              <Smartphone className="w-5 h-5" />
              Phone Recorder se Record Karein (Mobile App)
            </button>
            <p className="text-xs text-[#A7E8C9] text-center">
              Sidhe aapke mobile ka Voice Recorder khulega — koi WebView mic issue nahi!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 p-1 rounded-xl studio-3d-well border border-[#263630]">
            {(
              [
                { id: "upload", label: "Phone Audio", icon: Upload },
                { id: "mic", label: "Live Mic", icon: Mic },
                { id: "qari", label: "22 Qaris", icon: Volume2 },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = audioSource === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudioSource(opt.id)}
                  className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-lg text-sm font-bold transition-all ${
                    active ? "studio-3d-btn-gold" : "text-[#A7B5AE] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* LIVE TELEPROMPTER MIC RECORDING */}
          {audioSource === "mic" && (
            <div className="space-y-4">
              {currentPromptAyah && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#0A1014] border border-[#FFC847]/40 text-center space-y-3">
                  <div className="text-sm font-semibold text-[#FFC847]">
                    Ayah {activePromptIdx + 1} / {ayahs.length} (Surah {selectedSurah}:{currentPromptAyah.numberInSurah})
                  </div>
                  <div
                    dir="rtl"
                    style={{ fontFamily: arabicFontFamily }}
                    className="text-3xl sm:text-4xl leading-[1.9] text-[#FFFFFF] font-semibold"
                  >
                    {currentPromptAyah.arabic}
                  </div>
                  <p className="text-sm sm:text-base text-[#CBD5D0] leading-relaxed">
                    {currentPromptAyah.translation}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-2xl font-mono font-bold text-[#FFC847]">
                  {recState === "recording" && (
                    <span className="w-3.5 h-3.5 rounded-full bg-[#FF4D6D] animate-pulse" />
                  )}
                  {formatTimer(recSeconds)}
                </div>
                <div className="flex-1 h-4 rounded-full bg-[#090D0C] overflow-hidden border border-[#2A3B34] p-0.5">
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
                  className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-[#E11D48] via-[#F43F5E] to-[#FB7185] shadow-[0_10px_28px_rgba(244,63,94,0.42)]"
                >
                  <Mic className="w-5 h-5" />
                  {recordedAsset ? "Record Again (Tilawat)" : "Start Live Tilawat Recording"}
                </button>
              ) : (
                <div className="space-y-2.5">
                  {activePromptIdx < ayahs.length - 1 && (
                    <button
                      type="button"
                      onClick={handleNextAyahTap}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-base font-extrabold studio-3d-btn-gold"
                    >
                      Next Ayah ({activePromptIdx + 2}/{ayahs.length})
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handlePauseResume}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold studio-3d-chip text-[#EAE8E1]"
                    >
                      {recState === "recording" ? <Pause className="w-4 h-4 text-[#FFC847]" /> : <Play className="w-4 h-4 text-[#34D399]" />}
                      {recState === "recording" ? "Pause" : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={handleStopMic}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-[#1B3A2F] border border-[#34D399] text-[#86F7C7]"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      Stop &amp; Save Audio
                    </button>
                  </div>
                </div>
              )}

              {recordedAsset && (
                <div className="p-3 rounded-xl bg-[#0F2920] border border-[#2C785B] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm text-[#86F7C7] font-semibold">
                    <span className="flex items-center gap-1.5 truncate">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {recordedAsset.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRecordedAsset(null);
                        setRecordedDurations([]);
                      }}
                      className="flex items-center gap-1 text-xs text-[#FFC847] shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                  <audio controls src={recordedAsset.url} className="w-full h-10" />
                </div>
              )}
            </div>
          )}

          {/* UPLOAD OWN AUDIO */}
          {audioSource === "upload" && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadFile(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-base font-bold studio-3d-btn-gold"
              >
                <Upload className="w-5 h-5" />
                Apna Audio Choose Karein (MP3 / WAV / M4A)
              </button>
              {uploadedAsset && (
                <div className="p-3 rounded-xl bg-[#0F2920] border border-[#2C785B] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-[#86F7C7] truncate">
                      {uploadedAsset.label}
                    </div>
                    {uploadedDurations.length === ayahs.length && ayahs.length > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#1A4B38] text-[#A7F3D0] shrink-0">
                        Synced
                      </span>
                    )}
                  </div>
                  <audio
                    ref={uploadAudioElRef}
                    controls
                    src={uploadedAsset.url}
                    className="w-full h-10"
                  />

                  {ayahs.length > 0 && (
                    <div className="space-y-2 pt-1 border-t border-[#1E4F3D]">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={autoSyncing}
                          onClick={async () => {
                            if (!uploadedAsset?.url) return;
                            setError("");
                            setStatusMsg("");
                            setAutoSyncing(true);
                            try {
                              const res = await fetch("/api/quran/align-audio", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  audioBase64: uploadedAsset.url,
                                  mimeType: uploadedAsset.mimeType || "audio/mpeg",
                                  totalDuration: uploadedAsset.duration || 60,
                                  ayahs: ayahs.map((a) => ({
                                    numberInSurah: a.numberInSurah,
                                    arabic: a.arabic,
                                  })),
                                }),
                              });
                              const data = (await res.json()) as {
                                durations?: number[];
                                error?: string;
                              };
                              if (!res.ok || data.error || !Array.isArray(data.durations)) {
                                setError(data.error || "AI Auto-Sync fail hua. Tap-to-Sync try karein.");
                                return;
                              }
                              setUploadedDurations(data.durations);
                              setStatusMsg(
                                `AI Auto-Sync complete! ${data.durations.length} Ayahs audio ke saath match ho gayin.`
                              );
                            } catch {
                              setError("Network error in AI Auto-Sync. Tap-to-Sync use karein.");
                            } finally {
                              setAutoSyncing(false);
                            }
                          }}
                          className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold studio-3d-btn-gold disabled:opacity-50"
                        >
                          {autoSyncing ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          {autoSyncing ? "Syncing..." : "AI Auto-Sync"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const el = uploadAudioElRef.current;
                            if (!tapSyncActive) {
                              setTapSyncActive(true);
                              setTapSyncIdx(0);
                              setTapSyncMarks([0]);
                              setStatusMsg("");
                              if (el) {
                                el.currentTime = 0;
                                void el.play().catch(() => {});
                              }
                            } else {
                              setTapSyncActive(false);
                              if (el) el.pause();
                            }
                          }}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                            tapSyncActive
                              ? "bg-[#3B1820] border-[#F43F5E] text-[#FDA4AF]"
                              : "bg-[#15241E] border-[#34D399]/60 text-[#A7F3D0]"
                          }`}
                        >
                          {tapSyncActive ? "Stop Tap-Sync" : "Tap to Sync"}
                        </button>
                      </div>

                      {tapSyncActive && ayahs[tapSyncIdx] && (
                        <div className="p-3 rounded-xl bg-[#071510] border border-[#FFC847]/60 space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-[#FFD97D]">
                            <span>
                              Ayah {tapSyncIdx + 1} / {ayahs.length} padhi ja rahi hai
                            </span>
                            <span className="font-mono">
                              {(uploadAudioElRef.current?.currentTime || 0).toFixed(1)}s
                            </span>
                          </div>
                          <p
                            dir="rtl"
                            className="text-base text-[#FFFDF6] leading-loose text-right line-clamp-2"
                            style={{ fontFamily: arabicFontFamily }}
                          >
                            {ayahs[tapSyncIdx].arabic}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              const el = uploadAudioElRef.current;
                              const now = Math.max(0.2, el?.currentTime || 0);
                              const total = uploadedAsset.duration || Math.max(now + 2, 10);
                              if (tapSyncIdx < ayahs.length - 1) {
                                setTapSyncMarks((prev) => [...prev, now]);
                                setTapSyncIdx((prev) => prev + 1);
                              } else {
                                const allMarks = [...tapSyncMarks, total];
                                const durs: number[] = [];
                                for (let i = 0; i < ayahs.length; i++) {
                                  const a = allMarks[i] ?? 0;
                                  const b = allMarks[i + 1] ?? total;
                                  durs.push(Number(Math.max(1.2, b - a).toFixed(1)));
                                }
                                setUploadedDurations(durs);
                                setTapSyncActive(false);
                                if (el) el.pause();
                                setStatusMsg(
                                  `Mashallah! Tap-to-Sync save ho gaya (${ayahs.length} Ayahs matched).`
                                );
                              }
                            }}
                            className="w-full py-3 rounded-xl text-sm font-extrabold studio-3d-btn-gold"
                          >
                            {tapSyncIdx < ayahs.length - 1
                              ? `Next Ayah (${tapSyncIdx + 2}/${ayahs.length}) →`
                              : "Finish & Save Exact Timing ✓"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 22 FAMOUS QARIS */}
          {audioSource === "qari" && (
            <div>
              <label className="block text-sm font-medium text-[#B5C2BC] mb-1">
                Select Famous Qari (22 Reciters)
              </label>
              <select
                value={reciter}
                onChange={(e) => setReciter(e.target.value)}
                className="w-full px-3 py-3 text-base rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              >
                {QURAN_RECITERS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name} — {q.style}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>
        )}

        {/* PAGE 3: 500% BOOST + MAKKAH ECHO + 221 VOICE CHANGERS */}
        {page === 3 && (
        <section className="p-3.5 sm:p-5 rounded-2xl border border-[#C084FC]/50 studio-3d-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#C084FC] leading-tight">
              Boost · Echo · Voice Changers
            </h2>
            <button
              type="button"
              onClick={() => void handleHearFx()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold studio-3d-chip text-[#FFC847] shrink-0"
            >
              {testingFx ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4" />}
              {testingFx ? "Stop" : "Hear FX"}
            </button>
          </div>

          <div>
            <div className="flex justify-between items-center text-sm mb-1.5">
              <span className="font-semibold text-[#F4F1E8]">High Volume Boost</span>
              <span className="font-mono font-bold text-[#FFC847]">{settings.voiceVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={500}
              step={5}
              value={settings.voiceVolume}
              onChange={(e) => onUpdateSettings({ voiceVolume: Number(e.target.value) })}
              className="w-full studio-slider"
            />
            <div className="grid grid-cols-5 gap-2 mt-2">
              {[100, 200, 300, 400, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdateSettings({ voiceVolume: val })}
                  className={`py-2 rounded-lg text-sm font-mono font-bold border ${
                    settings.voiceVolume === val
                      ? "studio-3d-btn-gold border-transparent"
                      : "bg-[#0D1311] border-[#26352F] text-[#B8C4BD]"
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#34D399] mb-1">Echo Hall</label>
              <select
                value={settings.echoPreset || "makkah_haram"}
                onChange={(e) =>
                  onUpdateSettings({ echoPreset: e.target.value as EchoPresetId })
                }
                className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              >
                {ECHO_PRESETS.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#B5C2BC]">Echo Amount</span>
                <span className="font-mono text-[#34D399]">{settings.echoAmount ?? 38}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={settings.echoAmount ?? 38}
                onChange={(e) => onUpdateSettings({ echoAmount: Number(e.target.value) })}
                className="w-full studio-slider mt-2"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#B5C2BC]">Haram Delay</span>
                <span className="font-mono text-[#60A5FA]">{settings.echoDelay ?? 30}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={settings.echoDelay ?? 30}
                onChange={(e) => onUpdateSettings({ echoDelay: Number(e.target.value) })}
                className="w-full studio-slider mt-2"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#C084FC]">
                Voice Changer ({VOICE_CHANGERS.length})
              </span>
              <span className="text-[#FFC847] font-semibold truncate max-w-[200px]">
                {getVoiceChangerById(settings.voiceChangerId).name}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={vcSearch}
                onChange={(e) => setVcSearch(e.target.value)}
                placeholder="Search 221 voices..."
                className="px-3 py-2.5 text-sm rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              />
              <select
                value={vcCategory}
                onChange={(e) => setVcCategory(e.target.value)}
                className="px-3 py-2.5 text-sm rounded-xl bg-[#0C1210] border border-[#2A3B34] text-[#F4F1E8]"
              >
                <option value="All">All Categories (221)</option>
                {VOICE_CHANGER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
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
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? "bg-gradient-to-br from-[#2B2042] to-[#1A332E] border-[#FFC847] text-white"
                        : "bg-[#0C1210] border-[#212E29] text-[#B4C0B9] hover:border-[#60A5FA]"
                    }`}
                  >
                    <div className="text-sm font-semibold truncate">{vc.name}</div>
                    <div className="text-xs opacity-80 truncate">{vc.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        )}

        {/* PAGE 4: SUMMARY & CREATE COMPLETE VIDEO */}
        {page === 4 && (
          <section className="p-3.5 sm:p-5 rounded-2xl border border-[#FFC847]/65 studio-3d-card space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-[#FFC847] flex items-center gap-2 leading-tight">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              Video Ready! Check &amp; Banayein
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#34D399]/40">
                <div className="text-xs text-[#86F7C7] font-bold">Surah &amp; Ayahs</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {surahMeta?.englishName || `Surah ${selectedSurah}`} ({ayahs.length} Ayahs)
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#38BDF8]/40">
                <div className="text-xs text-[#7DD3FC] font-bold">Audio Source</div>
                <div className="text-base font-bold text-white mt-0.5 truncate">
                  {audioSource === "upload"
                    ? uploadedAsset?.label || "Not chosen yet!"
                    : audioSource === "mic"
                    ? recordedAsset?.label || "Not recorded yet!"
                    : QURAN_RECITERS.find((q) => q.id === reciter)?.name || "Qari"}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#C084FC]/40">
                <div className="text-xs text-[#D8B4FE] font-bold">Volume Boost &amp; Echo</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {settings.voiceVolume}% · {settings.echoPreset || "makkah_haram"}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B1418] border border-[#FFC847]/40">
                <div className="text-xs text-[#FDE68A] font-bold">Voice Changer</div>
                <div className="text-base font-bold text-white mt-0.5 truncate">
                  {getVoiceChangerById(settings.voiceChangerId).name}
                </div>
              </div>
            </div>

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
              disabled={building || loadingAyahs}
              onClick={() => void handleBuildCompleteVideo()}
              className="w-full py-4 px-6 rounded-2xl text-lg font-extrabold studio-3d-btn-gold flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {building ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Video Taiyar Ho Raha Hai...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Mukammal Quran Video Banayein (Preview &amp; Export)
                </>
              )}
            </button>
          </section>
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
        {/* Inline Back / Next Navigation — never permanently steals vertical screen space */}
        <div className="flex items-center justify-between gap-2 pt-1 pb-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((p) => (p > 1 ? ((p - 1) as 1 | 2 | 3 | 4) : p))}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-[#38BDF8]/60 bg-[#0D151A] text-white disabled:opacity-35 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            Back Page
          </button>
          <span className="text-xs font-mono font-bold text-[#FFC847] whitespace-nowrap">
            Page {page} / 4
          </span>
          {page < 4 ? (
            <button
              type="button"
              onClick={() => setPage((p) => (p < 4 ? ((p + 1) as 1 | 2 | 3 | 4) : p))}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold studio-3d-btn-gold whitespace-nowrap shrink-0"
            >
              Next Page
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              disabled={building || loadingAyahs}
              onClick={() => void handleBuildCompleteVideo()}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold studio-3d-btn-gold disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Build Video
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
