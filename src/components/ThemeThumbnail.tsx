import { memo } from "react";
import { Heart } from "lucide-react";
import { resolveBackdrop } from "../data/luxuryBackdrops";
import { AspectRatioKey, IslamicTheme } from "../types";

interface ThemeThumbnailProps {
  theme: IslamicTheme;
  active?: boolean;
  compact?: boolean;
  aspectRatio?: AspectRatioKey;
  isFavorite?: boolean;
  onToggleFavorite?: (themeId: string) => void;
  onClick: (theme: IslamicTheme) => void;
}

function renderMiniPattern(theme: IslamicTheme) {
  const c = theme.accentColor;
  switch (theme.pattern) {
    case "arch":
    case "dome":
      return (
        <path
          d="M28 118 V56 Q28 24 50 16 Q72 24 72 56 V118"
          fill="none"
          stroke={c}
          strokeWidth="1.2"
          opacity={0.45}
        />
      );
    case "crescent":
      return (
        <g opacity={0.55}>
          <circle cx="70" cy="30" r="11" fill={c} />
          <circle cx="65" cy="27" r="9.5" fill={theme.bgStops[0]} />
          <circle cx="30" cy="40" r="1.2" fill={c} />
          <circle cx="42" cy="22" r="1" fill={c} />
          <circle cx="80" cy="52" r="1.1" fill={c} />
        </g>
      );
    case "lanterns":
      return (
        <g stroke={c} strokeWidth="0.9" fill="none" opacity={0.55}>
          <line x1="28" y1="0" x2="28" y2="24" />
          <polygon points="28,24 34,30 32,42 28,46 24,42 22,30" fill={c} fillOpacity="0.18" />
          <line x1="72" y1="0" x2="72" y2="18" />
          <polygon points="72,18 78,24 76,36 72,40 68,36 66,24" fill={c} fillOpacity="0.18" />
        </g>
      );
    case "star8":
    case "star12":
    case "zellige":
      return (
        <g stroke={c} strokeWidth="0.9" fill="none" opacity={0.35} transform="translate(50 64)">
          <rect x="-18" y="-18" width="36" height="36" />
          <rect x="-18" y="-18" width="36" height="36" transform="rotate(45)" />
          <circle r="10" />
          <circle r="28" opacity="0.5" />
        </g>
      );
    case "rosette":
      return (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity={0.38} transform="translate(50 64)">
          {[0, 45, 90, 135].map((deg) => (
            <ellipse key={deg} rx="9" ry="26" transform={`rotate(${deg})`} />
          ))}
        </g>
      );
    case "kuficGrid":
      return (
        <g stroke={c} strokeWidth="0.6" opacity={0.28}>
          {[20, 40, 60, 80].map((v) => (
            <line key={`v-${v}`} x1={v} y1="0" x2={v} y2="132" />
          ))}
          {[26, 52, 78, 104].map((h) => (
            <line key={`h-${h}`} x1="0" y1={h} x2="100" y2={h} />
          ))}
        </g>
      );
    case "mashrabiya":
      return (
        <g stroke={c} strokeWidth="0.7" fill="none" opacity={0.3}>
          <polygon points="50,18 82,64 50,110 18,64" />
          <polygon points="50,34 68,64 50,94 32,64" />
        </g>
      );
    case "arabesqueWave":
      return (
        <g stroke={c} strokeWidth="0.9" fill="none" opacity={0.36}>
          <path d="M0 38 Q25 28 50 38 T100 38" />
          <path d="M0 66 Q25 56 50 66 T100 66" />
          <path d="M0 94 Q25 84 50 94 T100 94" />
        </g>
      );
    case "muqarnas":
      return (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity={0.4}>
          {[0, 14, 28].map((y, row) => (
            <g key={row}>
              {[15, 35, 55, 75].map((x) => (
                <path key={x} d={`M${x - 10 + (row % 2) * 8} ${y + 14} Q${x + (row % 2) * 8} ${y} ${x + 10 + (row % 2) * 8} ${y + 14}`} />
              ))}
            </g>
          ))}
        </g>
      );
    case "octagonStar":
      return (
        <g stroke={c} strokeWidth="0.9" fill="none" opacity={0.38} transform="translate(50 64)">
          <rect x="-24" y="-24" width="48" height="48" />
          <rect x="-24" y="-24" width="48" height="48" transform="rotate(45)" />
          <rect x="-15" y="-15" width="30" height="30" transform="rotate(22.5)" />
          <circle r="8" />
        </g>
      );
    case "islamicArchDouble":
      return (
        <g stroke={c} strokeWidth="0.9" fill="none" opacity={0.42}>
          <path d="M16 122 V52 Q16 20 50 10 Q84 20 84 52 V122" />
          <path d="M12 122 V68 Q12 46 32 38 Q50 46 50 68 V122" opacity="0.6" />
          <path d="M50 122 V68 Q50 46 68 38 Q88 46 88 68 V122" opacity="0.6" />
        </g>
      );
    case "mihrabGlow":
      return (
        <g opacity={0.5}>
          <path d="M22 120 V56 Q22 24 50 14 Q78 24 78 56 V120 Z" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="1" />
          <line x1="50" y1="14" x2="50" y2="30" stroke={c} strokeWidth="0.8" />
          <circle cx="50" cy="34" r="3" fill="none" stroke={c} strokeWidth="0.8" />
        </g>
      );
    case "floralArabesque":
      return (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity={0.38} transform="translate(50 64)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path key={deg} d="M0 0 C8 -10 10 -24 0 -34 C-10 -24 -8 -10 0 0" transform={`rotate(${deg})`} />
          ))}
        </g>
      );
    case "crescentHalo":
      return (
        <g opacity={0.55}>
          <circle cx="50" cy="36" r="22" fill="none" stroke={c} strokeWidth="0.7" opacity="0.55" />
          <circle cx="50" cy="36" r="10" fill={c} />
          <circle cx="45.5" cy="33.5" r="8.5" fill={theme.bgStops[0]} />
        </g>
      );
    case "geometricMosaic":
      return (
        <g stroke={c} strokeWidth="0.7" fill="none" opacity={0.35}>
          <polygon points="50,24 72,37 72,63 50,76 28,63 28,37" />
          <polygon points="50,36 62,43 62,57 50,64 38,57 38,43" />
          <polygon points="50,76 72,89 72,115 50,128 28,115 28,89" />
        </g>
      );
    case "sacredMandala":
      return (
        <g stroke={c} strokeWidth="0.7" fill="none" opacity={0.38} transform="translate(50 64)">
          <circle r="30" />
          <circle r="21" />
          <circle r="12" />
          <rect x="-15" y="-15" width="30" height="30" />
          <rect x="-15" y="-15" width="30" height="30" transform="rotate(45)" />
        </g>
      );
    case "waterfallCascade":
      return (
        <g opacity={0.7}>
          <path d="M0 30 L32 30 L36 106 L0 106 Z" fill={c} fillOpacity="0.22" />
          <path d="M68 32 L100 28 L100 106 L64 106 Z" fill={c} fillOpacity="0.22" />
          {[38, 44, 50, 56, 62].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="104" stroke={c} strokeWidth="2.2" opacity="0.65" />
          ))}
          <ellipse cx="50" cy="105" rx="22" ry="7" fill={c} fillOpacity="0.45" />
        </g>
      );
    case "mountainPeaks":
      return (
        <g opacity={0.72}>
          <path d="M0 132 L0 78 L26 42 L50 72 L78 36 L100 72 L100 132 Z" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="0.9" />
          <path d="M0 132 L0 94 L32 62 L60 92 L84 68 L100 94 L100 132 Z" fill={c} fillOpacity="0.32" stroke={c} strokeWidth="0.9" />
        </g>
      );
    case "flowingRiver":
      return (
        <g opacity={0.7}>
          <path d="M0 72 Q26 56 52 70 Q80 58 100 70 L100 132 L0 132 Z" fill={c} fillOpacity="0.2" />
          <path d="M46 68 C26 86 72 102 22 132 L78 132 C88 102 44 86 54 68 Z" fill={c} fillOpacity="0.45" stroke={c} strokeWidth="0.8" />
        </g>
      );
    case "bloomingFlowers":
      return (
        <g fill={c} fillOpacity="0.38" stroke={c} strokeWidth="0.8" opacity={0.75}>
          {[
            [18, 22, 12],
            [82, 24, 13],
            [16, 108, 14],
            [84, 106, 12],
          ].map(([fx, fy, fr], i) => (
            <g key={i} transform={`translate(${fx} ${fy})`}>
              {[0, 60, 120, 180, 240, 300].map((d) => (
                <ellipse key={d} rx={fr * 0.34} ry={fr * 0.72} transform={`rotate(${d}) translate(0 ${-fr * 0.5})`} />
              ))}
              <circle r={fr * 0.24} fillOpacity="0.8" />
            </g>
          ))}
        </g>
      );
    case "roseGarden":
      return (
        <g fill={c} fillOpacity="0.32" stroke={c} strokeWidth="0.8" opacity={0.78}>
          <path d="M-4 18 Q30 4 56 22 T104 12" fill="none" strokeWidth="1.2" />
          <path d="M-4 112 Q30 98 56 116 T104 106" fill="none" strokeWidth="1.2" />
          {[
            [20, 16],
            [80, 15],
            [22, 110],
            [80, 110],
          ].map(([rx, ry], i) => (
            <g key={i} transform={`translate(${rx} ${ry})`}>
              <circle r="10" />
              <circle r="6" fillOpacity="0.55" />
              <circle r="2.8" fillOpacity="0.85" />
            </g>
          ))}
        </g>
      );
    case "lotusPond":
      return (
        <g opacity={0.78}>
          <ellipse cx="50" cy="104" rx="34" ry="8" fill="none" stroke={c} strokeWidth="0.9" opacity="0.6" />
          <ellipse cx="50" cy="104" rx="22" ry="5" fill="none" stroke={c} strokeWidth="0.8" opacity="0.8" />
          {[22, 78].map((lx, i) => (
            <g key={i} transform={`translate(${lx} 96)`} fill={c} fillOpacity="0.45" stroke={c} strokeWidth="0.7">
              {[-25, 0, 25].map((d) => (
                <path key={d} d="M0 0 C5 -6 4 -12 0 -15 C-4 -12 -5 -6 0 0" transform={`rotate(${d})`} />
              ))}
            </g>
          ))}
        </g>
      );
    case "cherryBlossom":
      return (
        <g opacity={0.8}>
          <path d="M-2 8 Q28 18 58 14" fill="none" stroke={c} strokeWidth="1.8" />
          <path d="M102 12 Q74 24 46 22" fill="none" stroke={c} strokeWidth="1.8" />
          {[
            [18, 12],
            [36, 17],
            [52, 15],
            [84, 15],
            [68, 22],
          ].map(([bx, by], i) => (
            <g key={i} transform={`translate(${bx} ${by})`} fill={c} fillOpacity="0.65">
              {[0, 72, 144, 216, 288].map((d) => (
                <ellipse key={d} rx="2.6" ry="4" transform={`rotate(${d}) translate(0 -3.5)`} />
              ))}
            </g>
          ))}
        </g>
      );
    case "valleySunrise":
      return (
        <g opacity={0.78}>
          <circle cx="50" cy="46" r="14" fill={c} fillOpacity="0.45" />
          <circle cx="50" cy="46" r="22" fill="none" stroke={c} strokeWidth="0.7" opacity="0.5" />
          <path d="M0 74 Q26 56 50 82 Q74 56 100 74 L100 132 L0 132 Z" fill={c} fillOpacity="0.28" />
          <path d="M0 98 Q36 88 68 104 Q88 94 100 98 L100 132 L0 132 Z" fill={c} fillOpacity="0.42" />
        </g>
      );
    default:
      return (
        <rect
          x="10"
          y="10"
          width="80"
          height="112"
          fill="none"
          stroke={c}
          strokeWidth="0.9"
          opacity={0.35}
        />
      );
  }
}

