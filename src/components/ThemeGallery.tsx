import { useEffect, useMemo, useState } from "react";
import { Heart, Monitor, Plus, RefreshCw, Search, Smartphone, Square, X } from "lucide-react";
import { DUA_TASBEEH_CATEGORIES } from "../data/duaTasbeehThemes";
import { FLOWERS_LANDSCAPE_CATEGORIES } from "../data/naturalFlowersThemes";
import { ALL_NATURE_CATEGORIES } from "../data/qudratiNatureWonders";
import { RAMADAN_CATEGORIES } from "../data/ramadanThemes";
import {
  ISLAMIC_THEMES,
  THEME_COLLECTIONS,
  generateThemeBatch,
  generateUniqueTheme,
  registerCustomThemes,
} from "../data/themes";
import { AspectRatioKey, IslamicTheme, ThemeCollection } from "../types";
import { ThemeThumbnail } from "./ThemeThumbnail";

interface ThemeGalleryProps {
  selectedThemeId: string;
  aspectRatio: AspectRatioKey;
  onChangeAspectRatio: (ratio: AspectRatioKey) => void;
  initialCollection?: ThemeCollection | "All";
  customThemes: IslamicTheme[];
  onAddCustomThemes: (themes: IslamicTheme[]) => void;
  onSelectTheme: (theme: IslamicTheme) => void;
}

