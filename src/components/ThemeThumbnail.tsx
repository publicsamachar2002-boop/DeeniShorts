import { memo } from "react";
import { resolveBackdrop } from "../data/luxuryBackdrops";
import { AspectRatioKey, IslamicTheme } from "../types";

interface ThemeThumbnailProps {
  theme: IslamicTheme;
  active?: boolean;
  compact?: boolean;
  aspectRatio?: AspectRatioKey;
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
    <button
      type="button"
      onClick={() => onClick(theme)}
      style={{ contentVisibility: "auto", containIntrinsicSize: compact ? "96px 144px" : "160px 260px" }}
      className={`group text-left rounded-lg overflow-hidden studio-3d-card focus-visible:outline-2 focus-visible:outline-[#C8A252] ${
        active
          ? "ring-2 ring-[#C8A252] ring-offset-2 ring-offset-[#0A0D0C]"
          : "border border-[#242E2A] hover:border-[#5D6D64]"
      }`}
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
  );
});
