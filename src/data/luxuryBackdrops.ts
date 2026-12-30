import { BACKDROP_PHOTOS } from "./themes";
import { BackdropPhotoId, BaseBackdropPhotoId } from "../types";

export const LUXURY_BACKDROP_CATEGORIES = [
  "Royal Mosques & Domes",
  "Ramadan Nights & Fanous",
  "Laylatul Qadr & Celestial",
  "Andalusia & Alhambra",
  "Holy Cities & Haramain",
  "Deserts, Dunes & Oasis",
  "Emerald Gardens & Water",
  "Illuminated Manuscripts",
  "Zellige & Stained Glass",
  "Minimal Alabaster & Dawn",
] as const;

export type LuxuryBackdropCategory = (typeof LUXURY_BACKDROP_CATEGORIES)[number];

export type LuxuryAccentOverlay =
  | "none"
  | "archFrame"
  | "cornerFiligree"
  | "goldDust"
  | "starHalo"
  | "horizonMist"
  | "prismSheen"
  | "diagonalBeam";

export interface LuxuryBackdrop {
  id: `lux-${string}`;
  index: number;
  name: string;
  category: LuxuryBackdropCategory;
  basePhotoId: Exclude<BaseBackdropPhotoId, "none">;
  tone: "dark" | "light";
  filter: string;
  tintTop: string;
  tintMid: string;
  tintBottom: string;
  tintBlend: "multiply" | "soft-light" | "color" | "overlay" | "screen";
  tintOpacity: number;
  glowColor: string;
  glowX: number;
  glowY: number;
  glowRadius: number;
  vignetteColor: string;
  vignetteAlpha: number;
  accentOverlay: LuxuryAccentOverlay;
  accentColor: string;
  mood: string;
}

interface GradeRecipe {
  label: string;
  tone: "dark" | "light";
  hueShift: number;
  sat: number;
  bright: number;
  contrast: number;
  sepia: number;
  tintTop: string;
  tintMid: string;
  tintBottom: string;
  blend: "multiply" | "soft-light" | "color" | "overlay" | "screen";
  tintOpacity: number;
  glowColor: string;
  accentColor: string;
  vignetteColor: string;
  mood: string;
}

