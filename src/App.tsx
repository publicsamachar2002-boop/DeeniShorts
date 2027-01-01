import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Feather,
  FolderOpen,
  Hand,
  Layers,
  LayoutGrid,
  Menu,
  Mic,
  Monitor,
  Moon,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Trash2,
  User,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { DuasTasbeehView } from "./components/DuasTasbeehView";
import { ThemeThumbnail } from "./components/ThemeThumbnail";
import { loadSavedAccount, type NoorReelUser } from "./components/AccountModal";

const AccountModal = lazy(() =>
  import("./components/AccountModal").then((m) => ({ default: m.AccountModal }))
);
const ExportModal = lazy(() =>
  import("./components/ExportModal").then((m) => ({ default: m.ExportModal }))
);
const InstallAppModal = lazy(() =>
  import("./components/InstallAppModal").then((m) => ({ default: m.InstallAppModal }))
);
const LuxuryBackdropsModal = lazy(() =>
  import("./components/LuxuryBackdropsModal").then((m) => ({ default: m.LuxuryBackdropsModal }))
);
const ProjectsView = lazy(() =>
  import("./components/ProjectsView").then((m) => ({ default: m.ProjectsView }))
);
const AllInOneShayariStudio = lazy(() =>
  import("./components/AllInOneShayariStudio").then((m) => ({
    default: m.AllInOneShayariStudio,
  }))
);
const AllInOneTilawatStudio = lazy(() =>
  import("./components/AllInOneTilawatStudio").then((m) => ({ default: m.AllInOneTilawatStudio }))
);
const QuranStudio = lazy(() =>
  import("./components/QuranStudio").then((m) => ({ default: m.QuranStudio }))
);
const ThemeGallery = lazy(() =>
  import("./components/ThemeGallery").then((m) => ({ default: m.ThemeGallery }))
);
const VoiceStudio = lazy(() =>
  import("./components/VoiceStudio").then((m) => ({ default: m.VoiceStudio }))
);
import {
  ECHO_PRESETS,
  VOICE_CHANGERS,
  VOICE_CHANGER_CATEGORIES,
  getVoiceChangerById,
} from "./data/voiceChangers";
import { useOnlineStatus } from "./hooks/usePWAInstall";
import {
  AMBIENT_PRESETS,
  ARABIC_FONTS,
  AYAT_ANIMATIONS,
  DEFAULT_QARI_SIGNATURE,
  DEFAULT_SETTINGS,
  DEPTH_MOTIFS,
  LIGHT_EFFECTS,
  STARTER_PROJECTS,
  WORD_HIGHLIGHT_PALETTES,
  createNewProject,
  getArabicFontPreset,
} from "./data/presets";
import {
  URDU_FONT_CATEGORIES,
  URDU_STYLISH_FONTS,
  UrduFontCategory,
  ensureUrduFontLoaded,
  getUrduFontPreset,
  preloadAllUrduFontsBatch,
} from "./data/urduFonts";
import {
  BASE_BACKDROP_IDS,
  LUXURY_BACKDROPS,
  resolveBackdrop,
} from "./data/luxuryBackdrops";
import { DUA_TASBEEH_CATEGORIES } from "./data/duaTasbeehThemes";
import { ALL_NATURE_CATEGORIES } from "./data/qudratiNatureWonders";
import { RAMADAN_CATEGORIES } from "./data/ramadanThemes";
import {
  BACKDROP_PHOTOS,
  ISLAMIC_THEMES,
  THEME_COLLECTIONS,
  generateUniqueTheme,
  getThemeById,
  registerCustomThemes,
} from "./data/themes";
import {
  AppView,
  AspectRatioKey,
  AudioTrackAsset,
  DepthMotifType,
  IslamicTheme,
  LightEffectType,
  ProjectSettings,
  StudioTab,
  ThemeCollection,
  VideoProject,
  VideoSlide,
  VisualizerStyle,
  WordHighlightStyle,
} from "./types";
import { ScheduledAudioSegment, audioEngine } from "./utils/audioEngine";
import {
  getCanvasDimensions,
  preloadBackdrop,
  renderVideoFrame,
} from "./utils/canvasRenderer";

const STORAGE_KEY = "noorreel_projects_v1";
const CUSTOM_THEMES_KEY = "noorreel_custom_themes_v1";

function loadInitialProjects(): VideoProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_PROJECTS;
    const parsed = JSON.parse(raw) as VideoProject[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const starterSlideLookup = new Map<string, { urdu?: string; hindi?: string }>();
      for (const sp of STARTER_PROJECTS) {
        for (const sl of sp.slides) {
          starterSlideLookup.set(sl.id, {
            urdu: sl.urduTranslation,
            hindi: sl.hindiTranslation,
          });
        }
      }
      return parsed.map((p) => {
        const prevHandle = (p.settings?.creatorHandle || "").trim();
        const isLegacyPlaceholder =
          !prevHandle || prevHandle === "@noorreel" || prevHandle === "@yourchannel";
        return {
          ...p,
          slides: Array.isArray(p.slides)
            ? p.slides.map((sl) => {
                const fallback = starterSlideLookup.get(sl.id);
                if (!fallback) return sl;
                return {
                  ...sl,
                  urduTranslation: sl.urduTranslation ?? fallback.urdu,
                  hindiTranslation: sl.hindiTranslation ?? fallback.hindi,
                };
              })
            : p.slides,
          settings: {
            ...DEFAULT_SETTINGS,
            ...(p.settings || {}),
            showUrduTranslation:
              p.settings?.showUrduTranslation !== undefined
                ? p.settings.showUrduTranslation
                : true,
            showHindiTranslation:
              p.settings?.showHindiTranslation !== undefined
                ? p.settings.showHindiTranslation
                : true,
            creatorHandle: isLegacyPlaceholder ? DEFAULT_QARI_SIGNATURE : prevHandle,
            showHandle: isLegacyPlaceholder ? true : Boolean(p.settings?.showHandle),
          },
        };
      });
    }
  } catch {
    // ignore corrupted storage
  }
  return STARTER_PROJECTS;
}