export function ThemeGallery({
  selectedThemeId,
  aspectRatio,
  onChangeAspectRatio,
  initialCollection = "Duas & Tasbeeh",
  customThemes,
  onAddCustomThemes,
  onSelectTheme,
}: ThemeGalleryProps) {
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState<ThemeCollection | "All" | "Favorites">(initialCollection);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("noorreel_favorite_themes_v1");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  });
  const [floralSub, setFloralSub] = useState<string>("All");
  const [duaSub, setDuaSub] = useState<string>("All");
  const [ramadanSub, setRamadanSub] = useState<string>("All");
  const [natureSub, setNatureSub] = useState<string>("All");
  const [surfaceTone, setSurfaceTone] = useState<"all" | "dark" | "light">("all");
  const [generatedBatch, setGeneratedBatch] = useState<IslamicTheme[]>([]);
  const [visibleLimit, setVisibleLimit] = useState(36);

  useEffect(() => {
    try {
      localStorage.setItem("noorreel_favorite_themes_v1", JSON.stringify(favoriteIds));
    } catch {
      // ignore quota
    }
  }, [favoriteIds]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const toggleFavorite = (themeId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(themeId) ? prev.filter((id) => id !== themeId) : [themeId, ...prev]
    );
  };

  const allThemes = useMemo(() => {
    return [...customThemes, ...generatedBatch, ...ISLAMIC_THEMES];
  }, [customThemes, generatedBatch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allThemes.filter((t) => {
      if (collection === "Favorites" && !favoriteSet.has(t.id)) return false;
      if (collection !== "All" && collection !== "Favorites" && t.collection !== collection) return false;
      if (collection === "Flowers & Landscapes" && floralSub !== "All" && t.floralCategory !== floralSub) {
        return false;
      }
      if (collection === "Duas & Tasbeeh" && duaSub !== "All" && t.duaCategory !== duaSub) {
        return false;
      }
      if (collection === "Ramadan Specials" && ramadanSub !== "All" && t.ramadanCategory !== ramadanSub) {
        return false;
      }
      if (collection === "Nature & Creation" && natureSub !== "All" && t.natureCategory !== natureSub) {
        return false;
      }
      if (surfaceTone === "dark" && t.isLight) return false;
      if (surfaceTone === "light" && !t.isLight) return false;
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          t.collection.toLowerCase().includes(q) ||
          (t.floralCategory?.toLowerCase().includes(q) ?? false) ||
          (t.duaCategory?.toLowerCase().includes(q) ?? false) ||
          (t.ramadanCategory?.toLowerCase().includes(q) ?? false) ||
          (t.natureCategory?.toLowerCase().includes(q) ?? false) ||
          t.arabicMotif.toLowerCase().includes(q) ||
          t.mood.toLowerCase().includes(q) ||
          t.pattern.toLowerCase().includes(q) ||
          String(t.index).includes(q)
        );
      }
      return true;
    });
  }, [allThemes, search, collection, favoriteSet, floralSub, duaSub, ramadanSub, natureSub, surfaceTone]);

  const visibleThemes = useMemo(() => filtered.slice(0, visibleLimit), [filtered, visibleLimit]);
  const hasMoreToShow = filtered.length > visibleLimit;

  const floralCount = useMemo(
    () => allThemes.filter((t) => t.collection === "Flowers & Landscapes").length,
    [allThemes]
  );

  const duaCount = useMemo(
    () => allThemes.filter((t) => t.collection === "Duas & Tasbeeh").length,
    [allThemes]
  );

  const ramadanCount = useMemo(
    () => allThemes.filter((t) => t.collection === "Ramadan Specials").length,
    [allThemes]
  );

  const natureCount = useMemo(
    () => allThemes.filter((t) => t.collection === "Nature & Creation").length,
    [allThemes]
  );

  const handleCollectionChange = (next: ThemeCollection | "All" | "Favorites") => {
    setCollection(next);
    setFloralSub("All");
    setDuaSub("All");
    setRamadanSub("All");
    setNatureSub("All");
    setVisibleLimit(36);
  };

  const handleGenerateOne = () => {
    const next = generateUniqueTheme(undefined, {
      displayIndex: allThemes.length + 1,
      collection: collection !== "All" && collection !== "Favorites" ? collection : undefined,
      tone: surfaceTone === "all" ? "any" : surfaceTone,
    });
    registerCustomThemes([next]);
    onAddCustomThemes([next]);
    onSelectTheme(next);
  };

  const handleLoadMoreUnlimited = (count = 35) => {
    const batch = generateThemeBatch(
      allThemes.length + 1,
      count,
      collection === "Favorites" ? "All" : collection,
      surfaceTone === "all" ? "any" : surfaceTone
    );
    registerCustomThemes(batch);
    setGeneratedBatch((prev) => [...batch, ...prev]);
    setVisibleLimit((prev) => prev + count);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 lg:px-10 py-6">
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#1E2623]">
            <div>
              <p className="text-xs text-[#C8A252] tracking-wide mb-2 tabular-nums">
                {floralCount} Flowers &amp; Landscapes · {duaCount} Dua &amp; Tasbeeh · {natureCount} Nature · {ramadanCount} Ramadan · {allThemes.length} total themes
              </p>
              <h1
                className="text-3xl lg:text-4xl font-semibold text-[#F4F1E8] tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Islamic, Dua, Nature & Ramadan Themes
              </h1>
            </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerateOne}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold studio-3d-btn-gold rounded-lg whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Create Unique Theme
            </button>

            <button
              type="button"
              onClick={() => handleLoadMoreUnlimited(35)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#18211E] border border-[#2C3833] text-[#EAE8E1] rounded-lg hover:border-[#C8A252] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#C8A252]" />
              Generate +35 More
            </button>

            <div className="relative">
              <Search className="w-4 h-4 text-[#7D8781] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleLimit(36);
                }}
                placeholder="Search Reef, Rainbow, Aurora, Tulip, Honey..."
                className="w-56 pl-9 pr-8 py-2 text-sm bg-[#121715] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#6E7872] focus:border-[#C8A252] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7D8781] hover:text-[#EAE8E1]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center p-1 bg-[#121715] border border-[#242E2A] rounded-lg">
              {(["all", "dark", "light"] as const).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => setSurfaceTone(tone)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    surfaceTone === tone
                      ? "bg-[#222C28] text-[#F4F1E8]"
                      : "text-[#8B958F] hover:text-[#EAE8E1]"
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Video Size Selector inside Themes (TikTok 9:16, Square 1:1, YouTube 16:9) */}
        <div className="mt-4 p-3 rounded-2xl border border-[#FFC847]/35 bg-[#101815] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#FFD97D]">Video Size Chunein (Theme Preview)</p>
            <p className="text-[11px] text-[#92A69E]">
              Yahan se seedha TikTok, Instagram Square ya YouTube size select karein
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:w-auto w-full shrink-0">
            {(
              [
                { key: "9:16", label: "TikTok", sub: "9:16", icon: Smartphone },
                { key: "1:1", label: "Square", sub: "1:1", icon: Square },
                { key: "16:9", label: "YouTube", sub: "16:9", icon: Monitor },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = aspectRatio === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChangeAspectRatio(opt.key)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    active
                      ? "studio-3d-btn-gold border-[#FFE396] shadow-[0_0_16px_rgba(255,200,71,0.35)]"
                      : "bg-[#16211D] border-[#2C3F37] text-[#C9D6D0] hover:border-[#FFC847]/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{opt.label}</span>
                  <span className="text-[10px] opacity-80">{opt.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-4 flex items-center justify-between text-xs text-[#8B958F]">
          <span className="tabular-nums">
            Showing {visibleThemes.length} of {filtered.length} unique animated designs ({aspectRatio})
          </span>
          <span className="hidden sm:inline">Click any theme to apply its backdrop, lighting & 3D effect</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-sm text-[#9BA49E]">No themes matched your search filter.</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCollection("All");
                  setRamadanSub("All");
                  setSurfaceTone("all");
                }}
                className="px-4 py-2 text-xs font-medium bg-[#1B2320] text-[#EAE8E1] rounded-lg hover:bg-[#25302C]"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => handleLoadMoreUnlimited(21)}
                className="px-4 py-2 text-xs font-semibold studio-3d-btn-gold rounded-lg"
              >
                Generate New Themes
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`grid gap-4 pb-8 ${
                aspectRatio === "16:9"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : aspectRatio === "1:1"
                  ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
                  : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7"
              }`}
            >
              {visibleThemes.map((theme) => (
                <ThemeThumbnail
                  key={theme.id}
                  theme={theme}
                  aspectRatio={aspectRatio}
                  active={theme.id === selectedThemeId}
                  isFavorite={favoriteSet.has(theme.id)}
                  onToggleFavorite={toggleFavorite}
                  onClick={onSelectTheme}
                />
              ))}
            </div>

            <div className="pb-14 flex flex-col items-center gap-3 border-t border-[#18201D] pt-8">
              {hasMoreToShow ? (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 84)}
                    className="flex items-center gap-2 px-6 py-2.5 text-xs font-semibold studio-3d-btn-gold rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    Show {Math.min(84, filtered.length - visibleThemes.length)} More Themes
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(filtered.length)}
                    className="px-5 py-2.5 text-xs font-medium bg-[#18221E] border border-[#34443D] text-[#F4F1E8] rounded-lg hover:border-[#C8A252] transition-colors"
                  >
                    Show All {filtered.length}
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-xs text-[#8B958F]">
                    Need more fresh designs? Generate unlimited unique Islamic themes instantly.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleLoadMoreUnlimited(35)}
                    className="flex items-center gap-2 px-6 py-2.5 text-xs font-semibold bg-[#18221E] border border-[#34443D] text-[#F4F1E8] rounded-lg hover:border-[#C8A252] transition-colors"
                  >
                    <Plus className="w-4 h-4 text-[#C8A252]" />
                    Generate 35 More Unique Themes
                  </button>
                </>
              )}
            </div>
          </>
        )}
        </div>
      </div>

      {/* Bottom 3D Category Dock */}
      <div className="shrink-0 studio-3d-dock px-4 lg:px-8 py-2.5 space-y-2 z-20">
        {collection === "Flowers & Landscapes" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setFloralSub("All");
                setVisibleLimit(60);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                floralSub === "All"
                  ? "studio-3d-nav-btn-active text-[#DFBF73]"
                  : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
              }`}
            >
              All Flowers &amp; Nature ({floralCount})
            </button>
            {FLOWERS_LANDSCAPE_CATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setFloralSub(sub);
                  setVisibleLimit(60);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                  floralSub === sub
                    ? "studio-3d-nav-btn-active text-[#DFBF73]"
                    : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {collection === "Duas & Tasbeeh" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setDuaSub("All");
                setVisibleLimit(60);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                duaSub === "All"
                  ? "studio-3d-nav-btn-active text-[#DFBF73]"
                  : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
              }`}
            >
              All Dua & Tasbeeh ({duaCount})
            </button>
            {DUA_TASBEEH_CATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setDuaSub(sub);
                  setVisibleLimit(60);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                  duaSub === sub
                    ? "studio-3d-nav-btn-active text-[#DFBF73]"
                    : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {collection === "Ramadan Specials" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setRamadanSub("All");
                setVisibleLimit(84);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                ramadanSub === "All"
                  ? "studio-3d-nav-btn-active text-[#DFBF73]"
                  : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
              }`}
            >
              All Ramadan ({ramadanCount})
            </button>
            {RAMADAN_CATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setRamadanSub(sub);
                  setVisibleLimit(84);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                  ramadanSub === sub
                    ? "studio-3d-nav-btn-active text-[#DFBF73]"
                    : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {collection === "Nature & Creation" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setNatureSub("All");
                setVisibleLimit(60);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                natureSub === "All"
                  ? "studio-3d-nav-btn-active text-[#DFBF73]"
                  : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
              }`}
            >
              All Nature ({natureCount})
            </button>
            {ALL_NATURE_CATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setNatureSub(sub);
                  setVisibleLimit(60);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                  natureSub === sub
                    ? "studio-3d-nav-btn-active text-[#DFBF73]"
                    : "studio-3d-chip text-[#9BA49E] hover:text-[#EAE8E1]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto py-0.5">
          <button
            type="button"
            onClick={() => handleCollectionChange("Favorites")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
              collection === "Favorites"
                ? "bg-[#E11D48] text-white border border-[#FDA4AF] font-semibold"
                : "studio-3d-chip text-[#FDA4AF] hover:text-white"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoriteIds.length > 0 ? "fill-current" : ""}`} />
            Favorites ({favoriteIds.length})
          </button>
          <button
            type="button"
            onClick={() => handleCollectionChange("All")}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
              collection === "All"
                ? "studio-3d-btn-gold font-semibold"
                : "studio-3d-chip text-[#A8B2AC] hover:text-[#F4F1E8]"
            }`}
          >
            All ({allThemes.length})
          </button>
          {THEME_COLLECTIONS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => handleCollectionChange(col)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                collection === col
                  ? "studio-3d-btn-gold font-semibold"
                  : "studio-3d-chip text-[#A8B2AC] hover:text-[#F4F1E8]"
              }`}
            >
              {col === "Flowers & Landscapes"
                ? `Flowers, Falls & Mountains (${floralCount})`
                : col === "Duas & Tasbeeh"
                ? `Duas & Tasbeeh (${duaCount})`
                : col === "Ramadan Specials"
                ? `Ramadan Specials (${ramadanCount})`
                : col === "Nature & Creation"
                ? `Nature & Creation (${natureCount})`
                : col}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