const LUXURY_GRADES: GradeRecipe[] = [
  {
    label: "Imperial Emerald",
    tone: "dark",
    hueShift: -8,
    sat: 1.18,
    bright: 0.9,
    contrast: 1.12,
    sepia: 0.08,
    tintTop: "#062118",
    tintMid: "#0E3B2D",
    tintBottom: "#04140F",
    blend: "multiply",
    tintOpacity: 0.42,
    glowColor: "#D9B664",
    accentColor: "#E8C974",
    vignetteColor: "#020A07",
    mood: "Regal",
  },
  {
    label: "Obsidian Gold",
    tone: "dark",
    hueShift: 0,
    sat: 0.86,
    bright: 0.82,
    contrast: 1.2,
    sepia: 0.16,
    tintTop: "#0E0C0A",
    tintMid: "#1E1912",
    tintBottom: "#060504",
    blend: "multiply",
    tintOpacity: 0.46,
    glowColor: "#F0C96D",
    accentColor: "#F3D380",
    vignetteColor: "#000000",
    mood: "Majestic",
  },
  {
    label: "Sapphire Midnight",
    tone: "dark",
    hueShift: 18,
    sat: 1.22,
    bright: 0.86,
    contrast: 1.14,
    sepia: 0.04,
    tintTop: "#061126",
    tintMid: "#0F2954",
    tintBottom: "#040A17",
    blend: "multiply",
    tintOpacity: 0.45,
    glowColor: "#78B2F0",
    accentColor: "#E8CA82",
    vignetteColor: "#02050E",
    mood: "Celestial",
  },
  {
    label: "Burnished Bronze",
    tone: "dark",
    hueShift: -14,
    sat: 1.15,
    bright: 0.88,
    contrast: 1.15,
    sepia: 0.28,
    tintTop: "#24150B",
    tintMid: "#472914",
    tintBottom: "#140B05",
    blend: "multiply",
    tintOpacity: 0.4,
    glowColor: "#F2B862",
    accentColor: "#F4CA7A",
    vignetteColor: "#0B0502",
    mood: "Warm",
  },
  {
    label: "Royal Amethyst",
    tone: "dark",
    hueShift: 42,
    sat: 1.1,
    bright: 0.84,
    contrast: 1.14,
    sepia: 0.06,
    tintTop: "#1A0D28",
    tintMid: "#341B4D",
    tintBottom: "#0D0614",
    blend: "multiply",
    tintOpacity: 0.44,
    glowColor: "#EBC38E",
    accentColor: "#F2CFA0",
    vignetteColor: "#07030B",
    mood: "Poetic",
  },
  {
    label: "Peacock Teal",
    tone: "dark",
    hueShift: -24,
    sat: 1.24,
    bright: 0.88,
    contrast: 1.12,
    sepia: 0.04,
    tintTop: "#062126",
    tintMid: "#0E424A",
    tintBottom: "#041317",
    blend: "multiply",
    tintOpacity: 0.42,
    glowColor: "#5FD1C4",
    accentColor: "#EDD084",
    vignetteColor: "#020A0C",
    mood: "Serene",
  },
  {
    label: "Damask Burgundy",
    tone: "dark",
    hueShift: -36,
    sat: 1.16,
    bright: 0.82,
    contrast: 1.18,
    sepia: 0.14,
    tintTop: "#260E15",
    tintMid: "#4C1A28",
    tintBottom: "#14070B",
    blend: "multiply",
    tintOpacity: 0.44,
    glowColor: "#F0B982",
    accentColor: "#F2CA8E",
    vignetteColor: "#0A0306",
    mood: "Velvet",
  },
  {
    label: "Antique Ivory",
    tone: "light",
    hueShift: 4,
    sat: 0.82,
    bright: 1.12,
    contrast: 0.96,
    sepia: 0.18,
    tintTop: "#F8F3E8",
    tintMid: "#ECE0CB",
    tintBottom: "#DCCAB0",
    blend: "soft-light",
    tintOpacity: 0.46,
    glowColor: "#FFFFFF",
    accentColor: "#8C6526",
    vignetteColor: "#6B5434",
    mood: "Pure",
  },
  {
    label: "Champagne Pearl",
    tone: "light",
    hueShift: -6,
    sat: 0.78,
    bright: 1.14,
    contrast: 0.95,
    sepia: 0.12,
    tintTop: "#FAF6F0",
    tintMid: "#EDE4D8",
    tintBottom: "#DECFC0",
    blend: "soft-light",
    tintOpacity: 0.48,
    glowColor: "#FFF5DE",
    accentColor: "#9A7030",
    vignetteColor: "#75604A",
    mood: "Luminous",
  },
  {
    label: "Silver Mist",
    tone: "dark",
    hueShift: 10,
    sat: 0.48,
    bright: 0.92,
    contrast: 1.16,
    sepia: 0,
    tintTop: "#12181F",
    tintMid: "#24303D",
    tintBottom: "#0A0E12",
    blend: "multiply",
    tintOpacity: 0.42,
    glowColor: "#D8E4F0",
    accentColor: "#DFC88E",
    vignetteColor: "#05070A",
    mood: "Minimal",
  },
];

interface CategoryBlueprint {
  category: LuxuryBackdropCategory;
  prefixes: string[]; // 10 prefixes × 10 grades = 100 exact backdrops per category!
  bases: Array<Exclude<BaseBackdropPhotoId, "none">>;
  overlays: LuxuryAccentOverlay[];
}

