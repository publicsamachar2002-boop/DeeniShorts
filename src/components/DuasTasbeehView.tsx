import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Hand,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import {
  DUA_CATEGORIES,
  DUA_SOURCES,
  ISLAMIC_DUAS,
  type DuaCategory,
  type DuaEntry,
  type DuaSource,
} from "../data/islamicDuas";
import {
  TASBEEH_CATEGORIES,
  TASBEEH_LIBRARY,
  type TasbeehCategory,
  type TasbeehEntry,
} from "../data/tasbeehLibrary";

interface DuasTasbeehViewProps {
  onCreateDuaVideo: (payload: {
    title: string;
    arabic: string;
    english: string;
    urdu: string;
    hindi: string;
    reference: string;
    suggestedThemeId: string;
  }) => void;
  onBrowseDuaThemes: () => void;
}

const STORAGE_KEY_COUNTS = "noorreel_tasbeeh_counts_v1";

function loadSavedCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COUNTS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function DuasTasbeehView({
  onCreateDuaVideo,
  onBrowseDuaThemes,
}: DuasTasbeehViewProps) {
  const [section, setSection] = useState<"duas" | "tasbeeh">("duas");

  // Duas filters
  const [duaSearch, setDuaSearch] = useState("");
  const [duaSource, setDuaSource] = useState<DuaSource | "All">("All");
  const [duaCategory, setDuaCategory] = useState<DuaCategory | "All">("All");
  const [duaLimit, setDuaLimit] = useState(24);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Tasbeeh filters & Digital Counter
  const [tasbeehSearch, setTasbeehSearch] = useState("");
  const [tasbeehCategory, setTasbeehCategory] = useState<TasbeehCategory | "All">("All");
  const [tasbeehLimit, setTasbeehLimit] = useState(30);
  const [counts, setCounts] = useState<Record<string, number>>(() => loadSavedCounts());
  const [activeCounter, setActiveCounter] = useState<TasbeehEntry | null>(null);
  const [counterTarget, setCounterTarget] = useState<number>(33);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COUNTS, JSON.stringify(counts));
    } catch {
      // ignore quota errors
    }
  }, [counts]);

  const filteredDuas = useMemo(() => {
    const q = duaSearch.trim().toLowerCase();
    return ISLAMIC_DUAS.filter((d) => {
      if (duaSource !== "All" && d.source !== duaSource) return false;
      if (duaCategory !== "All" && d.category !== duaCategory) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.arabic.includes(q) ||
        d.urdu.includes(q) ||
        d.hindi.includes(q) ||
        d.english.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [duaSearch, duaSource, duaCategory]);

  const filteredTasbeeh = useMemo(() => {
    const q = tasbeehSearch.trim().toLowerCase();
    return TASBEEH_LIBRARY.filter((t) => {
      if (tasbeehCategory !== "All" && t.category !== tasbeehCategory) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.transliteration.toLowerCase().includes(q) ||
        t.arabic.includes(q) ||
        t.urdu.includes(q) ||
        t.hindi.includes(q) ||
        t.english.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [tasbeehSearch, tasbeehCategory]);

  const visibleDuas = filteredDuas.slice(0, duaLimit);
  const visibleTasbeeh = filteredTasbeeh.slice(0, tasbeehLimit);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors on restricted contexts
    }
  };

  const openCounter = (entry: TasbeehEntry) => {
    setActiveCounter(entry);
    setCounterTarget(entry.recommendedCount > 0 ? entry.recommendedCount : 33);
  };

  const incrementCounter = () => {
    if (!activeCounter) return;
    setCounts((prev) => {
      const next = (prev[activeCounter.id] || 0) + 1;
      try {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(next === counterTarget ? [35, 45, 35] : 16);
        }
      } catch {
        // ignore vibration unsupported
      }
      return { ...prev, [activeCounter.id]: next };
    });
  };

  const decrementCounter = () => {
    if (!activeCounter) return;
    setCounts((prev) => ({
      ...prev,
      [activeCounter.id]: Math.max(0, (prev[activeCounter.id] || 0) - 1),
    }));
  };

  const resetCounter = () => {
    if (!activeCounter) return;
    setCounts((prev) => ({ ...prev, [activeCounter.id]: 0 }));
  };

  const sendDuaToVideo = (d: DuaEntry) => {
    onCreateDuaVideo({
      title: d.title,
      arabic: d.arabic,
      english: d.english,
      urdu: d.urdu,
      hindi: d.hindi,
      reference: d.reference,
      suggestedThemeId: d.suggestedThemeId,
    });
  };

  const sendTasbeehToVideo = (t: TasbeehEntry) => {
    onCreateDuaVideo({
      title: t.title,
      arabic: t.arabic,
      english: `${t.transliteration} — ${t.english}`,
      urdu: t.urdu,
      hindi: t.hindi,
      reference: `${t.reference} · ${t.recommendedCount}×`,
      suggestedThemeId: t.suggestedThemeId,
    });
  };

  const activeCountValue = activeCounter ? counts[activeCounter.id] || 0 : 0;
  const progressPct =
    counterTarget > 0 ? Math.min(100, Math.round((activeCountValue / counterTarget) * 100)) : 0;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Sticky Top Header */}
      <div className="shrink-0 px-4 lg:px-8 pt-4 pb-3 border-b border-[#1E2B26] bg-[#0B1210]/95 space-y-3 z-10">
        <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F7F3E8] tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFC847]" />
              Islami Duas & Tasbeeh Library
            </h1>
            <p className="text-xs text-[#9AB0A7] mt-0.5">
              {ISLAMIC_DUAS.length} Duas (Quran, Sahih Bukhari, Sahih Muslim, Masnoon) · {TASBEEH_LIBRARY.length} Tasbeeh & Asma-ul-Husna · 1,600 Themes
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBrowseDuaThemes}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#FFC847]/50 bg-[#1B1910] text-[#FFD97D] hover:bg-[#2A2515] transition-colors whitespace-nowrap"
            >
              1,600 Dua Themes
            </button>
          </div>
        </div>

        {/* Big Clean Section Toggle */}
        <div className="max-w-[1380px] mx-auto grid grid-cols-2 gap-2 max-w-md">
          <button
            type="button"
            onClick={() => setSection("duas")}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border transition-all ${
              section === "duas"
                ? "studio-3d-btn-gold border-[#FFE194]"
                : "bg-[#111916] border-[#263630] text-[#B8C7C0] hover:border-[#4B6359]"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Duas ({ISLAMIC_DUAS.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("tasbeeh")}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border transition-all ${
              section === "tasbeeh"
                ? "bg-gradient-to-br from-[#0F766E] to-[#14B8A6] text-white border-[#99F6E4] shadow-[0_0_16px_rgba(20,184,166,0.35)]"
                : "bg-[#111916] border-[#263630] text-[#B8C7C0] hover:border-[#4B6359]"
            }`}
          >
            <Hand className="w-4 h-4" />
            Tasbeeh ({TASBEEH_LIBRARY.length})
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-5 pb-24">
        <div className="max-w-[1380px] mx-auto space-y-4">
          {section === "duas" ? (
            <>
              {/* Search + Source Filter */}
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#7D9189] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={duaSearch}
                    onChange={(e) => {
                      setDuaSearch(e.target.value);
                      setDuaLimit(24);
                    }}
                    placeholder="Dua search karein (Arabic, Urdu, Hindi, English, Shifa, Rizq, Bukhari...)"
                    className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#111815] border border-[#263630] rounded-xl text-[#F2EFE8] placeholder:text-[#6E827A] focus:border-[#FFC847] focus:outline-none"
                  />
                  {duaSearch && (
                    <button
                      type="button"
                      onClick={() => setDuaSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D9189] hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDuaSource("All");
                      setDuaLimit(24);
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border whitespace-nowrap transition-colors ${
                      duaSource === "All"
                        ? "bg-[#FFC847]/20 border-[#FFC847] text-[#FFD97D]"
                        : "bg-[#111815] border-[#263630] text-[#B8C7C0] hover:border-[#496359]"
                    }`}
                  >
                    All Sources
                  </button>
                  {DUA_SOURCES.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => {
                        setDuaSource(src);
                        setDuaLimit(24);
                      }}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl border whitespace-nowrap transition-colors ${
                        duaSource === src
                          ? "bg-[#FFC847]/20 border-[#FFC847] text-[#FFD97D]"
                          : "bg-[#111815] border-[#263630] text-[#B8C7C0] hover:border-[#496359]"
                      }`}
                    >
                      {src}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setDuaCategory("All");
                    setDuaLimit(24);
                  }}
                  className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                    duaCategory === "All"
                      ? "bg-[#0F766E]/30 border-[#2DD4BF] text-[#99F6E4]"
                      : "bg-[#0E1513] border-[#22302B] text-[#9BB0A7] hover:text-white"
                  }`}
                >
                  All Categories ({filteredDuas.length})
                </button>
                {DUA_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setDuaCategory(cat);
                      setDuaLimit(24);
                    }}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                      duaCategory === cat
                        ? "bg-[#0F766E]/30 border-[#2DD4BF] text-[#99F6E4]"
                        : "bg-[#0E1513] border-[#22302B] text-[#9BB0A7] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Cards Grid */}
              {visibleDuas.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="text-sm text-[#9AB0A7]">Koi dua is filter se match nahi hui.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDuaSearch("");
                      setDuaSource("All");
                      setDuaCategory("All");
                    }}
                    className="px-4 py-2 text-xs font-semibold studio-3d-btn-gold rounded-xl"
                  >
                    Filters Reset Karein
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {visibleDuas.map((dua) => (
                      <article
                        key={dua.id}
                        className="rounded-2xl border border-[#24362F] bg-[#101815] p-4 flex flex-col gap-3 shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:border-[#FFC847]/60 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md border mb-1.5 ${
                                dua.source === "Quran Majeed"
                                  ? "bg-[#064E3B]/60 border-[#34D399]/60 text-[#A7F3D0]"
                                  : dua.source === "Sahih Bukhari"
                                  ? "bg-[#451A03]/60 border-[#FBBF24]/60 text-[#FDE68A]"
                                  : dua.source === "Sahih Muslim"
                                  ? "bg-[#0C4A6E]/60 border-[#38BDF8]/60 text-[#BAE6FD]"
                                  : "bg-[#2E1065]/60 border-[#C084FC]/60 text-[#E9D5FF]"
                              }`}
                            >
                              {dua.source}
                            </span>
                            <h3 className="text-sm font-bold text-[#F7F3E8] leading-snug">
                              {dua.title}
                            </h3>
                            <p className="text-[11px] text-[#8DA49B] mt-0.5">{dua.reference}</p>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          className="text-2xl sm:text-[27px] font-bold leading-[2] text-right text-[#FFF9E8] py-2.5 px-3 rounded-xl bg-[#0A100E] border border-[#1E2E28]"
                          style={{ fontFamily: "var(--font-arabic)" }}
                        >
                          {dua.arabic}
                        </p>

                        <div className="space-y-2.5 text-xs leading-relaxed">
                          <p
                            dir="rtl"
                            className="text-right text-[16px] font-bold text-[#F5ECD2] leading-[1.9]"
                            style={{ fontFamily: "'Noto Nastaliq Urdu', 'Gulzar', serif" }}
                          >
                            {dua.urdu}
                          </p>
                          <p
                            className="text-[#E3F5EE] text-[13.5px] font-bold leading-snug"
                            style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}
                          >
                            {dua.hindi}
                          </p>
                          <p className="text-[#D4E2DC] text-[12.5px] font-semibold leading-snug">{dua.english}</p>
                        </div>

                        <div className="mt-auto pt-2 flex items-center gap-2 border-t border-[#1D2B26]">
                          <button
                            type="button"
                            onClick={() => sendDuaToVideo(dua)}
                            className="flex-1 py-2 px-3 text-xs font-bold studio-3d-btn-gold rounded-xl flex items-center justify-center gap-1.5"
                          >
                            <Video className="w-3.5 h-3.5" />
                            Video Banayein
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                dua.id,
                                `${dua.title}\n${dua.arabic}\n${dua.urdu}\n${dua.hindi}\n${dua.english}\n— ${dua.reference}`
                              )
                            }
                            aria-label="Copy dua"
                            className="py-2 px-3 text-xs font-semibold rounded-xl border border-[#2B3E36] bg-[#15201C] text-[#D7E3DE] hover:border-[#FFC847] flex items-center gap-1"
                          >
                            {copiedId === dua.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#34D399]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {filteredDuas.length > duaLimit && (
                    <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setDuaLimit((n) => n + 36)}
                        className="px-6 py-2.5 text-xs font-bold studio-3d-btn-gold rounded-xl flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Aur {Math.min(36, filteredDuas.length - duaLimit)} Duas Dekhein
                      </button>
                      <button
                        type="button"
                        onClick={() => setDuaLimit(filteredDuas.length)}
                        className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-[#344A41] bg-[#141E1A] text-[#EAE8E1] hover:border-[#FFC847]"
                      >
                        Sabhi {filteredDuas.length} Dikhao
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              {/* Tasbeeh Search & Category */}
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#7D9189] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={tasbeehSearch}
                    onChange={(e) => {
                      setTasbeehSearch(e.target.value);
                      setTasbeehLimit(30);
                    }}
                    placeholder="Tasbeeh, Durood, Kalima ya Asma-ul-Husna search karein (SubhanAllah, Ya Rahman...)"
                    className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#111815] border border-[#263630] rounded-xl text-[#F2EFE8] placeholder:text-[#6E827A] focus:border-[#2DD4BF] focus:outline-none"
                  />
                  {tasbeehSearch && (
                    <button
                      type="button"
                      onClick={() => setTasbeehSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D9189] hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTasbeehCategory("All");
                      setTasbeehLimit(30);
                    }}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                      tasbeehCategory === "All"
                        ? "bg-[#0F766E]/35 border-[#2DD4BF] text-[#99F6E4]"
                        : "bg-[#0E1513] border-[#22302B] text-[#9BB0A7] hover:text-white"
                    }`}
                  >
                    All ({filteredTasbeeh.length})
                  </button>
                  {TASBEEH_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setTasbeehCategory(cat);
                        setTasbeehLimit(30);
                      }}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                        tasbeehCategory === cat
                          ? "bg-[#0F766E]/35 border-[#2DD4BF] text-[#99F6E4]"
                          : "bg-[#0E1513] border-[#22302B] text-[#9BB0A7] hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleTasbeeh.map((item) => {
                  const done = counts[item.id] || 0;
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[#213B37] bg-[#0F1917] p-4 flex flex-col gap-3 shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:border-[#2DD4BF]/70 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded-md bg-[#0D9488]/20 border border-[#2DD4BF]/50 text-[#99F6E4] mb-1">
                            {item.category}
                          </span>
                          <h3 className="text-sm font-bold text-[#F5F7F6] leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-[11px] text-[#83A19B]">{item.reference}</p>
                        </div>
                        <span className="shrink-0 px-2.5 py-1 text-[11px] font-extrabold rounded-lg bg-[#1A2926] border border-[#2F524C] text-[#FFD97D] tabular-nums">
                          {item.recommendedCount}×
                        </span>
                      </div>

                      <p
                        dir="rtl"
                        className="text-[26px] sm:text-[28px] font-bold leading-[1.9] text-center text-[#FFF9EA] py-3 px-3 rounded-xl bg-[#09100F] border border-[#1B302C]"
                        style={{ fontFamily: "var(--font-arabic)" }}
                      >
                        {item.arabic}
                      </p>

                      <div className="space-y-2 text-center">
                        <p className="text-[13px] font-bold text-[#7CEEE0]">
                          {item.transliteration}
                        </p>
                        <p
                          dir="rtl"
                          className="text-[16px] font-bold text-[#F5ECD2] leading-[1.85]"
                          style={{ fontFamily: "'Noto Nastaliq Urdu', 'Gulzar', serif" }}
                        >
                          {item.urdu}
                        </p>
                        <p
                          className="text-[13.5px] font-bold text-[#E1F4EE]"
                          style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}
                        >
                          {item.hindi}
                        </p>
                        <p className="text-[12.5px] font-semibold text-[#C9DDD8]">{item.english}</p>
                      </div>

                      {done > 0 && (
                        <div className="text-[11px] text-[#5EEAD4] font-semibold text-center tabular-nums">
                          Aapki Ginti: {done} / {item.recommendedCount}
                        </div>
                      )}

                      <div className="mt-auto pt-2 flex items-center gap-2 border-t border-[#1A2E2B]">
                        <button
                          type="button"
                          onClick={() => openCounter(item)}
                          className="flex-1 py-2 px-3 text-xs font-bold rounded-xl bg-gradient-to-br from-[#0F766E] to-[#14B8A6] text-white border border-[#99F6E4]/60 flex items-center justify-center gap-1.5 hover:brightness-110 transition-all"
                        >
                          <Hand className="w-3.5 h-3.5" />
                          Ginti Karein
                        </button>
                        <button
                          type="button"
                          onClick={() => sendTasbeehToVideo(item)}
                          className="flex-1 py-2 px-3 text-xs font-bold studio-3d-btn-gold rounded-xl flex items-center justify-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Video Banayein
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredTasbeeh.length > tasbeehLimit && (
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTasbeehLimit((n) => n + 40)}
                    className="px-6 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-br from-[#0F766E] to-[#14B8A6] text-white border border-[#99F6E4]/60 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Aur {Math.min(40, filteredTasbeeh.length - tasbeehLimit)} Tasbeeh Dekhein
                  </button>
                  <button
                    type="button"
                    onClick={() => setTasbeehLimit(filteredTasbeeh.length)}
                    className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-[#2F524C] bg-[#11211E] text-[#E6F2EF]"
                  >
                    Sabhi {filteredTasbeeh.length} Dikhao
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tactile Digital Tasbeeh Counter Modal */}
      {activeCounter && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2DD4BF]/50 bg-[#0B1413] p-6 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#5EEAD4] uppercase tracking-wider">
                  Digital Tasbeeh Counter
                </p>
                <h2 className="text-base font-bold text-white truncate mt-0.5">
                  {activeCounter.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCounter(null)}
                aria-label="Close counter"
                className="p-2 rounded-xl bg-[#152422] border border-[#2A4742] text-[#B8D0CC] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center space-y-2 py-3 px-3 rounded-2xl bg-[#070D0C] border border-[#1B302C]">
              <p
                dir="rtl"
                className="text-[28px] font-bold leading-[1.85] text-[#FFF9E6]"
                style={{ fontFamily: "var(--font-arabic)" }}
              >
                {activeCounter.arabic}
              </p>
              <p className="text-[13px] font-bold text-[#7CEEE0]">
                {activeCounter.transliteration}
              </p>
              <p
                dir="rtl"
                className="text-[15px] font-bold text-[#EFE6CE]"
                style={{ fontFamily: "'Noto Nastaliq Urdu', 'Gulzar', serif" }}
              >
                {activeCounter.urdu}
              </p>
            </div>

            {/* Target selector */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-[#8FA8A3] mr-1">Target:</span>
              {[33, 99, 100, 1000].map((tgt) => (
                <button
                  key={tgt}
                  type="button"
                  onClick={() => setCounterTarget(tgt)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border tabular-nums ${
                    counterTarget === tgt
                      ? "bg-[#FFC847]/20 border-[#FFC847] text-[#FFD97D]"
                      : "bg-[#12201E] border-[#26403C] text-[#B2C9C5]"
                  }`}
                >
                  {tgt}
                </button>
              ))}
            </div>

            {/* Big Tap Circle */}
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={incrementCounter}
                className="relative w-48 h-48 rounded-full flex flex-col items-center justify-center select-none active:scale-95 transition-transform bg-gradient-to-br from-[#0F766E]/40 via-[#0C2623] to-[#081513] border-4 border-[#2DD4BF] shadow-[0_0_40px_rgba(45,212,191,0.3)]"
              >
                <span className="text-5xl font-extrabold text-white tabular-nums leading-none">
                  {activeCountValue}
                </span>
                <span className="text-xs font-semibold text-[#7CEEE0] mt-2 tabular-nums">
                  / {counterTarget} ({progressPct}%)
                </span>
                <span className="text-[10px] font-semibold text-[#B4CCC8] mt-1">
                  Tap karein ginti ke liye
                </span>
              </button>

              {activeCountValue >= counterTarget && (
                <p className="text-xs font-bold text-[#FDE68A] bg-[#451A03]/60 border border-[#FBBF24]/50 px-3 py-1 rounded-lg">
                  MashaAllah! Target Mukammal ({activeCountValue})
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={decrementCounter}
                className="py-2.5 text-xs font-semibold rounded-xl border border-[#2B4742] bg-[#142320] text-[#D7E6E3] flex items-center justify-center gap-1"
              >
                <Minus className="w-3.5 h-3.5" />
                -1
              </button>
              <button
                type="button"
                onClick={resetCounter}
                className="py-2.5 text-xs font-semibold rounded-xl border border-[#5B2727] bg-[#241111] text-[#FCA5A5] flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = activeCounter;
                  setActiveCounter(null);
                  sendTasbeehToVideo(target);
                }}
                className="py-2.5 text-xs font-bold studio-3d-btn-gold rounded-xl flex items-center justify-center gap-1"
              >
                <Video className="w-3.5 h-3.5" />
                Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