function renderMiniLightOverlay(theme: IslamicTheme) {
  const c = theme.accentColor;
  switch (theme.lightEffect) {
    case "godRays":
      return (
        <polygon points="8,0 24,0 64,132 22,132" fill={c} opacity={0.14} />
      );
    case "sideWindow":
      return (
        <g fill={c} opacity={0.16}>
          <polygon points="0,12 100,36 100,45 0,21" />
          <polygon points="0,38 100,62 100,71 0,47" />
          <polygon points="0,64 100,88 100,97 0,73" />
        </g>
      );
    case "horizonDawn":
      return (
        <ellipse cx="50" cy="126" rx="60" ry="34" fill={c} opacity={0.28} />
      );
    case "crescentBeam":
      return (
        <polygon points="86,0 100,0 100,26 24,132 0,132" fill="#EBF2FF" opacity={0.16} />
      );
    case "auroraVeil":
      return (
        <path d="M0 36 Q28 16 55 34 T100 26 L100 58 Q72 44 45 60 T0 54 Z" fill={theme.radialGlowColor} opacity={0.28} />
      );
    case "lanternGlow":
      return (
        <g opacity={0.3}>
          <circle cx="20" cy="30" r="18" fill={c} />
          <circle cx="82" cy="24" r="15" fill={c} />
        </g>
      );
    case "mirroredWater":
      return (
        <g fill={c} opacity={0.24}>
          <rect x="26" y="96" width="48" height="2" rx="1" />
          <rect x="18" y="104" width="64" height="2.5" rx="1" />
          <rect x="22" y="113" width="56" height="2" rx="1" />
        </g>
      );
    case "prismCaustics":
      return (
        <g opacity={0.22}>
          <ellipse cx="26" cy="38" rx="18" ry="9" transform="rotate(-24 26 38)" fill="#E05A6D" />
          <ellipse cx="72" cy="64" rx="16" ry="8" transform="rotate(-24 72 64)" fill="#3CB3A8" />
          <ellipse cx="44" cy="96" rx="20" ry="8" transform="rotate(-24 44 96)" fill="#5E8BE0" />
        </g>
      );
    case "incenseWisps":
      return (
        <path d="M40 132 C26 98 62 78 44 42 C36 26 52 10 46 0" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" opacity={0.18} />
      );
    case "starBurst":
      return (
        <g transform="translate(50 56)" fill={c} opacity={0.16}>
          <polygon points="0,-54 4,0 0,54 -4,0" />
          <polygon points="-54,0 0,4 54,0 0,-4" />
        </g>
      );
    case "pulseHalo":
      return (
        <g fill="none" stroke={c} strokeWidth="1" opacity={0.26}>
          <circle cx="50" cy="58" r="22" />
          <circle cx="50" cy="58" r="36" />
        </g>
      );
    case "ramadanGarland":
      return (
        <g opacity={0.62}>
          <path d="M0 8 Q50 30 100 8" fill="none" stroke={c} strokeWidth="0.9" />
          {[16, 33, 50, 67, 84].map((x, idx) => (
            <circle key={x} cx={x} cy={idx === 2 ? 21 : idx === 1 || idx === 3 ? 19 : 14} r="3" fill="#FFF3CC" opacity={0.72} />
          ))}
        </g>
      );
    case "qadrBurst":
      return (
        <g fill="#EBF2FF" opacity={0.14}>
          <polygon points="12,0 24,0 32,124 4,124" />
          <polygon points="44,0 56,0 64,124 36,124" fill={c} opacity={0.24} />
          <polygon points="76,0 88,0 96,124 68,124" />
        </g>
      );
    case "iftarEmbers":
      return (
        <g opacity={0.34}>
          <ellipse cx="50" cy="130" rx="58" ry="38" fill="#D9793B" />
          <circle cx="20" cy="108" r="14" fill={c} />
          <circle cx="80" cy="108" r="14" fill={c} />
        </g>
      );
    case "crescentEclipse":
      return (
        <g opacity={0.44}>
          <circle cx="50" cy="28" r="18" fill="none" stroke={c} strokeWidth="1" />
          <circle cx="50" cy="28" r="24" fill="none" stroke={c} strokeWidth="0.6" opacity={0.5} />
        </g>
      );
    default:
      return null;
  }
}

