import { memo, useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import {
  BASE_BACKDROP_IDS,
  LUXURY_BACKDROPS,
  LUXURY_BACKDROP_CATEGORIES,
  LuxuryBackdrop,
  LuxuryBackdropCategory,
} from "../data/luxuryBackdrops";
import { BACKDROP_PHOTOS } from "../data/themes";
import { BackdropPhotoId } from "../types";

interface LuxuryBackdropsModalProps {
  open: boolean;
  onClose: () => void;
  selectedBackdrop: BackdropPhotoId;
  onSelectBackdrop: (id: BackdropPhotoId) => void;
}

const BackdropCard = memo(function BackdropCard({
  item,
  active,
  onSelect,
}: {
  item: LuxuryBackdrop;
  active: boolean;
  onSelect: (id: BackdropPhotoId) => void;
}) {
  const base = BACKDROP_PHOTOS[item.basePhotoId];
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`group text-left rounded-lg overflow-hidden border studio-3d-card transition-all ${
        active
          ? "border-[#C8A252] ring-2 ring-[#C8A252]/70"
          : "border-[#222B27] hover:border-[#4F6158]"
      }`}
    >
      <div className="relative aspect-[9/14] w-full overflow-hidden bg-[#0E1311]">
        {base?.src && (
          <img
            src={base.src}
            alt={item.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            style={{ filter: item.filter }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(160deg, ${item.tintTop}, ${item.tintMid} 50%, ${item.tintBottom})`,
            mixBlendMode: item.tintBlend,
            opacity: item.tintOpacity,
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${item.glowX * 100}% ${item.glowY * 100}%, ${item.glowColor}55, transparent 68%)`,
          }}
        />
        {item.accentOverlay === "archFrame" && (
          <svg viewBox="0 0 100 155" className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
            <path d="M10 148 V48 Q10 14 50 10 Q90 14 90 48 V148" fill="none" stroke={item.accentColor} strokeWidth="1.2" />
          </svg>
        )}
        {item.accentOverlay === "cornerFiligree" && (
          <svg viewBox="0 0 100 155" className="absolute inset-0 w-full h-full pointer-events-none opacity-55">
            <path d="M8 22 V8 H22 M78 8 H92 V22 M8 133 V147 H22 M78 147 H92 V133" fill="none" stroke={item.accentColor} strokeWidth="1.3" />
          </svg>
        )}
        {item.accentOverlay === "starHalo" && (
          <svg viewBox="0 0 100 155" className="absolute inset-0 w-full h-full pointer-events-none opacity-35">
            <circle cx="50" cy="58" r="28" fill="none" stroke={item.accentColor} strokeWidth="0.9" />
            <circle cx="50" cy="58" r="36" fill="none" stroke={item.accentColor} strokeWidth="0.6" />
          </svg>
        )}
        {item.accentOverlay === "diagonalBeam" && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${item.accentColor}38 0%, transparent 52%)`,
            }}
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />
        <span className="absolute top-1.5 left-1.5 text-[10px] font-mono tabular-nums text-[#F5F2EA]/85 drop-shadow">
          {String(item.index).padStart(4, "0")}
        </span>
      </div>
      <div className="px-2 py-1.5 bg-[#121715]">
        <div className="text-[11px] font-medium text-[#EAE8E1] truncate">{item.name}</div>
        <div className="text-[10px] text-[#8B958F] truncate">{item.mood} · {item.category}</div>
      </div>
    </button>
  );
});

export function LuxuryBackdropsModal({
  open,
  onClose,
  selectedBackdrop,
  onSelectBackdrop,
}: LuxuryBackdropsModalProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<LuxuryBackdropCategory | "All" | "Core">("All");
  const [tone, setTone] = useState<"all" | "dark" | "light">("all");
  const [limit, setLimit] = useState(60);

  const filteredLuxury = useMemo(() => {
    if (category === "Core") return [];
    const q = search.trim().toLowerCase();
    return LUXURY_BACKDROPS.filter((b) => {
      if (category !== "All" && b.category !== category) return false;
      if (tone === "dark" && b.tone !== "dark") return false;
      if (tone === "light" && b.tone !== "light") return false;
      if (q) {
        return (
          b.name.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.mood.toLowerCase().includes(q) ||
          String(b.index).includes(q)
        );
      }
      return true;
    });
  }, [category, tone, search]);

  const filteredCore = useMemo(() => {
    if (category !== "Core") return [];
    const q = search.trim().toLowerCase();
    return BASE_BACKDROP_IDS.filter((id) => {
      const item = BACKDROP_PHOTOS[id];
      if (!item) return false;
      if (tone === "dark" && item.tone === "light") return false;
      if (tone === "light" && item.tone !== "light") return false;
      if (q) {
        return (
          item.label.toLowerCase().includes(q) ||
          item.hint.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, tone, search]);

  if (!open) return null;

  const visibleLuxury = filteredLuxury.slice(0, limit);
  const hasMore = category !== "Core" && filteredLuxury.length > limit;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="luxury-backdrops-title"
    >
      <div className="w-full max-w-[1380px] h-[90vh] studio-3d-modal border border-[#2F3E37] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-[#1E2623] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-[#C8A252] tabular-nums">
              {LUXURY_BACKDROPS.length.toLocaleString()} Unique Luxury Backdrops · 32 Studio Base Scenes
            </p>
            <h2
              id="luxury-backdrops-title"
              className="text-2xl font-semibold text-[#F4F1E8] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Luxury Islamic Backdrop Library
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7D8781] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setLimit(60);
                }}
                placeholder="Search Emerald, Fanous, Dome, 0142..."
                className="w-56 pl-8 pr-7 py-1.5 text-xs bg-[#0B0F0E] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#6E7872] focus:border-[#C8A252] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7D8781] hover:text-[#EAE8E1]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center p-0.5 bg-[#0B0F0E] border border-[#242E2A] rounded-lg">
              {(["all", "dark", "light"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTone(t);
                    setLimit(60);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md capitalize transition-colors ${
                    tone === t ? "bg-[#222C28] text-[#F4F1E8]" : "text-[#8B958F] hover:text-[#EAE8E1]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close backdrop browser"
              className="p-2 text-[#8B958F] hover:text-[#EAE8E1] rounded-lg hover:bg-[#1A221F]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Grid */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4">
          <div className="mb-3 flex items-center justify-between text-xs text-[#8B958F]">
            <span className="tabular-nums">
              {category === "Core"
                ? `Showing ${filteredCore.length} original studio scenes`
                : `Showing ${visibleLuxury.length} of ${filteredLuxury.length} unique luxury backdrops`}
            </span>
            <span>Click any backdrop to apply live to your video</span>
          </div>

          {category === "Core" ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 pb-8">
              {filteredCore.map((id) => {
                const item = BACKDROP_PHOTOS[id];
                const active = selectedBackdrop === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSelectBackdrop(id);
                      onClose();
                    }}
                    className={`group text-left rounded-lg overflow-hidden border studio-3d-card ${
                      active ? "border-[#C8A252] ring-2 ring-[#C8A252]/70" : "border-[#222B27]"
                    }`}
                  >
                    <div className="relative aspect-[9/14] w-full bg-[#121715]">
                      {item.src && (
                        <img
                          src={item.src}
                          alt={item.label}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 to-transparent" />
                    </div>
                    <div className="px-2 py-1.5 bg-[#121715]">
                      <div className="text-[11px] font-medium text-[#EAE8E1] truncate">{item.label}</div>
                      <div className="text-[10px] text-[#8B958F] truncate">{item.hint}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 pb-6">
                {visibleLuxury.map((item) => (
                  <BackdropCard
                    key={item.id}
                    item={item}
                    active={selectedBackdrop === item.id}
                    onSelect={(id) => {
                      onSelectBackdrop(id);
                      onClose();
                    }}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="pb-8 pt-4 border-t border-[#18201D] flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setLimit((prev) => prev + 80)}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold studio-3d-btn-gold rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    Show {Math.min(80, filteredLuxury.length - visibleLuxury.length)} More
                  </button>
                  <button
                    type="button"
                    onClick={() => setLimit(filteredLuxury.length)}
                    className="px-5 py-2.5 text-xs font-medium bg-[#18221E] border border-[#34443D] text-[#F4F1E8] rounded-lg hover:border-[#C8A252] transition-colors"
                  >
                    Show All {filteredLuxury.length}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom 3D Category Dock */}
        <div className="shrink-0 flex items-center gap-2 overflow-x-auto px-5 sm:px-6 py-3 studio-3d-dock">
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setLimit(60);
            }}
            className={`px-3.5 py-1.5 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
              category === "All"
                ? "studio-3d-btn-gold font-semibold"
                : "studio-3d-chip text-[#A8B2AC] hover:text-[#EAE8E1]"
            }`}
          >
            All 1,000 Luxury
          </button>
          <button
            type="button"
            onClick={() => {
              setCategory("Core");
              setLimit(60);
            }}
            className={`px-3.5 py-1.5 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
              category === "Core"
                ? "studio-3d-btn-gold font-semibold"
                : "studio-3d-chip text-[#A8B2AC] hover:text-[#EAE8E1]"
            }`}
          >
            Original 32 Scenes
          </button>
          {LUXURY_BACKDROP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setLimit(60);
              }}
              className={`px-3.5 py-1.5 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 transition-all ${
                category === cat
                  ? "studio-3d-btn-gold font-semibold"
                  : "studio-3d-chip text-[#A8B2AC] hover:text-[#EAE8E1]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