function loadInitialCustomThemes(): IslamicTheme[] {
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as IslamicTheme[];
    if (Array.isArray(parsed)) {
      registerCustomThemes(parsed);
      return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function buildAudioSegments(project: VideoProject): ScheduledAudioSegment[] {
  if (project.masterAudio?.url) {
    return [{ url: project.masterAudio.url, startSec: 0 }];
  }
  const segs: ScheduledAudioSegment[] = [];
  let acc = 0;
  for (const s of project.slides) {
    if (s.audioUrl) {
      segs.push({ url: s.audioUrl, startSec: acc, durationSec: s.duration });
    }
    acc += Math.max(1, s.duration);
  }
  return segs;
}

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const rem = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${Math.floor(rem)
      .toString()
      .padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${rem.toFixed(1).padStart(4, "0")}`;
}

export default function App() {
  const [view, setView] = useState<AppView>("studio");
  const [mobileStudioPage, setMobileStudioPage] = useState<"preview" | "tool">("preview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [themeToast, setThemeToast] = useState("");
  const [quranViewMode, setQuranViewMode] = useState<"allInOne" | "classic">("classic");
  const [studioTab, setStudioTab] = useState<StudioTab>("themes");
  const [projects, setProjects] = useState<VideoProject[]>(loadInitialProjects);
  const [customThemes, setCustomThemes] = useState<IslamicTheme[]>(loadInitialCustomThemes);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => loadInitialProjects()[0]?.id || STARTER_PROJECTS[0].id
  );
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [backdropsModalOpen, setBackdropsModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const isOnline = useOnlineStatus();

  const handleQuickShare = async () => {
    const url = window.location.origin;
    const text = "Create stunning 3D Islamic short videos with Quran recitation on NoorReel!";
    try {
      if (navigator.share) {
        await navigator.share({ title: "NoorReel — Islamic Short Video Studio", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2200);
      } catch {
        // ignore cancelled share
      }
    }
  };
  const [quickThemeSearch, setQuickThemeSearch] = useState("");
  const [quickThemeCol, setQuickThemeCol] = useState<ThemeCollection | "All">("Duas & Tasbeeh");
  const [quickDuaSub, setQuickDuaSub] = useState<string>("All");
  const [quickRamadanSub, setQuickRamadanSub] = useState<string>("All");
  const [quickNatureSub, setQuickNatureSub] = useState<string>("All");
  const [themeGalleryInitialCol, setThemeGalleryInitialCol] = useState<ThemeCollection | "All">("Duas & Tasbeeh");
  const [quickThemeLimit, setQuickThemeLimit] = useState<number>(12);
  const [audioStatusMsg, setAudioStatusMsg] = useState("");
  const [themeMode, setThemeMode] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("noorreel_theme_mode") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<"account" | "privacy">("account");
  const [userAccount, setUserAccount] = useState<NoorReelUser | null>(() => loadSavedAccount());
  const [vcCategory, setVcCategory] = useState<string>("All");
  const [vcSearch, setVcSearch] = useState<string>("");
  const [urduFontCat, setUrduFontCat] = useState<"All" | UrduFontCategory>("All");
  const [tilt3DEnabled, setTilt3DEnabled] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return true;
  });
  const [stageTilt, setStageTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playStartPerfRef = useRef<number>(0);
  const playOffsetRef = useRef<number>(0);
  const currentTimeRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || STARTER_PROJECTS[0],
    [projects, activeProjectId]
  );
  const activeTheme = useMemo(
    () => getThemeById(activeProject.themeId),
    [activeProject.themeId, customThemes]
  );
  const hasPerSlideAudio = useMemo(
    () => activeProject.slides.some((s) => Boolean(s.audioUrl)),
    [activeProject.slides]
  );

  const totalDuration = useMemo(
    () =>
      Math.max(
        1,
        activeProject.slides.reduce((sum, s) => sum + Math.max(1, s.duration), 0)
      ),
    [activeProject.slides]
  );

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  // Persist generated custom themes cleanly
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes.slice(0, 120)));
    } catch {
      // ignore quota error
    }
  }, [customThemes]);

  const handleAddCustomThemes = useCallback((themes: IslamicTheme[]) => {
    registerCustomThemes(themes);
    setCustomThemes((prev) => {
      const seen = new Set(prev.map((t) => t.id));
      const fresh = themes.filter((t) => !seen.has(t.id));
      return [...fresh, ...prev].slice(0, 120);
    });
  }, []);

  // Persist drafts cleanly to localStorage
  useEffect(() => {
    try {
      // Strip very large base64 data URLs before persisting to avoid quota overflow
      const safeProjects = projects.map((p) => ({
        ...p,
        masterAudio:
          p.masterAudio && p.masterAudio.url.startsWith("data:") && p.masterAudio.url.length > 400_000
            ? null
            : p.masterAudio,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeProjects));
    } catch {
      // silently skip storage quota errors
    }
  }, [projects]);

  // Preload selected photographic or luxury backdrop
  useEffect(() => {
    const bp = resolveBackdrop(activeProject.settings.backdropPhoto);
    if (bp?.src) preloadBackdrop(bp.src);
  }, [activeProject.settings.backdropPhoto]);

  // Sync UI Dark / Light mode to HTML root
  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    try {
      localStorage.setItem("noorreel_theme_mode", themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  // Sync audio volumes + Makkah Haram echo + Voice Changer DSP live
  useEffect(() => {
    audioEngine.setVolumes(
      muted ? 0 : activeProject.settings.voiceVolume,
      muted ? 0 : activeProject.settings.ambientVolume
    );
  }, [muted, activeProject.settings.voiceVolume, activeProject.settings.ambientVolume]);

  useEffect(() => {
    audioEngine.applyFx({
      echoPreset: activeProject.settings.echoPreset,
      echoAmount: activeProject.settings.echoAmount,
      echoDelay: activeProject.settings.echoDelay,
      voiceChangerId: activeProject.settings.voiceChangerId,
    });
  }, [
    activeProject.settings.echoPreset,
    activeProject.settings.echoAmount,
    activeProject.settings.echoDelay,
    activeProject.settings.voiceChangerId,
  ]);

  // Unlock Web Audio on first user gesture so Android APK WebView never stays muted/suspended
  useEffect(() => {
    const unlock = () => {
      void audioEngine.resumeContext();
    };
    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("touchstart", unlock, { passive: true, once: true });
    window.addEventListener("click", unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("click", unlock);
    };
  }, []);

  const updateActiveProject = useCallback(
    (updater: (prev: VideoProject) => VideoProject) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id ? { ...updater(p), updatedAt: Date.now() } : p
        )
      );
    },
    [activeProject.id]
  );

  const updateSettings = useCallback(
    (patch: Partial<ProjectSettings>) => {
      updateActiveProject((p) => ({
        ...p,
        settings: { ...p.settings, ...patch },
      }));
    },
    [updateActiveProject]
  );

  const getSlideAtTime = useCallback(
    (timeSec: number): { slide: VideoSlide | null; index: number; progress: number; localTime: number } => {
      const slides = activeProject.slides;
      if (slides.length === 0) return { slide: null, index: 0, progress: 0, localTime: 0 };
      let acc = 0;
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        const dur = Math.max(1, s.duration);
        if (timeSec < acc + dur || i === slides.length - 1) {
          const localTime = Math.max(0, timeSec - acc);
          return {
            slide: s,
            index: i,
            progress: Math.max(0, Math.min(1, localTime / dur)),
            localTime,
          };
        }
        acc += dur;
      }
      return { slide: slides[0], index: 0, progress: 0, localTime: 0 };
    },
    [activeProject.slides]
  );

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    audioEngine.stopAll();
  }, []);

  const togglePlay = useCallback(async () => {
    if (isPlayingRef.current) {
      stopPlayback();
      return;
    }

    setAudioStatusMsg("");
    const startTime = currentTimeRef.current >= totalDuration - 0.15 ? 0 : currentTimeRef.current;
    setCurrentTime(startTime);
    currentTimeRef.current = startTime;
    playOffsetRef.current = startTime;
    playStartPerfRef.current = performance.now();

    const segments = buildAudioSegments(activeProject);
    setIsPlaying(true);
    isPlayingRef.current = true;

    if (segments.length > 0) {
      const { startedCount, errors } = await audioEngine.playSequence({
        segments,
        offsetSec: startTime,
        voiceVolume: muted ? 0 : activeProject.settings.voiceVolume,
        ambientPreset: activeProject.settings.ambientPreset,
        ambientVolume: muted ? 0 : activeProject.settings.ambientVolume,
        fx: {
          echoPreset: activeProject.settings.echoPreset,
          echoAmount: activeProject.settings.echoAmount,
          echoDelay: activeProject.settings.echoDelay,
          voiceChangerId: activeProject.settings.voiceChangerId,
        },
      });
      // Re-anchor clock after async audio decode so visual captions start in exact sync with voice
      playOffsetRef.current = startTime;
      playStartPerfRef.current = performance.now();
      if (startedCount === 0 && errors.length > 0) {
        setAudioStatusMsg(`Voice issue: ${errors[0]}`);
      }
    } else {
      await audioEngine.resumeContext();
      audioEngine.setVolumes(
        muted ? 0 : activeProject.settings.voiceVolume,
        muted ? 0 : activeProject.settings.ambientVolume
      );
      if (activeProject.settings.ambientPreset !== "none") {
        audioEngine.startAmbient(
          activeProject.settings.ambientPreset,
          muted ? 0 : activeProject.settings.ambientVolume
        );
      }
    }
  }, [totalDuration, muted, activeProject, stopPlayback]);

  // Preload selected Arabic Quran font so canvas preview reflects changes immediately
  useEffect(() => {
    const preset = getArabicFontPreset(activeProject.settings.arabicFont);
    if ("fonts" in document) {
      void document.fonts.load(`${preset.weight} 54px ${preset.family}`).catch(() => {});
    }
  }, [activeProject.settings.arabicFont]);

  // Lazy-load selected stylish Urdu font (and batch-load picker fonts when Style tab opens)
  useEffect(() => {
    const uPreset = getUrduFontPreset(activeProject.settings.urduFont);
    ensureUrduFontLoaded(uPreset);
    if ("fonts" in document) {
      void document.fonts.load(`${uPreset.weight} 40px ${uPreset.family}`).catch(() => {});
    }
  }, [activeProject.settings.urduFont]);

  useEffect(() => {
    if (studioTab === "style") {
      preloadAllUrduFontsBatch();
    }
  }, [studioTab]);

  // Real-time 60fps Canvas Render Loop
  useEffect(() => {
    if (view !== "studio") return;
    let rafId = 0;

    const loop = (now: number) => {
      let t = currentTimeRef.current;
      if (isPlayingRef.current) {
        t = playOffsetRef.current + (now - playStartPerfRef.current) / 1000;
        if (t >= totalDuration) {
          stopPlayback();
          setCurrentTime(0);
          currentTimeRef.current = 0;
          t = 0;
        } else {
          currentTimeRef.current = t;
          // Throttle React state updates for smooth performance
          if (Math.abs(t - currentTime) > 0.08) {
            setCurrentTime(t);
          }
        }
      }

      const info = getSlideAtTime(t);
      if (isPlayingRef.current && info.index !== selectedSlideIdx) {
        setSelectedSlideIdx(info.index);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dims = getCanvasDimensions(activeProject.settings.aspectRatio, "preview");
          if (canvas.width !== dims.width || canvas.height !== dims.height) {
            canvas.width = dims.width;
            canvas.height = dims.height;
          }
          const ambientTime = isPlayingRef.current ? t : now / 1000;
          renderVideoFrame({
            ctx,
            width: canvas.width,
            height: canvas.height,
            theme: activeTheme,
            slide: info.slide,
            slideProgress: isPlayingRef.current ? info.progress : 0.45,
            globalTime: ambientTime,
            settings: activeProject.settings,
            audioLevels: isPlayingRef.current ? audioEngine.getFrequencyLevels(24) : [],
          });
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    view,
    activeProject,
    activeTheme,
    totalDuration,
    getSlideAtTime,
    stopPlayback,
    selectedSlideIdx,
    currentTime,
  ]);

  const jumpToSlide = (idx: number) => {
    setSelectedSlideIdx(idx);
    let acc = 0;
    for (let i = 0; i < idx; i++) {
      acc += Math.max(1, activeProject.slides[i]?.duration || 5);
    }
    const targetTime = acc + 0.6;
    setCurrentTime(targetTime);
    currentTimeRef.current = targetTime;
    playOffsetRef.current = targetTime;
    playStartPerfRef.current = performance.now();
    if (isPlaying) {
      const segments = buildAudioSegments(activeProject);
      if (segments.length > 0) {
        void audioEngine.playSequence({
          segments,
          offsetSec: targetTime,
          voiceVolume: muted ? 0 : activeProject.settings.voiceVolume,
          ambientPreset: activeProject.settings.ambientPreset,
          ambientVolume: muted ? 0 : activeProject.settings.ambientVolume,
          fx: {
            echoPreset: activeProject.settings.echoPreset,
            echoAmount: activeProject.settings.echoAmount,
            echoDelay: activeProject.settings.echoDelay,
            voiceChangerId: activeProject.settings.voiceChangerId,
          },
        });
      }
    }
  };

  const handleSelectTheme = (theme: IslamicTheme) => {
    updateActiveProject((p) => ({
      ...p,
      themeId: theme.id,
      settings: {
        ...p.settings,
        backdropPhoto: theme.suggestedBackdrop,
        // Balanced opacity so BOTH the theme's custom colors/patterns AND backdrop photo shine clearly!
        backdropOpacity: 36,
        ayatAnimation: theme.recommendedAnimation,
        lightEffectOverride: "theme",
        depthMotifOverride: "theme",
      },
    }));
    setThemeToast(`Theme Set: ${theme.name}`);
    window.setTimeout(() => setThemeToast(""), 2600);
    setMobileStudioPage("preview");
    if (view === "themes") setView("studio");
  };

  const handleQuranImport = (payload: {
    title: string;
    slides: VideoSlide[];
    masterAudio: AudioTrackAsset | null;
  }) => {
    stopPlayback();
    updateActiveProject((p) => ({
      ...p,
      title: payload.title,
      slides: payload.slides,
      // Preserve continuous recorded/uploaded masterAudio across multi-ayah slides;
      // Classic Qari multi-ayah imports pass masterAudio: null and keep per-slide audioUrl.
      masterAudio: payload.masterAudio,
      settings: {
        ...p.settings,
        // Use exact unlimited timing of the selected Ayat range by default
        minOneMinute: false,
      },
    }));
    setSelectedSlideIdx(0);
    setCurrentTime(0);
    setMobileStudioPage("preview");
    setView("studio");
  };

  const handleAttachAudio = (asset: AudioTrackAsset) => {
    stopPlayback();
    updateActiveProject((p) => {
      let slides = p.slides;
      // Match total slide duration cleanly to full voiceover length (unlimited)
      if (asset.duration && asset.duration > 2 && p.slides.length > 0) {
        const perSlide = Number((asset.duration / p.slides.length).toFixed(1));
        slides = p.slides.map((s) => ({
          ...s,
          duration: Math.max(2, perSlide),
        }));
      }
      return { ...p, masterAudio: asset, slides };
    });
    setCurrentTime(0);
  };

  const handleApplySlidesFromScript = (slides: VideoSlide[], title?: string) => {
    updateActiveProject((p) => ({
      ...p,
      title: title || p.title,
      slides,
    }));
    setSelectedSlideIdx(0);
    setCurrentTime(0);
  };

  const handleSlideChange = (idx: number, patch: Partial<VideoSlide>) => {
    updateActiveProject((p) => ({
      ...p,
      slides: p.slides.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const handleAddSlide = () => {
    const newSlide: VideoSlide = {
      id: `slide-${Date.now()}`,
      arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      translation: "All praise is due to Allah, Lord of all worlds.",
      reference: "Surah Al-Fatihah 1:2",
      duration: 5,
    };
    updateActiveProject((p) => ({
      ...p,
      slides: [...p.slides, newSlide],
    }));
    setSelectedSlideIdx(activeProject.slides.length);
  };

  const handleDuplicateSlide = (idx: number) => {
    const target = activeProject.slides[idx];
    if (!target) return;
    const copy: VideoSlide = { ...target, id: `slide-${Date.now()}` };
    const next = [...activeProject.slides];
    next.splice(idx + 1, 0, copy);
    updateActiveProject((p) => ({ ...p, slides: next }));
  };

  const handleDeleteSlide = (idx: number) => {
    if (activeProject.slides.length <= 1) return;
    updateActiveProject((p) => ({
      ...p,
      slides: p.slides.filter((_, i) => i !== idx),
    }));
    setSelectedSlideIdx(Math.max(0, idx - 1));
  };

  const handleSetTotalDuration = (targetTotal: number) => {
    updateActiveProject((p) => {
      const count = p.slides.length;
      if (count === 0) return p;
      const safeTarget = Math.max(count * 1, targetTotal);
      const base = Math.floor((safeTarget / count) * 10) / 10;
      const slides = p.slides.map((s, i) => ({
        ...s,
        duration:
          i === count - 1
            ? Math.max(1, Number((safeTarget - base * (count - 1)).toFixed(1)))
            : Math.max(1, base),
      }));
      return {
        ...p,
        slides,
        settings: { ...p.settings, minOneMinute: false },
      };
    });
  };

  const handleCreateProject = () => {
    stopPlayback();
    const fresh = createNewProject();
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    setSelectedSlideIdx(0);
    setCurrentTime(0);
    setView("studio");
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    if (activeProjectId === id) {
      setActiveProjectId(next[0].id);
      setSelectedSlideIdx(0);
      setCurrentTime(0);
    }
  };

  const handleCreateDuaVideo = useCallback(
    (payload: {
      title: string;
      arabic: string;
      english: string;
      urdu: string;
      hindi: string;
      reference: string;
      suggestedThemeId: string;
    }) => {
      stopPlayback();
      const chosenTheme = getThemeById(payload.suggestedThemeId);
      const slideId = `dua-s-${Date.now()}`;
      const newProj = createNewProject();
      const populated: VideoProject = {
        ...newProj,
        title: payload.title,
        themeId: chosenTheme.id,
        updatedAt: Date.now(),
        slides: [
          {
            id: slideId,
            arabic: payload.arabic,
            translation: payload.english,
            urduTranslation: payload.urdu,
            hindiTranslation: payload.hindi,
            reference: payload.reference,
            duration: 10,
          },
        ],
        settings: {
          ...newProj.settings,
          backdropPhoto: chosenTheme.suggestedBackdrop,
          showArabic: true,
          showTranslation: true,
          showUrduTranslation: true,
          showHindiTranslation: true,
          showReference: true,
        },
        masterAudio: null,
      };
      setProjects((prev) => [populated, ...prev]);
      setActiveProjectId(populated.id);
      setSelectedSlideIdx(0);
      setCurrentTime(0);
      setMobileStudioPage("preview");
      setView("studio");
    },
    [stopPlayback]
  );

  const quickThemes = useMemo(() => {
    const q = quickThemeSearch.trim().toLowerCase();
    const pool = [...customThemes, ...ISLAMIC_THEMES];
    return pool.filter((t) => {
      if (quickThemeCol !== "All" && t.collection !== quickThemeCol) return false;
      if (
        quickThemeCol === "Duas & Tasbeeh" &&
        quickDuaSub !== "All" &&
        t.duaCategory !== quickDuaSub
      ) {
        return false;
      }
      if (
        quickThemeCol === "Ramadan Specials" &&
        quickRamadanSub !== "All" &&
        t.ramadanCategory !== quickRamadanSub
      ) {
        return false;
      }
      if (
        quickThemeCol === "Nature & Creation" &&
        quickNatureSub !== "All" &&
        t.natureCategory !== quickNatureSub
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.mood.toLowerCase().includes(q) ||
        t.arabicMotif.toLowerCase().includes(q) ||
        (t.duaCategory?.toLowerCase().includes(q) ?? false) ||
        (t.ramadanCategory?.toLowerCase().includes(q) ?? false) ||
        (t.natureCategory?.toLowerCase().includes(q) ?? false) ||
        t.collection.toLowerCase().includes(q)
      );
    }).slice(0, quickThemeLimit);
  }, [quickThemeSearch, quickThemeCol, quickDuaSub, quickRamadanSub, quickNatureSub, quickThemeLimit, customThemes]);

  const handleGenerateRandomTheme = () => {
    const fresh = generateUniqueTheme(undefined, {
      displayIndex: ISLAMIC_THEMES.length + customThemes.length + 1,
      collection: quickThemeCol !== "All" ? quickThemeCol : undefined,
    });
    handleAddCustomThemes([fresh]);
    handleSelectTheme(fresh);
  };

  const activeSlide = activeProject.slides[selectedSlideIdx] || activeProject.slides[0];

  const studioTabs: Array<{ id: StudioTab; label: string; icon: typeof Palette }> = [
    { id: "themes", label: "Themes", icon: Palette },
    { id: "quran", label: "Quran", icon: BookOpen },
    { id: "voice", label: "Voice", icon: Mic },
    { id: "slides", label: "Slides", icon: Layers },
    { id: "style", label: "Style", icon: SlidersHorizontal },
    { id: "audio", label: "Audio", icon: Volume2 },
  ];

  return (
    <div className="h-[100dvh] w-full max-w-full flex flex-col studio-3d-shell text-[#EAE8E1] overflow-hidden">
      {/* Ultra-Clean Professional Top Bar — Secondary actions neatly tucked inside Menu */}
      <header className="min-h-11 pt-[max(0.25rem,env(safe-area-inset-top))] pb-1 shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 border-b border-[#212B27] studio-3d-topbar z-20">
        <button
          type="button"
          onClick={() => {
            setView("studio");
            setMobileStudioPage("preview");
          }}
          className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-[#FFFFFF] whitespace-nowrap shrink-0"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          <img
            src="/assets/aistudio/noorreel-icon.png"
            alt="NoorReel logo"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-[22%] object-cover shadow-[0_6px_16px_rgba(244,196,78,0.32)] ring-1 ring-[#F4C44E]/40 shrink-0"
          />
          <span>
            Noor<span className="text-[#FFC847]">Reel</span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isOnline && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#2B2010] border border-[#6E5120] text-[10px] font-semibold text-[#FFD07A]">
              <WifiOff className="w-3 h-3" />
              Offline
            </span>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu and export options"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#EAE8E1] studio-3d-chip rounded-xl border border-[#FFC847]/40 shrink-0 whitespace-nowrap"
          >
            <Menu className="w-4 h-4 text-[#FFC847]" />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Router */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {view === "themes" && (
          <Suspense
            fallback={
              <div className="h-full flex items-center justify-center text-xs text-[#9BA49E]">
                Loading themes...
              </div>
            }
          >
            <ThemeGallery
              key={themeGalleryInitialCol}
              selectedThemeId={activeProject.themeId}
              aspectRatio={activeProject.settings.aspectRatio}
              onChangeAspectRatio={(ratio) => updateSettings({ aspectRatio: ratio })}
              initialCollection={themeGalleryInitialCol}
              customThemes={customThemes}
              onAddCustomThemes={handleAddCustomThemes}
              onSelectTheme={handleSelectTheme}
            />
          </Suspense>
        )}

        {view === "duas" && (
          <DuasTasbeehView
            onCreateDuaVideo={handleCreateDuaVideo}
            onBrowseDuaThemes={() => {
              setThemeGalleryInitialCol("Duas & Tasbeeh");
              setView("themes");
            }}
          />
        )}

        {view === "quran" && (
          <div className="h-full flex flex-col min-h-0 overflow-hidden">
            <div className="shrink-0 px-2.5 pt-1 pb-1 flex items-center justify-center border-b border-[#1A2521]">
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg studio-3d-well border border-[#263630] w-full max-w-md">
                <button
                  type="button"
                  onClick={() => setQuranViewMode("classic")}
                  className={`py-1 px-2 rounded-md text-xs font-bold whitespace-nowrap truncate transition-all ${
                    quranViewMode === "classic"
                      ? "studio-3d-btn-gold"
                      : "text-[#A7B5AE] hover:text-white"
                  }`}
                >
                  Qari &amp; Quran
                </button>
                <button
                  type="button"
                  onClick={() => setQuranViewMode("allInOne")}
                  className={`py-1 px-2 rounded-md text-xs font-bold whitespace-nowrap truncate transition-all ${
                    quranViewMode === "allInOne"
                      ? "studio-3d-btn-gold"
                      : "text-[#A7B5AE] hover:text-white"
                  }`}
                >
                  Mic &amp; Echo
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <Suspense
                fallback={
                  <div className="h-full flex items-center justify-center text-sm text-[#9BA49E]">
                    Loading Quran Setup...
                  </div>
                }
              >
                {quranViewMode === "allInOne" ? (
                  <AllInOneTilawatStudio
                    arabicFontFamily={getArabicFontPreset(activeProject.settings.arabicFont).family}
                    settings={activeProject.settings}
                    onUpdateSettings={updateSettings}
                    onCompleteBuild={handleQuranImport}
                  />
                ) : (
                  <QuranStudio
                    arabicFontFamily={getArabicFontPreset(activeProject.settings.arabicFont).family}
                    onApplyToVideo={handleQuranImport}
                  />
                )}
              </Suspense>
            </div>
          </div>
        )}

        {view === "shayari" && (
          <Suspense
            fallback={
              <div className="h-full flex items-center justify-center text-sm text-[#9BA49E]">
                Loading Shayari &amp; Motivation Studio...
              </div>
            }
          >
            <AllInOneShayariStudio
              settings={activeProject.settings}
              onUpdateSettings={updateSettings}
              onCompleteBuild={handleQuranImport}
            />
          </Suspense>
        )}

        {view === "projects" && (
          <Suspense
            fallback={
              <div className="h-full flex items-center justify-center text-xs text-[#9BA49E]">
                Loading projects...
              </div>
            }
          >
            <ProjectsView
              projects={projects}
              activeProjectId={activeProject.id}
              onOpenProject={(proj) => {
                stopPlayback();
                setActiveProjectId(proj.id);
                setSelectedSlideIdx(0);
                setCurrentTime(0);
                setView("studio");
              }}
              onDeleteProject={handleDeleteProject}
              onCreateNew={handleCreateProject}
            />
          </Suspense>
        )}

        {view === "studio" && (
          <div className="h-full flex flex-col lg:flex-row min-h-0">
            {/* Inspector Panel — on mobile opens as its OWN full spacious page (no cramping!) */}
            <aside
              className={`${
                mobileStudioPage === "tool" ? "flex flex-1" : "hidden lg:flex"
              } w-full lg:w-[392px] shrink-0 lg:border-r border-[#1F2925] studio-3d-panel flex-col min-h-0 z-10`}
            >
              {/* Mobile Full-Page Back Header showing Active Theme clearly */}
              <div className="flex lg:hidden shrink-0 items-center justify-between gap-2 px-3 py-2.5 border-b border-[#2A3B34] studio-3d-well">
                <button
                  type="button"
                  onClick={() => setMobileStudioPage("preview")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold studio-3d-btn-gold shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Video Dekhein
                </button>
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md shrink-0 border border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${activeTheme.bgStops[0]}, ${activeTheme.accentColor})`,
                    }}
                  />
                  <span className="text-xs font-bold text-[#FFC847] truncate">
                    {activeTheme.name}
                  </span>
                </div>
              </div>

              {/* Active Inspector Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {studioTab === "themes" && (
                  <div className="space-y-3">
                    {/* Video Size Selector inside Studio Themes tab */}
                    <div className="p-2.5 rounded-xl border border-[#FFC847]/40 bg-[#101815] space-y-2">
                      <span className="text-[11px] font-bold text-[#FFD97D] block">
                        Video Size Chunein
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { key: "9:16", label: "TikTok", sub: "9:16", icon: Smartphone },
                            { key: "1:1", label: "Square", sub: "1:1", icon: Square },
                            { key: "16:9", label: "YouTube", sub: "16:9", icon: Monitor },
                          ] as const
                        ).map((opt) => {
                          const Icon = opt.icon;
                          const active = activeProject.settings.aspectRatio === opt.key;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => updateSettings({ aspectRatio: opt.key })}
                              className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all ${
                                active
                                  ? "studio-3d-btn-gold border-[#FFE396]"
                                  : "bg-[#16211D] border-[#2C3F37] text-[#C9D6D0] hover:border-[#FFC847]/60"
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{opt.label}</span>
                              <span className="text-[9px] opacity-80">{opt.sub}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#C8A252] tabular-nums">
                        {ISLAMIC_THEMES.length + customThemes.length}+ Themes
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          stopPlayback();
                          setThemeGalleryInitialCol(quickThemeCol);
                          setView("themes");
                        }}
                        className="text-[11px] text-[#B8C1BB] hover:text-[#C8A252] underline-offset-2 hover:underline"
                      >
                        Browse All
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateRandomTheme}
                      className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold studio-3d-btn-gold rounded-lg"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Generate Unique Theme
                    </button>

                    <input
                      type="text"
                      value={quickThemeSearch}
                      onChange={(e) => setQuickThemeSearch(e.target.value)}
                      placeholder="Search Dua, Tasbeeh, Reef, Fanous..."
                      className="w-full px-3 py-2 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#6E7872] focus:border-[#C8A252] focus:outline-none"
                    />

                    <select
                      value={quickThemeCol}
                      onChange={(e) => {
                        setQuickThemeCol(e.target.value as ThemeCollection | "All");
                        setQuickDuaSub("All");
                        setQuickRamadanSub("All");
                        setQuickNatureSub("All");
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                    >
                      <option value="All">
                        All Collections ({ISLAMIC_THEMES.length + customThemes.length})
                      </option>
                      {THEME_COLLECTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c === "Duas & Tasbeeh"
                            ? "Duas & Tasbeeh (1,600)"
                            : c === "Ramadan Specials"
                            ? "Ramadan Specials (400)"
                            : c === "Nature & Creation"
                            ? "Nature & Creation (4,000+)"
                            : c}
                        </option>
                      ))}
                    </select>

                    {quickThemeCol === "Duas & Tasbeeh" && (
                      <select
                        value={quickDuaSub}
                        onChange={(e) => setQuickDuaSub(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#FFD97D]"
                      >
                        <option value="All">All Dua & Tasbeeh Categories (1,600)</option>
                        {DUA_TASBEEH_CATEGORIES.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub} (160)
                          </option>
                        ))}
                      </select>
                    )}

                    {quickThemeCol === "Ramadan Specials" && (
                      <select
                        value={quickRamadanSub}
                        onChange={(e) => setQuickRamadanSub(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#DFBF73]"
                      >
                        <option value="All">All Ramadan Categories (400)</option>
                        {RAMADAN_CATEGORIES.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub} (40)
                          </option>
                        ))}
                      </select>
                    )}

                    {quickThemeCol === "Nature & Creation" && (
                      <select
                        value={quickNatureSub}
                        onChange={(e) => setQuickNatureSub(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#7EE8C0]"
                      >
                        <option value="All">All Qudrati Nature Categories (4,000+)</option>
                        {ALL_NATURE_CATEGORIES.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub} (100)
                          </option>
                        ))}
                      </select>
                    )}

                    <div
                      className={`grid gap-2 pt-1 ${
                        activeProject.settings.aspectRatio === "16:9" ? "grid-cols-2" : "grid-cols-3"
                      }`}
                    >
                      {quickThemes.map((t) => (
                        <ThemeThumbnail
                          key={t.id}
                          theme={t}
                          compact
                          aspectRatio={activeProject.settings.aspectRatio}
                          active={t.id === activeProject.themeId}
                          onClick={handleSelectTheme}
                        />
                      ))}
                    </div>
                    {quickThemes.length >= quickThemeLimit && quickThemeLimit < 72 && (
                      <button
                        type="button"
                        onClick={() => setQuickThemeLimit((n) => Math.min(72, n + 24))}
                        className="w-full py-2 text-[11px] font-medium bg-[#141B18] border border-[#242E2A] hover:border-[#C8A252] text-[#C8A252] rounded-lg transition-colors"
                      >
                        Show More Themes
                      </button>
                    )}
                  </div>
                )}

                {studioTab === "quran" && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setQuranViewMode("allInOne");
                        setView("quran");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl text-xs font-bold studio-3d-btn-gold flex items-center justify-center gap-2"
                    >
                      <Mic className="w-4 h-4" />
                      All-in-One: Quran + Record + Echo Setup
                    </button>
                    <Suspense
                      fallback={
                        <div className="py-8 text-center text-xs text-[#9BA49E]">
                          Loading Quran Studio...
                        </div>
                      }
                    >
                      <QuranStudio
                        compact
                        arabicFontFamily={getArabicFontPreset(activeProject.settings.arabicFont).family}
                        onApplyToVideo={handleQuranImport}
                      />
                    </Suspense>
                  </div>
                )}

                {studioTab === "voice" && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setQuranViewMode("allInOne");
                        setView("quran");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl text-xs font-bold studio-3d-btn-gold flex items-center justify-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" />
                      Record WITH Quran Ayahs (All-in-One Setup)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setView("shayari");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl text-xs font-bold studio-3d-chip text-[#34D399] flex items-center justify-center gap-2"
                    >
                      <Feather className="w-4 h-4" />
                      Urdu / Hindi / English Shayari &amp; Motivation
                    </button>
                    <Suspense
                      fallback={
                        <div className="py-8 text-center text-xs text-[#9BA49E]">
                          Loading Voice Studio...
                        </div>
                      }
                    >
                      <VoiceStudio
                        currentAudio={activeProject.masterAudio}
                        onAttachAudio={handleAttachAudio}
                        onApplySlides={handleApplySlidesFromScript}
                      />
                    </Suspense>
                  </div>
                )}

                {studioTab === "slides" && (
                  <div className="space-y-4">
                    {/* Active Theme Indicator right inside Text Editor */}
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#2C3E36] studio-3d-well">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg shrink-0 border border-white/25"
                          style={{
                            background: `linear-gradient(135deg, ${activeTheme.bgStops[0]}, ${activeTheme.accentColor})`,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] text-[#8B958F] leading-none">
                            Active Theme
                          </div>
                          <div className="text-xs font-bold text-[#F4F1E8] truncate mt-0.5">
                            {activeTheme.name}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStudioTab("themes")}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold studio-3d-chip text-[#FFC847] shrink-0"
                      >
                        Change
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#9BA49E] mb-1">Project Title</label>
                      <input
                        type="text"
                        value={activeProject.title}
                        onChange={(e) =>
                          updateActiveProject((p) => ({ ...p, title: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#1D2522] gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={selectedSlideIdx <= 0}
                          onClick={() => jumpToSlide(Math.max(0, selectedSlideIdx - 1))}
                          aria-label="Previous slide"
                          className="p-1.5 rounded-md bg-[#16201D] border border-[#2A3B34] text-[#EAE8E1] disabled:opacity-35"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-[#C8A252] tabular-nums whitespace-nowrap">
                          {selectedSlideIdx + 1} / {activeProject.slides.length}
                        </span>
                        <button
                          type="button"
                          disabled={selectedSlideIdx >= activeProject.slides.length - 1}
                          onClick={() =>
                            jumpToSlide(
                              Math.min(activeProject.slides.length - 1, selectedSlideIdx + 1)
                            )
                          }
                          aria-label="Next slide"
                          className="p-1.5 rounded-md bg-[#16201D] border border-[#2A3B34] text-[#EAE8E1] disabled:opacity-35"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDuplicateSlide(selectedSlideIdx)}
                          title="Duplicate slide"
                          className="p-1.5 text-[#9BA49E] hover:text-[#EAE8E1] rounded"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={activeProject.slides.length <= 1}
                          onClick={() => handleDeleteSlide(selectedSlideIdx)}
                          title="Delete slide"
                          className="p-1.5 text-[#9BA49E] hover:text-[#E58A7E] disabled:opacity-40 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleAddSlide}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#1C2622] text-[#EAE8E1] rounded-md hover:bg-[#26342E]"
                        >
                          <Plus className="w-3 h-3" /> Add
                        </button>
                      </div>
                    </div>

                    {activeSlide && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] text-[#9BA49E] mb-1">
                            Main Text (Arabic / Urdu / Hindi / English)
                          </label>
                          <textarea
                            dir={
                              /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(
                                activeSlide.arabic || ""
                              )
                                ? "rtl"
                                : "ltr"
                            }
                            rows={2}
                            value={activeSlide.arabic}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, { arabic: e.target.value })
                            }
                            style={{
                              fontFamily: /[\u0600-\u06FF]/.test(activeSlide.arabic || "")
                                ? "var(--font-arabic)"
                                : "var(--font-sans)",
                            }}
                            className="w-full px-3 py-2 text-lg leading-loose bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#F5F2EA] focus:border-[#C8A252] focus:outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#9BA49E] mb-1">
                            English / Primary Translation
                          </label>
                          <textarea
                            rows={2}
                            value={activeSlide.translation}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, { translation: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs leading-relaxed bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#F5E7C1] font-medium mb-1">
                            Urdu Tarjuma (Ulama-e-Deoband)
                          </label>
                          <textarea
                            dir="rtl"
                            rows={2}
                            value={activeSlide.urduTranslation || ""}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, {
                                urduTranslation: e.target.value,
                              })
                            }
                            placeholder="اردو ترجمہ یہاں لکھیں..."
                            style={{ fontFamily: '"Noto Nastaliq Urdu", "Amiri", serif' }}
                            className="w-full px-3 py-2 text-sm leading-[1.95] bg-[#0B0F0E] border border-[#3B3322] rounded-lg text-[#F5E7C1] focus:border-[#FFC847] focus:outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#D8F0E4] font-medium mb-1">
                            Hindi Tarjuma (Authentic)
                          </label>
                          <textarea
                            rows={2}
                            value={activeSlide.hindiTranslation || ""}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, {
                                hindiTranslation: e.target.value,
                              })
                            }
                            placeholder="हिन्दी तर्जुमा यहाँ लिखें..."
                            style={{
                              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
                            }}
                            className="w-full px-3 py-2 text-xs leading-relaxed bg-[#0B0F0E] border border-[#23382E] rounded-lg text-[#D8F0E4] focus:border-[#34D399] focus:outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#9BA49E] mb-1">
                            Reference / Subtitle
                          </label>
                          <input
                            type="text"
                            value={activeSlide.reference}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, { reference: e.target.value })
                            }
                            placeholder="e.g. Surah Ash-Sharh 94:5"
                            className="w-full px-3 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                          />
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-[#9BA49E]">Slide Duration (Unlimited)</span>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                step={0.5}
                                value={activeSlide.duration}
                                onChange={(e) => {
                                  const v = Math.max(1, Number(e.target.value) || 1);
                                  handleSlideChange(selectedSlideIdx, { duration: v });
                                }}
                                className="w-16 px-1.5 py-0.5 text-right text-xs font-mono tabular-nums bg-[#0B0F0E] border border-[#2A3530] rounded text-[#DFBF73]"
                              />
                              <span className="text-[#7E8882] font-mono">sec</span>
                            </div>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={Math.max(120, Math.ceil(activeSlide.duration))}
                            step={0.5}
                            value={activeSlide.duration}
                            onChange={(e) =>
                              handleSlideChange(selectedSlideIdx, {
                                duration: Number(e.target.value),
                              })
                            }
                            className="w-full studio-slider"
                          />
                          <div className="p-2.5 rounded-lg border border-[#222E29] studio-3d-well space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-[10px] text-[#8B958F]">
                                  Total Video Timing · Unlimited
                                </div>
                                <div className="text-xs font-mono tabular-nums text-[#C8A252]">
                                  {formatTime(totalDuration)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setStudioTab("quran")}
                                className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold studio-3d-btn-gold rounded-md whitespace-nowrap shrink-0"
                              >
                                <BookOpen className="w-3 h-3" />
                                Choose Ayat Range
                              </button>
                            </div>
                            <div className="grid grid-cols-5 gap-1">
                              {[
                                { label: "30s", sec: 30 },
                                { label: "1m", sec: 60 },
                                { label: "2m", sec: 120 },
                                { label: "5m", sec: 300 },
                                { label: "10m", sec: 600 },
                              ].map((preset) => (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => handleSetTotalDuration(preset.sec)}
                                  className="py-1 text-[10px] font-mono tabular-nums rounded border border-[#28332E] text-[#B4BEB8] hover:border-[#C8A252] hover:text-[#DFBF73] transition-colors"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {studioTab === "style" && (
                  <div className="space-y-4">
                    {/* Unique Luxury Backdrops (1,000+ Graded + 32 Studio Base Scenes) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-[#EAE8E1]">
                          Unique Luxury Backdrops
                        </label>
                        <span className="text-[10px] text-[#C8A252] tabular-nums">
                          {LUXURY_BACKDROPS.length.toLocaleString()} Luxury + {BASE_BACKDROP_IDS.length - 1} Base
                        </span>
                      </div>

                      {(() => {
                        const currentBp = resolveBackdrop(activeProject.settings.backdropPhoto);
                        return (
                          <div className="flex items-center gap-2.5 p-2 rounded-lg border border-[#242F2B] studio-3d-well">
                            <div className="relative w-10 h-14 rounded overflow-hidden shrink-0 bg-[#0B0F0E] border border-[#2A3530]">
                              {currentBp.src && (
                                <img
                                  src={currentBp.src}
                                  alt={currentBp.label}
                                  style={currentBp.luxury?.filter ? { filter: currentBp.luxury.filter } : undefined}
                                  className="absolute inset-0 w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-medium text-[#F4F1E8] truncate">
                                {currentBp.label}
                              </div>
                              <div className="text-[10px] text-[#8B958F] truncate">
                                {currentBp.hint}
                              </div>
                              <button
                                type="button"
                                onClick={() => setBackdropsModalOpen(true)}
                                className="mt-1.5 px-2.5 py-1 text-[10px] font-semibold studio-3d-btn-gold rounded-md"
                              >
                                Browse All 1,000
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
                        {BASE_BACKDROP_IDS.map((key) => {
                          const item = BACKDROP_PHOTOS[key];
                          const active = activeProject.settings.backdropPhoto === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => updateSettings({ backdropPhoto: key })}
                              className={`relative h-14 rounded-lg overflow-hidden border text-left transition-all studio-3d-card ${
                                active
                                  ? "border-[#C8A252] ring-1 ring-[#C8A252]/60"
                                  : "border-[#222B27] hover:border-[#42524B]"
                              }`}
                            >
                              {item.src ? (
                                <img
                                  src={item.src}
                                  alt={item.label}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-[#141A18]" />
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                              <span className="relative z-10 block px-2 pt-7 text-[10px] font-medium text-[#F4F1E8] truncate drop-shadow">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {activeProject.settings.backdropPhoto !== "none" && (
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#9BA49E]">Backdrop Blend</span>
                          <span className="font-mono tabular-nums text-[#C8A252]">
                            {activeProject.settings.backdropOpacity}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={activeProject.settings.backdropOpacity}
                          onChange={(e) =>
                            updateSettings({ backdropOpacity: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>
                    )}

                    {/* Unique Lighting & 3D Depth Motif Selectors */}
                    <div className="pt-2 border-t border-[#1D2522] space-y-2.5">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-medium text-[#EAE8E1]">
                            Lighting & Aura Effect
                          </label>
                          <span className="text-[10px] text-[#C8A252] tabular-nums">16 FX</span>
                        </div>
                        <select
                          value={activeProject.settings.lightEffectOverride || "theme"}
                          onChange={(e) =>
                            updateSettings({
                              lightEffectOverride: e.target.value as LightEffectType | "theme",
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
                        >
                          {LIGHT_EFFECTS.map((fx) => (
                            <option key={fx.id} value={fx.id}>
                              {fx.id === "theme"
                                ? `Auto · ${LIGHT_EFFECTS.find((x) => x.id === activeTheme.lightEffect)?.label || fx.label}`
                                : fx.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-medium text-[#EAE8E1]">
                            3D Geometry Animation
                          </label>
                          <span className="text-[10px] text-[#C8A252] tabular-nums">12 FX</span>
                        </div>
                        <select
                          value={activeProject.settings.depthMotifOverride || "theme"}
                          onChange={(e) =>
                            updateSettings({
                              depthMotifOverride: e.target.value as DepthMotifType | "theme",
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
                        >
                          {DEPTH_MOTIFS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.id === "theme"
                                ? `Auto · ${DEPTH_MOTIFS.find((x) => x.id === activeTheme.depthMotif)?.label || m.label}`
                                : m.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Quran Calligraphy Font Picker (14 Unique Styles) */}
                    <div className="pt-2 border-t border-[#1D2522] space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-[#EAE8E1]">
                          Quran Calligraphy Font
                        </label>
                        <span className="text-[10px] font-mono tabular-nums text-[#C8A252]">
                          {ARABIC_FONTS.length} styles
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                        {ARABIC_FONTS.map((font) => {
                          const active =
                            (activeProject.settings.arabicFont || "amiriQuran") === font.id;
                          return (
                            <button
                              key={font.id}
                              type="button"
                              onClick={() => updateSettings({ arabicFont: font.id })}
                              className={`p-2 rounded-lg text-left border transition-all studio-3d-card ${
                                active
                                  ? "border-[#C8A252] ring-1 ring-[#C8A252]/50 text-[#F4F1E8]"
                                  : "border-[#222C28] text-[#9BA49E] hover:border-[#42524B]"
                              }`}
                            >
                              <div
                                dir="rtl"
                                className="text-[15px] leading-snug text-[#F5EFE0] text-center py-0.5 truncate"
                                style={{ fontFamily: font.family, fontWeight: font.weight }}
                              >
                                بِسْمِ اللَّهِ
                              </div>
                              <div className="mt-1 text-[10px] font-medium truncate">
                                {font.label}
                              </div>
                              <div className="text-[9px] text-[#7D8781] truncate">
                                {font.styleTag}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 64 Modern & Stylish Urdu Font Picker */}
                    <div className="pt-3 border-t border-[#1D2522] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-[#F5E7C1]">
                          Stylish Urdu Fonts (Modern &amp; Calligraphy)
                        </label>
                        <span className="text-[11px] font-mono tabular-nums font-bold text-[#FFC847]">
                          {URDU_STYLISH_FONTS.length} fonts
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {URDU_FONT_CATEGORIES.map((cat) => {
                          const isCat = urduFontCat === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setUrduFontCat(cat)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                isCat
                                  ? "bg-[#2C220D] border-[#FFC847] text-[#FFC847]"
                                  : "bg-[#0D1311] border-[#25332D] text-[#9BA49E] hover:text-white"
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
                        {URDU_STYLISH_FONTS.filter(
                          (uf) => urduFontCat === "All" || uf.category === urduFontCat
                        ).map((uf) => {
                          const active =
                            (activeProject.settings.urduFont || "ur-gulzar-gold") === uf.id;
                          return (
                            <button
                              key={uf.id}
                              type="button"
                              onClick={() => {
                                ensureUrduFontLoaded(uf);
                                updateSettings({ urduFont: uf.id });
                              }}
                              className={`p-2 rounded-xl text-left border transition-all studio-3d-card ${
                                active
                                  ? "border-[#FFC847] ring-1 ring-[#FFC847]/60 text-[#F4F1E8]"
                                  : "border-[#222C28] text-[#9BA49E] hover:border-[#4D5E57]"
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
                              <div className="mt-0.5 text-[10px] font-semibold truncate text-[#EAE8E1]">
                                {uf.label}
                              </div>
                              <div className="text-[9px] text-[#7D8781] truncate">
                                {uf.styleTag}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Multi-Color Word-by-Word Recitation Highlight */}
                    <div className="pt-2 border-t border-[#1D2522] space-y-2.5">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <div className="text-[11px] font-medium text-[#EAE8E1]">
                            Word-by-Word Highlight
                          </div>
                          <div className="text-[10px] text-[#7D8781]">
                            Highlights each recited word in color
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={activeProject.settings.wordHighlightEnabled !== false}
                          onChange={(e) =>
                            updateSettings({ wordHighlightEnabled: e.target.checked })
                          }
                          className="accent-[#C8A252] w-4 h-4"
                        />
                      </label>

                      {activeProject.settings.wordHighlightEnabled !== false && (
                        <>
                          <div className="grid grid-cols-3 gap-1">
                            {(
                              [
                                { id: "glow", label: "Aura Glow" },
                                { id: "pill", label: "Color Ribbon" },
                                { id: "underline", label: "Underline" },
                              ] as Array<{ id: WordHighlightStyle; label: string }>
                            ).map((st) => {
                              const active =
                                (activeProject.settings.wordHighlightStyle || "glow") === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => updateSettings({ wordHighlightStyle: st.id })}
                                  className={`py-1.5 text-[10px] font-medium rounded-md border transition-colors ${
                                    active
                                      ? "bg-[#1C2622] border-[#C8A252] text-[#DFBF73]"
                                      : "bg-[#0B0F0E] border-[#222B27] text-[#8B958F] hover:text-[#EAE8E1]"
                                  }`}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-3 gap-1.5">
                            {WORD_HIGHLIGHT_PALETTES.map((pal) => {
                              const active =
                                (activeProject.settings.wordHighlightPalette || "rainbowCycle") ===
                                pal.id;
                              const swatchStyle =
                                pal.id === "rainbowCycle"
                                  ? {
                                      background:
                                        "linear-gradient(90deg, #FFD86B, #4BE3A4, #5EC8FF, #FF8FA3, #C792FF)",
                                    }
                                  : pal.id === "themeAccent"
                                  ? { background: activeTheme.accentColor }
                                  : { background: pal.colors[0] };
                              return (
                                <button
                                  key={pal.id}
                                  type="button"
                                  onClick={() => updateSettings({ wordHighlightPalette: pal.id })}
                                  title={pal.desc}
                                  className={`p-1.5 rounded-lg border text-left transition-all ${
                                    active
                                      ? "border-[#C8A252] bg-[#19221E] text-[#F4F1E8]"
                                      : "border-[#222B27] bg-[#0B0F0E] text-[#9BA49E] hover:border-[#415049]"
                                  }`}
                                >
                                  <span
                                    className="block h-2.5 w-full rounded-sm mb-1"
                                    style={swatchStyle}
                                  />
                                  <span className="block text-[9.5px] font-medium truncate">
                                    {pal.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Quran Ayat Animation Picker */}
                    <div className="pt-2 border-t border-[#1D2522] space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#EAE8E1]">
                          <Sparkles className="w-3.5 h-3.5 text-[#C8A252]" />
                          Quran Ayat Animation
                        </label>
                        <span className="text-[10px] text-[#7D8781] tabular-nums">
                          {AYAT_ANIMATIONS.length} FX
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {AYAT_ANIMATIONS.map((anim) => {
                          const active = activeProject.settings.ayatAnimation === anim.id;
                          return (
                            <button
                              key={anim.id}
                              type="button"
                              onClick={() => updateSettings({ ayatAnimation: anim.id })}
                              className={`p-2 rounded-lg text-left border transition-all studio-3d-card ${
                                active
                                  ? "border-[#C8A252] text-[#F4F1E8]"
                                  : "border-[#222C28] text-[#9BA49E] hover:border-[#42524B]"
                              }`}
                            >
                              <div className="text-[11px] font-medium truncate">{anim.label}</div>
                              <div className="mt-0.5 text-[10px] text-[#7D8781] line-clamp-1">
                                {anim.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Visualizer */}
                    <div className="space-y-3 pt-2 border-t border-[#1D2522]">
                      <div>
                        <label className="block text-[11px] text-[#9BA49E] mb-1.5">
                          Visualizer
                        </label>
                        <select
                          value={activeProject.settings.visualizer}
                          onChange={(e) =>
                            updateSettings({ visualizer: e.target.value as VisualizerStyle })
                          }
                          className="w-full px-2 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-md text-[#EAE8E1]"
                        >
                          <option value="bars">Gold Bars</option>
                          <option value="line">Calm Wave</option>
                          <option value="ring">Halo Pulse</option>
                          <option value="none">None</option>
                        </select>
                      </div>
                    </div>

                    {/* Sliders */}
                    <div className="space-y-3 pt-2 border-t border-[#1D2522]">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#9BA49E]">Arabic Text Size</span>
                          <span className="font-mono tabular-nums text-[#C8A252]">
                            {activeProject.settings.arabicFontSize}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={28}
                          max={76}
                          value={activeProject.settings.arabicFontSize}
                          onChange={(e) =>
                            updateSettings({ arabicFontSize: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#9BA49E]">Translation Size</span>
                          <span className="font-mono tabular-nums text-[#C8A252]">
                            {activeProject.settings.translationFontSize}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={40}
                          value={activeProject.settings.translationFontSize}
                          onChange={(e) =>
                            updateSettings({ translationFontSize: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#9BA49E]">Geometric Pattern</span>
                          <span className="font-mono tabular-nums text-[#C8A252]">
                            {activeProject.settings.patternOpacityOverride}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={200}
                          value={activeProject.settings.patternOpacityOverride}
                          onChange={(e) =>
                            updateSettings({ patternOpacityOverride: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#9BA49E]">Atmospheric Particles</span>
                          <span className="font-mono tabular-nums text-[#C8A252]">
                            {activeProject.settings.particleIntensity}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={activeProject.settings.particleIntensity}
                          onChange={(e) =>
                            updateSettings({ particleIntensity: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>
                    </div>

                    {/* Visibility toggles */}
                    <div className="space-y-2 pt-2 border-t border-[#1D2522] text-xs">
                      {(
                        [
                          { key: "depth3D", label: "Enable 3D Geometry Motif" },
                          { key: "lightRays", label: "Enable Lighting & Aura FX" },
                          { key: "minOneMinute", label: "Minimum 1 Min Export (60s)" },
                          { key: "showArabic", label: "Show Arabic Calligraphy" },
                          { key: "showTranslation", label: "Show English / Main Translation" },
                          { key: "showUrduTranslation", label: "Show Urdu Tarjuma (Deoband)" },
                          { key: "showHindiTranslation", label: "Show Hindi Tarjuma" },
                          { key: "showReference", label: "Show Surah Reference" },
                          { key: "kenBurns", label: "Slow Camera Drift" },
                          { key: "showHandle", label: "Show Islamic Name Signature" },
                        ] as const
                      ).map((t) => (
                        <label
                          key={t.key}
                          className="flex items-center justify-between py-1 cursor-pointer"
                        >
                          <span className="text-[#B5BEB8]">{t.label}</span>
                          <input
                            type="checkbox"
                            checked={activeProject.settings[t.key] !== false}
                            onChange={(e) => updateSettings({ [t.key]: e.target.checked })}
                            className="accent-[#C8A252] w-3.5 h-3.5"
                          />
                        </label>
                      ))}
                      {activeProject.settings.showHandle && (
                        <input
                          type="text"
                          dir="auto"
                          value={activeProject.settings.creatorHandle}
                          onChange={(e) => updateSettings({ creatorHandle: e.target.value })}
                          placeholder={DEFAULT_QARI_SIGNATURE}
                          className="w-full px-3 py-1.5 text-sm bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#F4D078]"
                        />
                      )}
                    </div>
                  </div>
                )}

                {studioTab === "audio" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#FFC847]">
                          500% Boost · Makkah Echo · 221 Voices
                        </p>
                        <p className="text-xs text-[#9BA6A0]">
                          Loud clear Haramain acoustics &amp; live voice changers.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStudioTab("voice")}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold studio-3d-btn-gold shrink-0"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        Record / Own Audio
                      </button>
                    </div>

                    {/* 500% ULTRA-LOUD VOLUME BOOST */}
                    <div className="p-3.5 rounded-2xl border border-[#2B3D36] studio-3d-card space-y-3">
                      {activeProject.masterAudio && (
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1E2C27]">
                          <span className="text-xs font-medium text-[#EAE8E1] truncate">
                            {activeProject.masterAudio.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateActiveProject((p) => ({ ...p, masterAudio: null }))}
                            className="text-xs text-[#FF8A8A] hover:underline shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1.5">
                          <span className="font-semibold text-[#F4F1E8]">
                            Ultra Speaker Boost (0–500%)
                          </span>
                          <span className="font-mono font-bold tabular-nums text-sm text-[#FFC847]">
                            {activeProject.settings.voiceVolume}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={500}
                          step={5}
                          value={activeProject.settings.voiceVolume}
                          onChange={(e) =>
                            updateSettings({ voiceVolume: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                        <div className="grid grid-cols-5 gap-1.5 mt-2">
                          {[100, 200, 300, 400, 500].map((v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => updateSettings({ voiceVolume: v })}
                              className={`py-1.5 rounded-lg text-[11px] font-mono font-bold tabular-nums border transition-all ${
                                activeProject.settings.voiceVolume === v
                                  ? "studio-3d-btn-gold border-transparent"
                                  : "bg-[#0D1311] border-[#26352F] text-[#A9B5AE] hover:border-[#FFC847]"
                              }`}
                            >
                              {v}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* MAKKAH AL-MUKARRAMAH ECHO / REVERB */}
                    <div className="p-3.5 rounded-2xl border border-[#2B3D36] studio-3d-card space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#34D399]">
                          Masjid al-Haram Echo / Reverb
                        </span>
                        <span className="text-[11px] font-arabic text-[#FFC847]">
                          المسجد الحرام
                        </span>
                      </div>
                      <select
                        value={activeProject.settings.echoPreset || "makkah_haram"}
                        onChange={(e) =>
                          updateSettings({
                            echoPreset: e.target.value as typeof activeProject.settings.echoPreset,
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm bg-[#0C1210] border border-[#283832] rounded-xl text-[#F4F1E8]"
                      >
                        {ECHO_PRESETS.map((ep) => (
                          <option key={ep.id} value={ep.id}>
                            {ep.label} ({ep.arabic})
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5C0BA]">Echo Strength</span>
                            <span className="font-mono tabular-nums text-[#34D399]">
                              {activeProject.settings.echoAmount ?? 38}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={activeProject.settings.echoAmount ?? 38}
                            onChange={(e) =>
                              updateSettings({ echoAmount: Number(e.target.value) })
                            }
                            className="w-full studio-slider"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#B5C0BA]">Haram Delay</span>
                            <span className="font-mono tabular-nums text-[#60A5FA]">
                              {activeProject.settings.echoDelay ?? 30}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={activeProject.settings.echoDelay ?? 30}
                            onChange={(e) =>
                              updateSettings({ echoDelay: Number(e.target.value) })
                            }
                            className="w-full studio-slider"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 221 UNIQUE DSP VOICE CHANGERS */}
                    <div className="p-3.5 rounded-2xl border border-[#2B3D36] studio-3d-card space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#C084FC]">
                          Voice Changer Studio ({VOICE_CHANGERS.length})
                        </span>
                        <span className="text-[11px] text-[#FFC847] truncate max-w-[140px]">
                          {getVoiceChangerById(activeProject.settings.voiceChangerId).name}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={vcSearch}
                          onChange={(e) => setVcSearch(e.target.value)}
                          placeholder="Search 221 voices..."
                          className="px-2.5 py-2 text-xs bg-[#0C1210] border border-[#283832] rounded-xl text-[#F4F1E8]"
                        />
                        <select
                          value={vcCategory}
                          onChange={(e) => setVcCategory(e.target.value)}
                          className="px-2 py-2 text-xs bg-[#0C1210] border border-[#283832] rounded-xl text-[#F4F1E8]"
                        >
                          <option value="All">All Categories (221)</option>
                          {VOICE_CHANGER_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                        {VOICE_CHANGERS.filter((vc) => {
                          if (vcCategory !== "All" && vc.category !== vcCategory) return false;
                          const q = vcSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            vc.name.toLowerCase().includes(q) ||
                            vc.category.toLowerCase().includes(q) ||
                            vc.desc.toLowerCase().includes(q)
                          );
                        }).map((vc) => {
                          const active =
                            (activeProject.settings.voiceChangerId || "vc-normal") === vc.id;
                          return (
                            <button
                              key={vc.id}
                              type="button"
                              onClick={() =>
                                updateSettings({
                                  voiceChangerId: vc.id,
                                  echoPreset: vc.echoPreset || activeProject.settings.echoPreset,
                                  echoAmount: vc.recommendedEcho ?? activeProject.settings.echoAmount,
                                  echoDelay: vc.recommendedDelay ?? activeProject.settings.echoDelay,
                                })
                              }
                              className={`p-2 rounded-xl border text-left transition-all ${
                                active
                                  ? "bg-gradient-to-br from-[#2B2042] to-[#1A332E] border-[#FFC847] text-white shadow-md"
                                  : "bg-[#0C1210] border-[#212E29] text-[#A9B5AE] hover:border-[#60A5FA]"
                              }`}
                            >
                              <div className="text-[11px] font-semibold truncate">{vc.name}</div>
                              <div className="text-[10px] opacity-75 truncate">{vc.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#B5C0BA]">
                        Background Ambient Sound
                      </label>
                      {AMBIENT_PRESETS.map((preset) => {
                        const active = activeProject.settings.ambientPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              updateSettings({ ambientPreset: preset.id });
                              if (isPlayingRef.current) {
                                audioEngine.startAmbient(
                                  preset.id,
                                  muted ? 0 : activeProject.settings.ambientVolume
                                );
                              }
                            }}
                            className={`w-full px-3 py-2.5 text-left rounded-xl border transition-colors ${
                              active
                                ? "bg-[#1A2825] border-[#FFC847] text-[#F4F1E8]"
                                : "bg-[#0C1210] border-[#212E29] text-[#A0AAA4] hover:border-[#3A4942]"
                            }`}
                          >
                            <div className="text-xs font-semibold">{preset.label}</div>
                            <div className="text-[11px] text-[#8B9892]">{preset.desc}</div>
                          </button>
                        );
                      })}
                    </div>

                    {activeProject.settings.ambientPreset !== "none" && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-[#B5C0BA]">Ambient Level</span>
                          <span className="font-mono tabular-nums text-[#FFC847]">
                            {activeProject.settings.ambientVolume}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={activeProject.settings.ambientVolume}
                          onChange={(e) =>
                            updateSettings({ ambientVolume: Number(e.target.value) })
                          }
                          className="w-full studio-slider"
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountModalTab("privacy");
                        setAccountModalOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs text-[#9BA6A0] border border-[#24322C] hover:border-[#60A5FA] hover:text-white"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                      Privacy Policy &amp; Mic Permissions
                    </button>
                  </div>
                )}
              </div>

              {/* Clean Single-Row Tool Switcher — all tools neatly inside one Hub */}
              <div className="shrink-0 p-2.5 border-t border-[#1F2B26] studio-3d-well">
                <button
                  type="button"
                  onClick={() => setHubOpen(true)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#2D3E37] bg-[#0E1614] hover:border-[#FFC847]/65 text-[#F1EFE9] transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <LayoutGrid className="w-4 h-4 text-[#FFC847] shrink-0" />
                    <span className="text-xs font-bold truncate">
                      Tool:{" "}
                      <span className="text-[#FFC847]">
                        {studioTabs.find((t) => t.id === studioTab)?.label || "Themes"}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[#9EB2AA] shrink-0">
                    All Tools
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </aside>

            {/* Center Live 3D Video Canvas Stage — FULL SPACIOUS SCREEN on mobile Preview page! */}
            <section
              className={`${
                mobileStudioPage === "preview" ? "flex" : "hidden lg:flex"
              } flex-1 flex-col min-w-0 min-h-0 relative overflow-hidden`}
            >
              {/* Interactive 3D Canvas Viewport */}
              <div
                className="flex-1 min-h-0 flex items-center justify-center p-2.5 sm:p-4 lg:p-7 overflow-hidden relative studio-3d-stage"
                onMouseMove={(e) => {
                  if (!tilt3DEnabled) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ny = (e.clientY - rect.top) / rect.height - 0.5;
                  setStageTilt({
                    rx: Number((-ny * 8).toFixed(2)),
                    ry: Number((nx * 10).toFixed(2)),
                  });
                }}
                onMouseLeave={() => setStageTilt({ rx: 0, ry: 0 })}
              >
                {/* Ambient stage floor glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-[56%] h-24 studio-3d-floor-glow"
                />

                <div
                  style={{
                    transform: tilt3DEnabled
                      ? `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg) translateZ(14px)`
                      : "none",
                  }}
                  className={`relative z-10 flex items-center justify-center rounded-2xl overflow-hidden border border-[#2C3A34] bg-black studio-3d-viewport ${
                    activeProject.settings.aspectRatio === "9:16"
                      ? "h-full max-h-full aspect-[9/16]"
                      : activeProject.settings.aspectRatio === "1:1"
                      ? "h-full max-h-[82%] aspect-square"
                      : "w-full max-w-3xl aspect-video"
                  }`}
                >
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full block object-contain"
                  />
                </div>
              </div>

              {/* Compact Playback Transport */}
              <div className="shrink-0 px-5 py-2.5 border-t border-[#1E2824] studio-3d-well flex items-center justify-between gap-4 z-10">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      stopPlayback();
                      setCurrentTime(0);
                      currentTimeRef.current = 0;
                      setSelectedSlideIdx(0);
                    }}
                    aria-label="Restart preview"
                    className="p-2 text-[#9BA49E] hover:text-[#EAE8E1] rounded-lg"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                    className="flex items-center justify-center w-9 h-9 rounded-full studio-3d-btn-gold shrink-0"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>
                  <span className="text-xs font-mono tabular-nums text-[#C9CFCB] whitespace-nowrap">
                    {formatTime(currentTime)} / {formatTime(totalDuration)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStudioTab("quran")}
                    title="Select From–To Ayat range"
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-md border border-[#3A3524] text-[#DFBF73] hover:border-[#C8A252] transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3 h-3" />
                    Ayat Range
                  </button>
                </div>

                <div className="hidden md:flex items-center gap-3 text-xs text-[#8B958F] min-w-0">
                  {audioStatusMsg ? (
                    <span className="text-[#E58A7E] truncate max-w-[260px]">{audioStatusMsg}</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setStudioTab("voice")}
                        className="truncate max-w-[210px] text-[#C8A252] hover:underline"
                      >
                        {activeProject.masterAudio?.label
                          ? `Voice: ${activeProject.masterAudio.label}`
                          : hasPerSlideAudio
                          ? "Voice: Synced Quran Recitation"
                          : "Add Voice / Quran Audio"}
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[150px] text-[#D7D2C5]">
                        {activeTheme.name}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setHubOpen(true)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-[#FFC847]/60 bg-[#1B1910] text-[#FFD97D] hover:bg-[#2A2515] transition-colors whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Tools</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTilt3DEnabled((v) => !v);
                      setStageTilt({ rx: 0, ry: 0 });
                    }}
                    title={tilt3DEnabled ? "Disable 3D stage tilt" : "Enable 3D stage tilt"}
                    className={`flex items-center gap-1 px-2 py-1.5 text-[10px] font-medium rounded-lg border transition-colors ${
                      tilt3DEnabled
                        ? "border-[#C8A252]/70 text-[#DFBF73] bg-[#1A221F]"
                        : "border-[#25302C] text-[#8B958F] hover:text-[#EAE8E1]"
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="p-2 text-[#9BA49E] hover:text-[#EAE8E1] rounded-lg"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Multi-Slide Timeline Strip */}
              <div className="shrink-0 px-5 py-3 bg-[#080B0A] border-t border-[#1A221F] overflow-x-auto z-10">
                <div className="flex items-center gap-2 min-w-max">
                  {activeProject.slides.map((s, idx) => {
                    const widthPx = Math.max(116, Math.round(s.duration * 16));
                    const isSelected = idx === selectedSlideIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => jumpToSlide(idx)}
                        style={{ width: `${widthPx}px` }}
                        className={`h-11 px-3 rounded-lg border shrink-0 studio-3d-card flex items-center justify-between gap-3 ${
                          isSelected
                            ? "border-[#C8A252]"
                            : "border-[#212A26] hover:border-[#3A4842]"
                        }`}
                      >
                        <span className="text-xs font-semibold font-mono text-[#C8A252] whitespace-nowrap">
                          Slide {idx + 1}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#7E8882] whitespace-nowrap">
                          {s.duration.toFixed(1)}s
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleAddSlide}
                    className="h-11 px-4 rounded-lg border border-dashed border-[#2C3732] text-[#8B958F] hover:text-[#EAE8E1] hover:border-[#C8A252] flex items-center gap-1.5 text-xs shrink-0 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Slide
                  </button>
                </div>
              </div>

            </section>
          </div>
        )}
      </main>

      {/* Clean 4-Tab Bottom Navigation Dock — extra categories tucked neatly in More */}
      <nav
        aria-label="Primary navigation"
        className="shrink-0 studio-3d-dock px-2 pt-1 pb-[max(0.3rem,env(safe-area-inset-bottom))] flex items-center justify-center z-30"
      >
        <div className="studio-3d-dock-pill rounded-2xl p-1 flex items-center gap-1 max-w-md w-full justify-between">
          {(
            [
              {
                id: "studio",
                label: "Studio",
                icon: Sparkles,
                border: "border-[#FFC847]/70",
                iconColor: "text-[#FFC847]",
                activeClass:
                  "bg-gradient-to-br from-[#92400E] via-[#D97706] to-[#F59E0B] text-white border-[#FDE68A] shadow-[0_0_16px_rgba(255,200,71,0.45)]",
              },
              {
                id: "themes",
                label: "Themes",
                icon: Palette,
                border: "border-[#F472B6]/65",
                iconColor: "text-[#F472B6]",
                activeClass:
                  "bg-gradient-to-br from-[#831843] via-[#BE185D] to-[#EC4899] text-white border-[#FBCFE8] shadow-[0_0_16px_rgba(244,114,182,0.45)]",
              },
              {
                id: "quran",
                label: "Quran",
                icon: BookOpen,
                border: "border-[#34D399]/70",
                iconColor: "text-[#34D399]",
                activeClass:
                  "bg-gradient-to-br from-[#064E3B] via-[#059669] to-[#10B981] text-white border-[#A7F3D0] shadow-[0_0_16px_rgba(52,211,153,0.45)]",
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== "studio") stopPlayback();
                  setView(item.id);
                  if (item.id === "studio") setMobileStudioPage("preview");
                }}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1.5 rounded-xl text-[11px] font-bold border-2 studio-3d-nav-btn transition-all ${
                  active
                    ? `${item.activeClass} -translate-y-0.5`
                    : `${item.border} bg-[#0D151A]/80 text-[#E2E8F0] hover:brightness-110`
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-white" : item.iconColor}`} />
                <span className="leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}

          {(() => {
            const isMoreActive =
              hubOpen || view === "duas" || view === "shayari" || view === "projects";
            return (
              <button
                type="button"
                onClick={() => setHubOpen(true)}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1.5 rounded-xl text-[11px] font-bold border-2 studio-3d-nav-btn transition-all ${
                  isMoreActive
                    ? "bg-gradient-to-br from-[#0C4A6E] via-[#0284C7] to-[#0EA5E9] text-white border-[#BAE6FD] shadow-[0_0_16px_rgba(56,189,248,0.45)] -translate-y-0.5"
                    : "border-[#38BDF8]/65 bg-[#0D151A]/80 text-[#E2E8F0] hover:brightness-110"
                }`}
              >
                <LayoutGrid className={`w-4 h-4 ${isMoreActive ? "text-white" : "text-[#38BDF8]"}`} />
                <span className="leading-none whitespace-nowrap">More</span>
              </button>
            );
          })()}
        </div>
      </nav>

      {exportOpen && (
        <Suspense fallback={null}>
          <ExportModal
            open={exportOpen}
            onClose={() => setExportOpen(false)}
            project={activeProject}
            theme={activeTheme}
            onChangeAspectRatio={(ratio) => updateSettings({ aspectRatio: ratio })}
          />
        </Suspense>
      )}

      {backdropsModalOpen && (
        <Suspense fallback={null}>
          <LuxuryBackdropsModal
            open={backdropsModalOpen}
            onClose={() => setBackdropsModalOpen(false)}
            selectedBackdrop={activeProject.settings.backdropPhoto}
            onSelectBackdrop={(id) => updateSettings({ backdropPhoto: id })}
          />
        </Suspense>
      )}

      {installModalOpen && (
        <Suspense fallback={null}>
          <InstallAppModal
            open={installModalOpen}
            onClose={() => setInstallModalOpen(false)}
          />
        </Suspense>
      )}
      {/* Clean Slide-In Menu Sheet (keeps top header minimal & professional!) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-sm studio-3d-modal border-2 border-[#FFC847]/40 rounded-3xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#253530]">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/noorreel-icon.png"
                  alt="NoorReel"
                  className="w-9 h-9 rounded-xl object-cover"
                />
                <div>
                  <div className="text-base font-extrabold text-white">NoorReel Menu</div>
                  <div className="text-xs text-[#9BA49E]">
                    {userAccount ? userAccount.name : "All tools & settings"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-xl bg-[#142024] text-[#EAE8E1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                stopPlayback();
                setExportOpen(true);
              }}
              className="w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold studio-3d-btn-gold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export Video (Save to Gallery)
            </button>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  setThemeMode((m) => (m === "dark" ? "light" : "dark"));
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                {themeMode === "dark" ? (
                  <Sun className="w-4 h-4 text-[#FFC847]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#6366F1]" />
                )}
                {themeMode === "dark" ? "Switch to White / Light Mode" : "Switch to Dark Mode"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAccountModalTab("account");
                  setAccountModalOpen(true);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                <User className="w-4 h-4 text-[#34D399]" />
                {userAccount ? `Account: ${userAccount.name}` : "Sign Up / Creator Profile"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void handleQuickShare();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                {shareCopied ? (
                  <Check className="w-4 h-4 text-[#34D399]" />
                ) : (
                  <Share2 className="w-4 h-4 text-[#38BDF8]" />
                )}
                {shareCopied ? "Link Copied!" : "Share NoorReel App"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setInstallModalOpen(true);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                <Download className="w-4 h-4 text-[#C084FC]" />
                Install App (Android / Web)
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAccountModalTab("privacy");
                  setAccountModalOpen(true);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold studio-3d-chip text-[#EAE8E1]"
              >
                <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                Privacy Policy &amp; Permissions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified All Categories & Video Tools Hub Sheet */}
      {hubOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setHubOpen(false)}
        >
          <div
            className="w-full max-w-md studio-3d-modal border-2 border-[#38BDF8]/40 rounded-3xl p-5 space-y-5 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#243430]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0C4A6E]/60 border border-[#38BDF8]/60 flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4 text-[#7DD3FC]" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white leading-tight">
                    All Categories &amp; Tools
                  </h2>
                  <p className="text-xs text-[#9AB0A7]">
                    Sabhi extra sections aur editor tools ek jagah
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHubOpen(false)}
                aria-label="Close categories"
                className="p-2 rounded-xl bg-[#142024] text-[#EAE8E1] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Islamic Libraries & Saved Pages */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9EB2AA]">
                More Categories
              </p>
              <div className="grid grid-cols-1 gap-2">
                {(
                  [
                    {
                      id: "duas",
                      title: "Duas & Tasbeeh",
                      desc: "444 Duas · 163 Tasbeeh & Digital Counter",
                      icon: Hand,
                      accent: "text-[#2DD4BF] border-[#2DD4BF]/50 bg-[#0D2422]",
                    },
                    {
                      id: "shayari",
                      title: "Shayari Studio",
                      desc: "Urdu, Hindi & English Islamic poetry videos",
                      icon: Feather,
                      accent: "text-[#38BDF8] border-[#38BDF8]/50 bg-[#0D1E2B]",
                    },
                    {
                      id: "projects",
                      title: "My Projects",
                      desc: "Saved videos, history & drafts",
                      icon: FolderOpen,
                      accent: "text-[#C084FC] border-[#C084FC]/50 bg-[#1D122E]",
                    },
                  ] as const
                ).map((cat) => {
                  const Icon = cat.icon;
                  const active = view === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setView(cat.id);
                        setHubOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                        active
                          ? "border-[#FFC847] bg-[#1F1C10] ring-1 ring-[#FFC847]/40"
                          : "border-[#253530] bg-[#101816] hover:border-[#496359]"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${cat.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-[#F7F4EB] leading-snug">
                          {cat.title}
                        </div>
                        <div className="text-[11px] text-[#98ACA4] truncate">{cat.desc}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#6E847C] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Video Editor Tools */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9EB2AA]">
                Video Editor Tools
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "themes", label: "Themes", sub: "Size & Look", icon: Palette, color: "text-[#F472B6] border-[#F472B6]/45" },
                    { id: "quran", label: "Quran", sub: "Ayat & Qari", icon: BookOpen, color: "text-[#34D399] border-[#34D399]/45" },
                    { id: "voice", label: "Voice", sub: "Record Mic", icon: Mic, color: "text-[#FB7185] border-[#FB7185]/45" },
                    { id: "slides", label: "Slides", sub: "Edit Text", icon: Layers, color: "text-[#38BDF8] border-[#38BDF8]/45" },
                    { id: "style", label: "Style", sub: "Fonts & Glow", icon: SlidersHorizontal, color: "text-[#FFC847] border-[#FFC847]/45" },
                    { id: "audio", label: "Audio", sub: "Boost & Echo", icon: Volume2, color: "text-[#C084FC] border-[#C084FC]/45" },
                  ] as const
                ).map((tool) => {
                  const Icon = tool.icon;
                  const active = view === "studio" && studioTab === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setView("studio");
                        setStudioTab(tool.id);
                        setMobileStudioPage("tool");
                        setHubOpen(false);
                      }}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border text-center transition-all ${
                        active
                          ? "border-[#FFC847] bg-[#211E10] text-white ring-1 ring-[#FFC847]/40"
                          : `${tool.color} bg-[#0F1715] text-[#F1F5F9] hover:brightness-115`
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <div>
                        <div className="text-xs font-bold leading-tight">{tool.label}</div>
                        <div className="text-[10px] text-[#92A69E] leading-tight mt-0.5">
                          {tool.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instant visual toast confirming active theme applied */}
      {themeToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#0E241C] border-2 border-[#34D399] text-xs font-extrabold text-[#A7F3D0] shadow-[0_10px_28px_rgba(0,0,0,0.6)] whitespace-nowrap">
          {themeToast}
        </div>
      )}

      {accountModalOpen && (
        <Suspense fallback={null}>
          <AccountModal
            open={accountModalOpen}
            initialTab={accountModalTab}
            user={userAccount}
            onClose={() => setAccountModalOpen(false)}
            onSaveUser={(u) => setUserAccount(u)}
            onApplyCreatorHandle={(h) => updateSettings({ creatorHandle: h, showHandle: true })}
          />
        </Suspense>
      )}
    </div>
  );
}