const CATEGORY_BLUEPRINTS: CategoryBlueprint[] = [
  {
    category: "Royal Mosques & Domes",
    prefixes: [
      "Ottoman Dome",
      "Imperial Mihrab",
      "Suleymaniye Vault",
      "Hagia Arch",
      "Seljuk Cupola",
      "Bursa Nave",
      "Qiblah Sanctuary",
      "Gilded Minaret",
      "Kufic Arcade",
      "Grand Colonnade",
    ],
    bases: [
      "dome_gold_mosaic",
      "blue_mosque",
      "ramadan_taraweeh_hall",
      "mosque_courtyard",
      "alhambra_arches",
      "samarkand_tile",
      "snow_minaret",
      "stained_glass",
      "fajr_dome",
      "white_archway",
    ],
    overlays: ["archFrame", "starHalo", "diagonalBeam", "cornerFiligree", "goldDust"],
  },
  {
    category: "Ramadan Nights & Fanous",
    prefixes: [
      "Cairo Fanous",
      "Al-Muizz Dusk",
      "Hanging Brass",
      "Iftar Courtyard",
      "Suhoor Glow",
      "Taraweeh Candle",
      "Bazaar Lantern",
      "Festive Garland",
      "Ramadan Velvet",
      "Warm Mashrabiya",
    ],
    bases: [
      "ramadan_fanous_street",
      "ramadan_iftar_table",
      "ramadan_suhoor_window",
      "ramadan_taraweeh_hall",
      "golden_lanterns",
      "petra_lanterns",
      "brass_incense",
      "rain_mashrabiya",
      "moroccan_riad",
      "mosque_courtyard",
    ],
    overlays: ["goldDust", "diagonalBeam", "archFrame", "horizonMist", "cornerFiligree"],
  },
  {
    category: "Laylatul Qadr & Celestial",
    prefixes: [
      "Qadr Nebula",
      "Thousand Months",
      "Hilal Mirror",
      "Astral Crescent",
      "Tahajjud Sky",
      "Polaris Dome",
      "Starlit Vigil",
      "Milky Way Noor",
      "Silver Eclipse",
      "Third of Night",
    ],
    bases: [
      "ramadan_qadr_sky",
      "desert_mirage_moon",
      "crescent_nebula",
      "desert_crescent",
      "kaaba_night",
      "ocean_twilight",
      "ramadan_suhoor_window",
      "snow_minaret",
      "andalusian_cypress",
      "ramadan_eid_crescent",
    ],
    overlays: ["starHalo", "goldDust", "horizonMist", "prismSheen", "none"],
  },
  {
    category: "Andalusia & Alhambra",
    prefixes: [
      "Alhambra Stucco",
      "Cordoba Archway",
      "Granada Cypress",
      "Nasrid Cloister",
      "Seville Lattice",
      "Moorish Mirror",
      "Alcazar Garden",
      "Andalus Twilight",
      "Horseshoe Portal",
      "Zellige Alcove",
    ],
    bases: [
      "andalusian_cypress",
      "alhambra_arches",
      "moroccan_riad",
      "mosque_courtyard",
      "emerald_garden",
      "rain_mashrabiya",
      "brass_incense",
      "stained_glass",
      "olive_grove",
      "white_archway",
    ],
    overlays: ["archFrame", "cornerFiligree", "diagonalBeam", "horizonMist", "goldDust"],
  },
  {
    category: "Holy Cities & Haramain",
    prefixes: [
      "Makkah Vigil",
      "Madinah Shade",
      "Rawdah Quiet",
      "Quba Alabaster",
      "Hijaz Horizon",
      "Haram Colonnade",
      "Safa Marble",
      "Mount Hira",
      "Sacred Dawn",
      "Green Dome Mist",
    ],
    bases: [
      "kaaba_night",
      "madinah_canopy",
      "fajr_dome",
      "ramadan_eid_crescent",
      "ramadan_taraweeh_hall",
      "dome_gold_mosaic",
      "mughal_jharokha",
      "white_archway",
      "desert_crescent",
      "sahara_dunes",
    ],
    overlays: ["starHalo", "archFrame", "horizonMist", "goldDust", "diagonalBeam"],
  },
  {
    category: "Deserts, Dunes & Oasis",
    prefixes: [
      "Petra Canyon",
      "Sahara Ridge",
      "Salt Mirage",
      "Wadi Twilight",
      "Sinai Gold",
      "Bedouin Night",
      "Amber Dune",
      "Oasis Reflection",
      "Starlit Gorge",
      "Golden Caravan",
    ],
    bases: [
      "petra_lanterns",
      "desert_mirage_moon",
      "sahara_dunes",
      "desert_crescent",
      "crescent_nebula",
      "ocean_twilight",
      "olive_grove",
      "ramadan_qadr_sky",
      "brass_incense",
      "golden_lanterns",
    ],
    overlays: ["horizonMist", "starHalo", "goldDust", "diagonalBeam", "none"],
  },
  {
    category: "Emerald Gardens & Water",
    prefixes: [
      "Riad Pool",
      "Mughal River",
      "Paradise Courtyard",
      "Olive Morning",
      "Reflective Marble",
      "Floating Candles",
      "Cypress Mist",
      "Dewdrop Terrace",
      "Garden of Peace",
      "Ocean Crescent",
    ],
    bases: [
      "moroccan_riad",
      "mughal_jharokha",
      "emerald_garden",
      "olive_grove",
      "andalusian_cypress",
      "ocean_twilight",
      "ramadan_eid_crescent",
      "rain_mashrabiya",
      "desert_mirage_moon",
      "mosque_courtyard",
    ],
    overlays: ["horizonMist", "goldDust", "archFrame", "prismSheen", "cornerFiligree"],
  },
  {
    category: "Illuminated Manuscripts",
    prefixes: [
      "Gilded Mushaf",
      "Kufic Parchment",
      "Timurid Folio",
      "Bukhara Goldleaf",
      "Thuluth Margin",
      "Persian Binding",
      "Rehal Heritage",
      "Inkwell Velvet",
      "Saffron Rubric",
      "Abbasid Scroll",
    ],
    bases: [
      "manuscript_gold",
      "dome_gold_mosaic",
      "samarkand_tile",
      "brass_incense",
      "alhambra_arches",
      "stained_glass",
      "ramadan_iftar_table",
      "blue_mosque",
      "rain_mashrabiya",
      "white_archway",
    ],
    overlays: ["cornerFiligree", "archFrame", "prismSheen", "goldDust", "none"],
  },
  {
    category: "Zellige & Stained Glass",
    prefixes: [
      "Samarkand Mosaic",
      "Nasir Prism",
      "Iznik Ceramic",
      "Cobalt Tessella",
      "Jewel Lattice",
      "Girih Sanctuary",
      "Turquoise Vault",
      "Amber Rosette",
      "Emerald Tilework",
      "Lapis Geometry",
    ],
    bases: [
      "samarkand_tile",
      "stained_glass",
      "dome_gold_mosaic",
      "blue_mosque",
      "moroccan_riad",
      "rain_mashrabiya",
      "alhambra_arches",
      "ramadan_taraweeh_hall",
      "golden_lanterns",
      "emerald_garden",
    ],
    overlays: ["prismSheen", "starHalo", "cornerFiligree", "diagonalBeam", "archFrame"],
  },
  {
    category: "Minimal Alabaster & Dawn",
    prefixes: [
      "Alabaster Calm",
      "Jharokha Dawn",
      "Pearl Archway",
      "Fajr Stillness",
      "Ivory Silence",
      "White Sanctuary",
      "Morning Dew",
      "Champagne Haze",
      "Pure Horizon",
      "Soft Linen",
    ],
    bases: [
      "mughal_jharokha",
      "white_archway",
      "ramadan_eid_crescent",
      "fajr_dome",
      "madinah_canopy",
      "manuscript_gold",
      "olive_grove",
      "ramadan_suhoor_window",
      "snow_minaret",
      "ocean_twilight",
    ],
    overlays: ["none", "horizonMist", "archFrame", "diagonalBeam", "cornerFiligree"],
  },
];