export const ThemeThumbnail = memo(function ThemeThumbnail({
  theme,
  active,
  compact,
  aspectRatio = "9:16",
  isFavorite,
  onToggleFavorite,
  onClick,
}: ThemeThumbnailProps) {
  const backdrop = resolveBackdrop(theme.suggestedBackdrop);
  const ratioClass =
    aspectRatio === "16:9"
      ? "aspect-video"
      : aspectRatio === "1:1"
      ? "aspect-square"
      : compact
      ? "aspect-[4/5]"
      : "aspect-[9/14]";

  return (
    <div
      style={{ contentVisibility: "auto", containIntrinsicSize: compact ? "96px 144px" : "160px 260px" }}
      className={`group relative text-left rounded-lg overflow-hidden studio-3d-card ${
        active
          ? "ring-2 ring-[#C8A252] ring-offset-2 ring-offset-[#0A0D0C]"
          : "border border-[#242E2A] hover:border-[#5D6D64]"
      }`}
    >
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(theme.id);
          }}
          aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
          className={`absolute top-1.5 right-1.5 z-20 p-1.5 rounded-full backdrop-blur-sm border transition-all ${
            isFavorite
              ? "bg-[#E11D48]/90 border-[#FDA4AF] text-white shadow-[0_2px_10px_rgba(244,63,94,0.55)]"
              : "bg-black/50 border-white/20 text-white/80 hover:text-white hover:bg-black/75"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-current" : ""}`} />
        </button>
      )}
      <button
        type="button"
        onClick={() => onClick(theme)}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#C8A252]"
      >
        <div
          className={`relative w-full ${ratioClass} overflow-hidden`}
          style={{
            background: `linear-gradient(${theme.gradientAngle}deg, ${theme.bgStops[0]}, ${theme.bgStops[1]} 52%, ${theme.bgStops[2]})`,
          }}
        >
          {backdrop?.src && (
            <img
              src={backdrop.src}
              alt={backdrop.label}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          {/* Harmonized theme color grade overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(${theme.gradientAngle}deg, ${theme.bgStops[0]}99, ${theme.bgStops[1]}66 52%, ${theme.bgStops[2]}B8)`,
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at ${theme.radialGlowPos[0] * 100}% ${
                theme.radialGlowPos[1] * 100
              }%, ${theme.radialGlowColor}55, transparent 68%)`,
            }}
          />
          {/* Crisp readability vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: theme.isLight
                ? "linear-gradient(180deg, rgba(248,244,236,0.28) 0%, rgba(248,244,236,0.56) 52%, rgba(248,244,236,0.42) 100%)"
                : "linear-gradient(180deg, rgba(6,9,8,0.28) 0%, rgba(6,9,8,0.52) 52%, rgba(6,9,8,0.72) 100%)",
            }}
          />
          <svg
            viewBox="0 0 100 132"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
            preserveAspectRatio="xMidYMid slice"
          >
            {renderMiniLightOverlay(theme)}
            {renderMiniPattern(theme)}
          </svg>
          <div className="relative z-10 h-full flex flex-col items-center justify-center px-2 text-center">
            <span
              className="text-sm leading-tight font-semibold drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
              style={{
                fontFamily: "var(--font-arabic)",
                color: theme.primaryTextColor,
              }}
            >
              {theme.arabicMotif}
            </span>
            <span
              className="mt-1.5 w-6 h-[1px] opacity-80"
              style={{ backgroundColor: theme.accentColor }}
            />
          </div>
          <span
            className="absolute top-1.5 left-1.5 text-[10px] font-mono tabular-nums opacity-85 drop-shadow"
            style={{ color: theme.primaryTextColor }}
          >
            {String(theme.index).padStart(3, "0")}
          </span>
        </div>
        <div className="px-2.5 py-2 bg-[#121715]">
          <div className="text-xs font-medium text-[#EAE8E1] truncate">{theme.name}</div>
          {!compact && (
            <div className="mt-0.5 text-[11px] text-[#8B958F] truncate">
              {backdrop?.label && backdrop.src ? backdrop.label : theme.mood} · {theme.collection}
            </div>
          )}
        </div>
      </button>
    </div>
  );
});