export const LUXURY_BACKDROPS: LuxuryBackdrop[] = (() => {
  const list: LuxuryBackdrop[] = [];
  let idx = 1;

  for (let cIdx = 0; cIdx < CATEGORY_BLUEPRINTS.length; cIdx++) {
    const bp = CATEGORY_BLUEPRINTS[cIdx];
    for (let pIdx = 0; pIdx < bp.prefixes.length; pIdx++) {
      for (let gIdx = 0; gIdx < LUXURY_GRADES.length; gIdx++) {
        const grade = LUXURY_GRADES[gIdx];
        const basePhotoId = bp.bases[(pIdx + gIdx + cIdx) % bp.bases.length];
        const overlay = bp.overlays[(pIdx * 2 + gIdx + cIdx) % bp.overlays.length];

        // Fine micro-variation so every single entry of the 1,000 has a unique CSS filter & aura coordinate
        const microHue = grade.hueShift + ((pIdx * 5 + cIdx * 3) % 21) - 10;
        const microSat = Math.max(0.42, Math.min(1.38, grade.sat + ((pIdx % 5) - 2) * 0.04));
        const microBright = Math.max(0.74, Math.min(1.18, grade.bright + ((cIdx % 3) - 1) * 0.025));
        const microContrast = Math.max(0.92, Math.min(1.26, grade.contrast + ((pIdx % 3) - 1) * 0.03));
        const microSepia = Math.max(0, Math.min(0.36, grade.sepia + (pIdx % 2 === 0 ? 0.02 : 0)));

        const filter = [
          microHue !== 0 ? `hue-rotate(${microHue}deg)` : "",
          `saturate(${microSat.toFixed(2)})`,
          `brightness(${microBright.toFixed(2)})`,
          `contrast(${microContrast.toFixed(2)})`,
          microSepia > 0 ? `sepia(${microSepia.toFixed(2)})` : "",
        ]
          .filter(Boolean)
          .join(" ");

        const glowX = [0.5, 0.24, 0.76, 0.35, 0.65][(pIdx + gIdx) % 5];
        const glowY = [0.22, 0.16, 0.45, 0.78, 0.32][(cIdx + gIdx) % 5];
        const glowRadius = 0.56 + ((pIdx + cIdx) % 4) * 0.08;

        const id = `lux-${String(idx).padStart(4, "0")}` as `lux-${string}`;
        list.push({
          id,
          index: idx,
          name: `${bp.prefixes[pIdx]} · ${grade.label}`,
          category: bp.category,
          basePhotoId,
          tone: grade.tone,
          filter,
          tintTop: grade.tintTop,
          tintMid: grade.tintMid,
          tintBottom: grade.tintBottom,
          tintBlend: grade.blend,
          tintOpacity: Number((grade.tintOpacity + ((pIdx % 3) - 1) * 0.04).toFixed(2)),
          glowColor: grade.glowColor,
          glowX,
          glowY,
          glowRadius,
          vignetteColor: grade.vignetteColor,
          vignetteAlpha: grade.tone === "light" ? 0.16 : 0.42 + (pIdx % 3) * 0.06,
          accentOverlay: overlay,
          accentColor: grade.accentColor,
          mood: grade.mood,
        });

        idx += 1;
      }
    }
  }

  return list; // Exactly 10 × 10 × 10 = 1,000 unique luxury Islamic backdrops!
})();

const LUXURY_MAP = new Map<string, LuxuryBackdrop>();
for (const item of LUXURY_BACKDROPS) {
  LUXURY_MAP.set(item.id, item);
}

export interface ResolvedBackdrop {
  id: BackdropPhotoId;
  label: string;
  src: string;
  tone: "dark" | "light";
  hint: string;
  luxury?: LuxuryBackdrop;
}

export function resolveBackdrop(id: BackdropPhotoId | string | undefined): ResolvedBackdrop {
  if (!id || id === "none") {
    return { id: "none", label: "Theme Canvas Only", src: "", tone: "dark", hint: "Pure procedural Islamic art" };
  }
  const lux = LUXURY_MAP.get(id);
  if (lux) {
    const base = BACKDROP_PHOTOS[lux.basePhotoId];
    return {
      id: lux.id,
      label: lux.name,
      src: base?.src || "",
      tone: lux.tone,
      hint: `${lux.category} · ${lux.mood}`,
      luxury: lux,
    };
  }
  const base = BACKDROP_PHOTOS[id as BaseBackdropPhotoId];
  if (base) {
    return {
      id: id as BaseBackdropPhotoId,
      label: base.label,
      src: base.src,
      tone: base.tone || "dark",
      hint: base.hint,
    };
  }
  const fallback = BACKDROP_PHOTOS.alhambra_arches;
  return {
    id: "alhambra_arches",
    label: fallback.label,
    src: fallback.src,
    tone: "dark",
    hint: fallback.hint,
  };
}

export const BASE_BACKDROP_IDS = Object.keys(BACKDROP_PHOTOS) as BaseBackdropPhotoId[];
