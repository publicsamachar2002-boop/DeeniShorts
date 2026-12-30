import {
  AyatAnimation,
  BackdropPhotoId,
  BorderStyle,
  DepthMotifType,
  IslamicTheme,
  LightEffectType,
  ParticleType,
  PatternType,
  ThemeFontPair,
} from "../types";

export const NATURE_CATEGORIES = [
  "Mountains & Peaks",
  "Waterfalls & Springs",
  "Oceans & Waves",
  "Rain & Storms",
  "Forests & Pines",
  "Deserts & Dunes",
  "Skies & Clouds",
  "Aurora & Night Stars",
  "Gardens & Paradise",
  "Flowers & Petals",
  "Rivers & Lakes",
  "Sunrises & Fajr",
  "Sunsets & Maghrib",
  "Snow & Glaciers",
  "Valleys & Meadows",
  "Moon & Eclipses",
  "Olive & Palm Groves",
  "Birds & Horizon",
  "Canyons & Caves",
  "Mist & Dewdrops",
] as const;

export type NatureCategory = (typeof NATURE_CATEGORIES)[number];

type PaletteTuple = [string, string, string, string, string, boolean];

interface NatureBlueprint {
  category: NatureCategory;
  prefixes: string[]; // 10 prefixes
  nouns: string[]; // 10 nouns -> 10 x 10 = 100 unique themes per category (20 x 100 = 2,000 exact)
  arabicMotifs: string[];
  moods: string[];
  palettes: PaletteTuple[];
  backdrops: BackdropPhotoId[];
  lightBackdrops: BackdropPhotoId[];
  patterns: PatternType[];
  particles: ParticleType[];
  lightEffects: LightEffectType[];
  depthMotifs: DepthMotifType[];
  ayatAnims: AyatAnimation[];
  borders: BorderStyle[];
}

function adjustHexColor(hex: string, shift: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + shift));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + Math.round(shift * 0.85)));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + Math.round(shift * 0.7)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function adjustHueSlightly(hex: string, rShift: number, gShift: number, bShift: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + rShift));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + gShift));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + bShift));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

const FONT_PAIRS: ThemeFontPair[] = ["classic", "editorial", "modern", "kufic"];

const NATURE_BLUEPRINTS: NatureBlueprint[] = [
  {
    category: "Mountains & Peaks",
    prefixes: ["Himalayan", "Alpine", "Misty", "Golden", "Everest", "Cedar", "Emerald", "Silver", "Majestic", "Cloudline"],
    nouns: ["Summit", "Ridge", "Peak", "Sierra", "Crest", "Highland", "Cliff", "Overlook", "Horizon", "Range"],
    arabicMotifs: ["الْجِبَال", "رَوَاسِي", "سُبْحَانَ اللَّه", "خَلْقُ اللَّه", "قِمَم", "عَظَمَة"],
    moods: ["Majestic", "Serene", "Lofty", "Peaceful", "Timeless"],
    palettes: [
      ["#0A1926", "#16344B", "#050D14", "#F2CF7E", "#38759C", false],
      ["#0B1F1B", "#184038", "#05110E", "#EFC974", "#2E786A", false],
      ["#1A1624", "#332A47", "#0D0B14", "#F4D186", "#645187", false],
      ["#1E1914", "#3D3125", "#110E0B", "#F5CA6E", "#8A6C44", false],
      ["#F2F0EA", "#E2DDD2", "#D0C8B8", "#8B6428", "#FFFDF7", true],
      ["#0D222D", "#1A4154", "#061219", "#DCE8F4", "#397B9C", false],
    ],
    backdrops: ["snow_minaret", "desert_mirage_moon", "olive_grove", "andalusian_cypress", "fajr_dome"],
    lightBackdrops: ["fajr_dome", "white_archway", "ramadan_eid_crescent"],
    patterns: ["star8", "arch", "arabesqueWave", "minimalFrame", "sacredMandala"],
    particles: ["dust", "stars", "moonDust", "goldSparks", "bokeh"],
    lightEffects: ["godRays", "auroraVeil", "crescentBeam", "horizonDawn", "pulseHalo"],
    depthMotifs: ["archColonnade3D", "astrolabe3D", "crescentOrbit3D", "petalsSpiral3D"],
    ayatAnims: ["celestialReveal", "goldenShimmer", "floatingLight", "fadeSerene"],
    borders: ["doubleGold", "archTop", "minimalLine", "cornerOrnament", "doubleArch"],
  },
  {
    category: "Waterfalls & Springs",
    prefixes: ["Crystal", "Emerald", "Jade", "Hidden", "Silver", "Pure", "Paradise", "Velvet", "Misty", "Sacred"],
    nouns: ["Cascade", "Spring", "Falls", "Fountain", "Brook", "Pool", "Basin", "Rapids", "Grotto", "Stream"],
    arabicMotifs: ["الْمَاء", "عَيْنًا جَارِيَة", "كَوْثَر", "رَحْمَة", "يَنْبُوع", "سَلْسَبِيل"],
    moods: ["Refreshing", "Pure", "Flowing", "Cooling", "Tranquil"],
    palettes: [
      ["#061F21", "#0D3D42", "#031112", "#B8F2E6", "#238F99", false],
      ["#07201A", "#104236", "#04120F", "#D9F7EA", "#289178", false],
      ["#081B2C", "#123859", "#040E17", "#CDE8FF", "#2D74B0", false],
      ["#0E2628", "#1C4D52", "#071416", "#F0D28B", "#3C9099", false],
      ["#EFF6F6", "#D9ECEE", "#C3DFE3", "#236873", "#FFFFFF", true],
    ],
    backdrops: ["moroccan_riad", "emerald_garden", "ocean_twilight", "rain_mashrabiya", "mughal_jharokha"],
    lightBackdrops: ["mughal_jharokha", "white_archway", "ramadan_eid_crescent"],
    patterns: ["arabesqueWave", "zellige", "rosette", "floralArabesque", "minimalFrame"],
    particles: ["rain", "bokeh", "fireflies", "dust", "moonDust"],
    lightEffects: ["mirroredWater", "godRays", "pulseHalo", "prismCaustics", "horizonDawn"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "octagram3D", "none3D"],
    ayatAnims: ["floatingLight", "perspectiveRise", "celestialReveal", "goldenShimmer"],
    borders: ["minimalLine", "floralBand", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Oceans & Waves",
    prefixes: ["Sapphire", "Deep", "Moonlit", "Azure", "Coral", "Turquoise", "Calm", "Endless", "Pearl", "Twilight"],
    nouns: ["Ocean", "Tide", "Wave", "Sea", "Lagoon", "Horizon", "Current", "Shore", "Deep", "Cove"],
    arabicMotifs: ["الْبَحْر", "أَمْوَاج", "آيَاتُ اللَّه", "سُكُون", "مَرْجَان", "لُؤْلُؤ"],
    moods: ["Vast", "Deep", "Calming", "Reflective", "Boundless"],
    palettes: [
      ["#041426", "#0A2B4F", "#020A14", "#89D6F7", "#1F6FA8", false],
      ["#051D2B", "#0B3A54", "#020E17", "#F2CE7E", "#25789E", false],
      ["#081B33", "#113461", "#040D1C", "#BFE2FF", "#3469B0", false],
      ["#062429", "#0E4852", "#031317", "#8FF0DE", "#268B99", false],
      ["#ECF4F8", "#D6E8F2", "#BDD9E8", "#1A5276", "#FFFFFF", true],
    ],
    backdrops: ["ocean_twilight", "desert_mirage_moon", "blue_mosque", "ramadan_qadr_sky", "rain_mashrabiya"],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome", "white_archway"],
    patterns: ["arabesqueWave", "star12", "zellige", "crescentHalo", "geometricMosaic"],
    particles: ["moonDust", "stars", "bokeh", "rain", "dust"],
    lightEffects: ["crescentBeam", "mirroredWater", "auroraVeil", "crescentBeam", "pulseHalo"],
    depthMotifs: ["crescentOrbit3D", "astrolabe3D", "octagram3D", "hilalStar3D"],
    ayatAnims: ["floatingLight", "celestialReveal", "hilalReveal", "fadeSerene"],
    borders: ["minimalLine", "doubleGold", "archTop", "starCorners", "none"],
  },
  {
    category: "Rain & Storms",
    prefixes: ["Blessed", "Silver", "Mercy", "Midnight", "Soft", "Monsoon", "Quiet", "Cool", "Thunder", "Petrichor"],
    nouns: ["Rain", "Shower", "Drops", "Cloudburst", "Mist", "Breeze", "Storm", "Pour", "Dusk", "Window"],
    arabicMotifs: ["الْمَطَر", "غَيْث", "رَحْمَة", "وَسَقَيْنَاكُم", "نِعْمَة", "سَحَاب"],
    moods: ["Soothing", "Merciful", "Nostalgic", "Cool", "Contemplative"],
    palettes: [
      ["#0B141E", "#182A3D", "#060B11", "#B9D7F2", "#3A5F85", false],
      ["#0F171A", "#1E2E36", "#080D0F", "#DCE8F0", "#4A6D7A", false],
      ["#121622", "#242C42", "#090B12", "#F0CF82", "#4B5980", false],
      ["#0C1A1C", "#183338", "#060E0F", "#A9E5E8", "#346A73", false],
      ["#E8EEF2", "#D4DFE6", "#BCCAD4", "#2E4B63", "#F7FAFC", true],
    ],
    backdrops: ["rain_mashrabiya", "ocean_twilight", "moroccan_riad", "andalusian_cypress", "crescent_nebula"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha", "white_archway"],
    patterns: ["mashrabiya", "minimalFrame", "arabesqueWave", "zellige", "kuficGrid"],
    particles: ["rain", "dust", "moonDust", "bokeh", "stars"],
    lightEffects: ["crescentBeam", "pulseHalo", "auroraVeil", "mirroredWater", "godRays"],
    depthMotifs: ["archColonnade3D", "none3D", "crescentOrbit3D", "octagram3D"],
    ayatAnims: ["fadeSerene", "floatingLight", "celestialReveal", "fadeSerene"],
    borders: ["minimalLine", "doubleGold", "cornerOrnament", "archTop", "none"],
  },
  {
    category: "Forests & Pines",
    prefixes: ["Cedar", "Emerald", "Mossy", "Pine", "Ancient", "Shaded", "Sunlit", "Deep", "Cypress", "Whispering"],
    nouns: ["Forest", "Woods", "Grove", "Canopy", "Thicket", "Glade", "Fern", "Sanctuary", "Trail", "Timber"],
    arabicMotifs: ["الشَّجَر", "سُجُودًا", "خُضْرَة", "نَعِيم", "غَابَات", "الْجَنَّة"],
    moods: ["Grounded", "Lush", "Peaceful", "Ancient", "Fresh"],
    palettes: [
      ["#071A12", "#103827", "#030D08", "#F0CA72", "#2C7352", false],
      ["#0A2116", "#16452E", "#05120C", "#C5F0B9", "#357D58", false],
      ["#0E1F14", "#1E4029", "#07100A", "#E8D389", "#427852", false],
      ["#0F1D19", "#1E3B32", "#070F0D", "#D5F2E3", "#366E5E", false],
      ["#EEF4EC", "#DCE8D8", "#C8DAC2", "#2B5939", "#FAFCF8", true],
    ],
    backdrops: ["emerald_garden", "olive_grove", "andalusian_cypress", "rain_mashrabiya", "madinah_canopy"],
    lightBackdrops: ["madinah_canopy", "mughal_jharokha", "white_archway"],
    patterns: ["floralArabesque", "arabesqueWave", "star8", "rosette", "mashrabiya"],
    particles: ["fireflies", "petals", "dust", "bokeh", "goldSparks"],
    lightEffects: ["godRays", "horizonDawn", "pulseHalo", "lanternGlow", "prismCaustics"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "none3D", "astrolabe3D"],
    ayatAnims: ["floatingLight", "goldenShimmer", "fadeSerene", "celestialReveal"],
    borders: ["floralBand", "doubleGold", "archTop", "cornerOrnament", "minimalLine"],
  },
  {
    category: "Deserts & Dunes",
    prefixes: ["Arabian", "Sahara", "Golden", "Silk", "Amber", "Wadi", "Starlit", "Crimson", "Nomad", "Mirage"],
    nouns: ["Dune", "Oasis", "Sands", "Horizon", "Caravan", "Valley", "Mirage", "Expanse", "Ridge", "Dusk"],
    arabicMotifs: ["الصَّحْرَاء", "وَدِيَان", "الْوُجُود", "نُورُ السَّمَاء", "هِدَايَة", "سَكِينَة"],
    moods: ["Timeless", "Warm", "Epic", "Silent", "Golden"],
    palettes: [
      ["#1F140A", "#402914", "#120B05", "#F7CF79", "#9E642A", false],
      ["#24160E", "#4A2D1C", "#140C07", "#F2BF72", "#9C5B33", false],
      ["#1C1214", "#3B2428", "#0F0A0B", "#F5D084", "#8C4D56", false],
      ["#141321", "#2B2642", "#0B0A14", "#F4CE7A", "#63558C", false],
      ["#FAF1E3", "#EFE0C6", "#E0CBA6", "#8F5A1F", "#FFFBF2", true],
    ],
    backdrops: ["sahara_dunes", "desert_crescent", "desert_mirage_moon", "petra_lanterns", "alhambra_arches"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha", "white_archway"],
    patterns: ["star8", "zellige", "crescent", "minimalFrame", "kuficGrid"],
    particles: ["dust", "goldSparks", "stars", "moonDust", "shootingStars"],
    lightEffects: ["godRays", "horizonDawn", "crescentBeam", "lanternGlow", "pulseHalo"],
    depthMotifs: ["crescentOrbit3D", "astrolabe3D", "archColonnade3D", "hilalStar3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "hilalReveal", "fadeSerene"],
    borders: ["doubleGold", "cornerOrnament", "archTop", "minimalLine", "manuscript"],
  },
  {
    category: "Skies & Clouds",
    prefixes: ["Heavenly", "Pearl", "Velvet", "Azure", "Drifting", "Cerulean", "Lofty", "Silken", "Radiant", "Calm"],
    nouns: ["Sky", "Cloud", "Firmament", "Canopy", "Atmosphere", "Vault", "Heavens", "Veil", "Horizon", "Breeze"],
    arabicMotifs: ["السَّمَاء", "السَّمَاوَات", "سَحَاب", "نُور", "رَفْع", "سُبْحَان"],
    moods: ["Airy", "Expansive", "Elevated", "Peaceful", "Pure"],
    palettes: [
      ["#0A1A30", "#173663", "#050E1C", "#D4E8FF", "#3A6FA8", false],
      ["#121A33", "#253463", "#090D1C", "#F5D990", "#4A62A8", false],
      ["#0D2433", "#1A4663", "#06141F", "#B5EBFF", "#3981A8", false],
      ["#1C1B33", "#383563", "#0E0D1C", "#F2CEAE", "#6963A3", false],
      ["#EEF4FC", "#D9E7F7", "#C2D8F0", "#2A5487", "#FFFFFF", true],
    ],
    backdrops: ["ramadan_qadr_sky", "crescent_nebula", "fajr_dome", "ramadan_eid_crescent", "ocean_twilight"],
    lightBackdrops: ["fajr_dome", "ramadan_eid_crescent", "white_archway"],
    patterns: ["crescentHalo", "star12", "minimalFrame", "arabesqueWave", "rosette"],
    particles: ["stars", "moonDust", "dust", "shootingStars", "bokeh"],
    lightEffects: ["auroraVeil", "godRays", "horizonDawn", "crescentBeam", "starBurst"],
    depthMotifs: ["crescentOrbit3D", "astrolabe3D", "hilalStar3D", "petalsSpiral3D"],
    ayatAnims: ["celestialReveal", "floatingLight", "ramadanGlow", "fadeSerene"],
    borders: ["minimalLine", "doubleArch", "starCorners", "doubleGold", "archTop"],
  },
  {
    category: "Aurora & Night Stars",
    prefixes: ["Borealis", "Milky Way", "Celestial", "Cosmic", "Emerald", "Violet", "Astral", "Deep", "Midnight", "Nebula"],
    nouns: ["Aurora", "Stars", "Cosmos", "Constellation", "Galaxy", "Night", "Veil", "Spark", "Glow", "Orbit"],
    arabicMotifs: ["النُّجُوم", "مَصَابِيح", "السَّمَاء الدُّنْيَا", "آيَة", "فَلَك", "نُور"],
    moods: ["Awe-Inspiring", "Cosmic", "Mystical", "Radiant", "Infinite"],
    palettes: [
      ["#050F1E", "#0C2940", "#02070F", "#7CF5D0", "#1F8A8C", false],
      ["#0B0A21", "#1B184A", "#050412", "#F5D27E", "#5A4FA3", false],
      ["#071A26", "#103B4D", "#030D14", "#84E6FF", "#277DA1", false],
      ["#140A24", "#2E154F", "#090412", "#F2AEEB", "#733FA8", false],
      ["#091E21", "#134242", "#040F12", "#9BF7BE", "#2B8C7E", false],
    ],
    backdrops: ["crescent_nebula", "ramadan_qadr_sky", "desert_mirage_moon", "kaaba_night", "ocean_twilight"],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome"],
    patterns: ["star12", "sacredMandala", "crescentHalo", "octagonStar", "star8"],
    particles: ["shootingStars", "stars", "moonDust", "fireflies", "goldSparks"],
    lightEffects: ["auroraVeil", "starBurst", "crescentEclipse", "crescentBeam", "prismCaustics"],
    depthMotifs: ["astrolabe3D", "hilalStar3D", "crescentOrbit3D", "octagram3D"],
    ayatAnims: ["celestialReveal", "hilalReveal", "goldenShimmer", "ramadanGlow"],
    borders: ["starCorners", "doubleGold", "doubleArch", "pointedMihrab", "minimalLine"],
  },
  {
    category: "Gardens & Paradise",
    prefixes: ["Firdaus", "Eden", "Jasmine", "Royal", "Courtyard", "Blessed", "Fragrant", "Eternal", "Lush", "Mughal"],
    nouns: ["Garden", "Paradise", "Orchard", "Pavilion", "Terrace", "Bower", "Bloom", "Sanctuary", "Walk", "Refuge"],
    arabicMotifs: ["جَنَّات", "الْفِرْدَوْس", "أَنْهَار", "بُسْتَان", "نَعِيم", "سَلَام"],
    moods: ["Blissful", "Lush", "Sacred", "Fragrant", "Joyful"],
    palettes: [
      ["#081E17", "#134232", "#04100C", "#F5CF78", "#2E8A68", false],
      ["#0D241C", "#1B4A3A", "#06140F", "#F2DFAC", "#388C6F", false],
      ["#1A1424", "#36274D", "#0E0A14", "#F4C984", "#6E4E99", false],
      ["#1E1C0E", "#3D381C", "#100F07", "#E6F0A3", "#807536", false],
      ["#F2F6EE", "#E0EBDA", "#CCE0C3", "#2E6142", "#FCFFF9", true],
    ],
    backdrops: ["emerald_garden", "moroccan_riad", "mughal_jharokha", "andalusian_cypress", "olive_grove"],
    lightBackdrops: ["mughal_jharokha", "madinah_canopy", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "rosette", "zellige", "islamicArchDouble", "sacredMandala"],
    particles: ["petals", "fireflies", "goldSparks", "bokeh", "dust"],
    lightEffects: ["godRays", "horizonDawn", "prismCaustics", "lanternGlow", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "astrolabe3D", "octagram3D"],
    ayatAnims: ["floatingLight", "goldenShimmer", "celestialReveal", "ramadanGlow"],
    borders: ["floralBand", "doubleArch", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Flowers & Petals",
    prefixes: ["Damask", "Rose", "Lotus", "Jasmine", "Lavender", "Blossom", "Orchid", "Saffron", "Camellia", "Velvet"],
    nouns: ["Petal", "Bloom", "Blossom", "Bouquet", "Meadow", "Flora", "Dew", "Garland", "Garden", "Vase"],
    arabicMotifs: ["وَرْد", "زَهْرَة", "رَيْحَان", "جَمَال", "لُطْف", "بَهَاء"],
    moods: ["Delicate", "Romantic", "Fragrant", "Soft", "Luminous"],
    palettes: [
      ["#24101B", "#4A2037", "#14080F", "#F7C5D8", "#9E4674", false],
      ["#1B1126", "#382252", "#0F0916", "#DFC2FF", "#744AA3", false],
      ["#241710", "#4A2F20", "#140D09", "#F7C9A1", "#9C6140", false],
      ["#121F1E", "#24403D", "#091211", "#F7D9DC", "#49827C", false],
      ["#FDF4F6", "#F7E1E7", "#EDCCD5", "#8A3452", "#FFFFFF", true],
    ],
    backdrops: ["emerald_garden", "moroccan_riad", "mughal_jharokha", "stained_glass", "olive_grove"],
    lightBackdrops: ["mughal_jharokha", "white_archway", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "rosette", "sacredMandala", "arabesqueWave", "minimalFrame"],
    particles: ["petals", "bokeh", "fireflies", "goldSparks", "dust"],
    lightEffects: ["prismCaustics", "lanternGlow", "pulseHalo", "horizonDawn", "godRays"],
    depthMotifs: ["petalsSpiral3D", "octagram3D", "archColonnade3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "goldenShimmer", "celestialReveal"],
    borders: ["floralBand", "doubleGold", "cornerOrnament", "doubleArch", "minimalLine"],
  },
  {
    category: "Rivers & Lakes",
    prefixes: ["Mirror", "Turquoise", "Silver", "Still", "Glassy", "Lotus", "Alpine", "Emerald", "Serene", "Crystal"],
    nouns: ["River", "Lake", "Fjord", "Pond", "Channel", "Reflection", "Bend", "Waters", "Basin", "Shore"],
    arabicMotifs: ["أَنْهَار", "مَاء طَهُور", "سَلْسَبِيل", "جَرَيَان", "صَفَاء", "سَكِينَة"],
    moods: ["Reflective", "Still", "Clear", "Meditative", "Peaceful"],
    palettes: [
      ["#071A24", "#10394D", "#030E14", "#BCE8F5", "#2B7A9E", false],
      ["#09211E", "#144740", "#041210", "#CBEFE8", "#2F877B", false],
      ["#0D1B2B", "#1A3759", "#060F1A", "#F2CF88", "#3B6FA6", false],
      ["#121A26", "#26364D", "#090E16", "#D9E6F5", "#4D6C94", false],
      ["#EEF5F7", "#D8E8ED", "#C2DAE2", "#265C6E", "#FFFFFF", true],
    ],
    backdrops: ["ocean_twilight", "moroccan_riad", "mughal_jharokha", "desert_mirage_moon", "emerald_garden"],
    lightBackdrops: ["mughal_jharokha", "ramadan_eid_crescent", "fajr_dome"],
    patterns: ["arabesqueWave", "zellige", "minimalFrame", "crescentHalo", "star8"],
    particles: ["moonDust", "bokeh", "fireflies", "rain", "dust"],
    lightEffects: ["mirroredWater", "crescentBeam", "crescentBeam", "horizonDawn", "pulseHalo"],
    depthMotifs: ["octagram3D", "crescentOrbit3D", "petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "hilalReveal"],
    borders: ["minimalLine", "doubleGold", "archTop", "cornerOrnament", "none"],
  },
  {
    category: "Sunrises & Fajr",
    prefixes: ["Saffron", "Golden", "Rose", "Blessed", "Morning", "First", "Warm", "Radiant", "Amber", "Pure"],
    nouns: ["Fajr", "Dawn", "Sunrise", "Morning", "Glow", "Break", "Light", "Horizon", "Ray", "Awakening"],
    arabicMotifs: ["الْفَجْر", "الصُّبْح", "إِشْرَاق", "نُور", "بَرَكَة", "صَبَاح"],
    moods: ["Hopeful", "Awakening", "Warm", "Blessed", "Fresh"],
    palettes: [
      ["#21141E", "#4A2736", "#140B12", "#FFD280", "#C46D5E", false],
      ["#1D1624", "#402E40", "#110D16", "#F7C88B", "#AD7157", false],
      ["#24190E", "#52351C", "#140E07", "#FFE099", "#C98544", false],
      ["#FCF3E3", "#F5E2C3", "#E8CCA0", "#9E5D1A", "#FFFBF2", true],
      ["#FBF0EB", "#F2D9CE", "#E6BFA8", "#8F3D34", "#FFFDFB", true],
    ],
    backdrops: ["fajr_dome", "ramadan_eid_crescent", "ramadan_suhoor_window", "mughal_jharokha", "sahara_dunes"],
    lightBackdrops: ["fajr_dome", "ramadan_eid_crescent", "white_archway", "mughal_jharokha"],
    patterns: ["star8", "crescentHalo", "arch", "minimalFrame", "rosette"],
    particles: ["goldSparks", "dust", "bokeh", "petals", "moonDust"],
    lightEffects: ["horizonDawn", "godRays", "lanternGlow", "pulseHalo", "prismCaustics"],
    depthMotifs: ["astrolabe3D", "crescentOrbit3D", "archColonnade3D", "petalsSpiral3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "floatingLight", "fadeSerene"],
    borders: ["doubleGold", "archTop", "minimalLine", "doubleArch", "cornerOrnament"],
  },
  {
    category: "Sunsets & Maghrib",
    prefixes: ["Crimson", "Amber", "Copper", "Violet", "Fiery", "Burnt", "Twilight", "Scarlet", "Golden", "Ruby"],
    nouns: ["Maghrib", "Sunset", "Dusk", "Horizon", "Glow", "Ember", "Evening", "Sky", "West", "Ray"],
    arabicMotifs: ["الْمَغْرِب", "الْعَصْر", "شَفَق", "غُرُوب", "تَفَكُّر", "جَمَال"],
    moods: ["Emotional", "Warm", "Reflective", "Dramatic", "Poetic"],
    palettes: [
      ["#260F12", "#521E21", "#140709", "#F7B96A", "#C44D3A", false],
      ["#21121F", "#47213E", "#120912", "#F7C87E", "#A64B6C", false],
      ["#29150B", "#592D15", "#170B05", "#FFCE73", "#CC6B2E", false],
      ["#1D1124", "#402247", "#0F0814", "#F5B88E", "#8F477A", false],
      ["#241410", "#4D281F", "#140B09", "#FAD08C", "#B05A3D", false],
    ],
    backdrops: ["petra_lanterns", "sahara_dunes", "ramadan_iftar_table", "ocean_twilight", "alhambra_arches"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha"],
    patterns: ["crescentHalo", "star12", "arabesqueWave", "arch", "islamicArchDouble"],
    particles: ["goldSparks", "dust", "bokeh", "stars", "petals"],
    lightEffects: ["lanternGlow", "horizonDawn", "godRays", "crescentBeam", "pulseHalo"],
    depthMotifs: ["crescentOrbit3D", "archColonnade3D", "hilalStar3D", "astrolabe3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "ramadanGlow", "fadeSerene"],
    borders: ["doubleGold", "pointedMihrab", "archTop", "doubleArch", "cornerOrnament"],
  },
  {
    category: "Snow & Glaciers",
    prefixes: ["Arctic", "Silver", "Crystal", "Frosted", "Alabaster", "Winter", "Glacial", "Pure", "Diamond", "Silent"],
    nouns: ["Snow", "Frost", "Glacier", "Peak", "Drift", "Icicle", "Tundra", "Flake", "White", "Chill"],
    arabicMotifs: ["الثَّلْج", "الْبَرَد", "طَهَارَة", "صَفَاء", "سُكُون", "نَقَاء"],
    moods: ["Pure", "Crisp", "Silent", "Ethereal", "Calm"],
    palettes: [
      ["#0E1D2B", "#1E3D59", "#070F17", "#E6F4FF", "#4E82AD", false],
      ["#121E29", "#243B52", "#090F16", "#D9EFFF", "#547DA3", false],
      ["#F2F7FA", "#DFECF2", "#C7DDE8", "#2B5673", "#FFFFFF", true],
      ["#EDF3F7", "#D6E3ED", "#BCD0DF", "#314F6B", "#FFFFFF", true],
      ["#0B1821", "#173245", "#050C12", "#F5D78E", "#3D7094", false],
    ],
    backdrops: ["snow_minaret", "white_archway", "ramadan_eid_crescent", "desert_mirage_moon", "ocean_twilight"],
    lightBackdrops: ["white_archway", "ramadan_eid_crescent", "fajr_dome"],
    patterns: ["star12", "octagonStar", "minimalFrame", "sacredMandala", "star8"],
    particles: ["dust", "moonDust", "stars", "bokeh", "rain"],
    lightEffects: ["crescentBeam", "auroraVeil", "pulseHalo", "starBurst", "godRays"],
    depthMotifs: ["astrolabe3D", "octagram3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["floatingLight", "celestialReveal", "fadeSerene", "hilalReveal"],
    borders: ["minimalLine", "starCorners", "doubleGold", "doubleArch", "cornerOrnament"],
  },
  {
    category: "Valleys & Meadows",
    prefixes: ["Kashmir", "Emerald", "Spring", "Sunlit", "Golden", "Green", "Dewy", "Alpine", "Pastoral", "Velvet"],
    nouns: ["Valley", "Meadow", "Glen", "Hillside", "Field", "Pasture", "Plain", "Hollow", "Vista", "Upland"],
    arabicMotifs: ["الْوَادِي", "مُرُوج", "رَبِيع", "خَضِرَات", "نِعَم", "رَحْمَة"],
    moods: ["Joyful", "Open", "Breezy", "Fresh", "Peaceful"],
    palettes: [
      ["#0C2117", "#184730", "#06120C", "#F2CF78", "#3B8F62", false],
      ["#122414", "#244A28", "#09140A", "#E6F0A3", "#4F8F54", false],
      ["#0D2421", "#1B4A44", "#061412", "#D9F7DF", "#388C81", false],
      ["#F2F6ED", "#DCE8D2", "#C6D9B8", "#356134", "#FCFFF7", true],
      ["#1B2112", "#384523", "#0E1209", "#F5DA82", "#758A48", false],
    ],
    backdrops: ["emerald_garden", "olive_grove", "andalusian_cypress", "mughal_jharokha", "fajr_dome"],
    lightBackdrops: ["mughal_jharokha", "madinah_canopy", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "arabesqueWave", "minimalFrame", "rosette", "zellige"],
    particles: ["fireflies", "petals", "dust", "bokeh", "goldSparks"],
    lightEffects: ["godRays", "horizonDawn", "prismCaustics", "pulseHalo", "lanternGlow"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "none3D", "octagram3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "goldenShimmer", "celestialReveal"],
    borders: ["floralBand", "minimalLine", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Moon & Eclipses",
    prefixes: ["Pearl", "Silver", "Full", "Crescent", "Solar", "Shadow", "Luminous", "Velvet", "Sacred", "Halcyon"],
    nouns: ["Moon", "Eclipse", "Halo", "Orb", "Phase", "Beam", "Glow", "Ring", "Disc", "Crescent"],
    arabicMotifs: ["الْقَمَر", "هِلَال", "خُسُوف", "آيَات", "نُور", "قَمَرٌ مُنِير"],
    moods: ["Mystical", "Quiet", "Celestial", "Luminous", "Sacred"],
    palettes: [
      ["#07111F", "#122947", "#030810", "#F0E6CC", "#355C8C", false],
      ["#0B1024", "#1B2652", "#050714", "#F5D07E", "#44589E", false],
      ["#120F21", "#261F47", "#080712", "#E3E8F5", "#564A8C", false],
      ["#0D1C1F", "#1B3B40", "#060F12", "#F2CE84", "#366E78", false],
      ["#080C17", "#152038", "#04060D", "#D9E4F7", "#3A4E7A", false],
    ],
    backdrops: ["desert_mirage_moon", "ramadan_qadr_sky", "crescent_nebula", "ramadan_suhoor_window", "ocean_twilight"],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome"],
    patterns: ["crescentHalo", "crescent", "star12", "sacredMandala", "octagonStar"],
    particles: ["moonDust", "stars", "shootingStars", "dust", "goldSparks"],
    lightEffects: ["crescentEclipse", "crescentBeam", "crescentBeam", "starBurst", "pulseHalo"],
    depthMotifs: ["hilalStar3D", "crescentOrbit3D", "astrolabe3D", "octagram3D"],
    ayatAnims: ["hilalReveal", "celestialReveal", "floatingLight", "ramadanGlow"],
    borders: ["starCorners", "doubleArch", "doubleGold", "pointedMihrab", "minimalLine"],
  },
  {
    category: "Olive & Palm Groves",
    prefixes: ["Blessed", "Madinah", "Ancient", "Sinai", "Sunlit", "Golden", "Green", "Sacred", "Mediterranean", "Peaceful"],
    nouns: ["Olive", "Palm", "Date", "Branch", "Orchard", "Leaf", "Bough", "Shade", "Canopy", "Grove"],
    arabicMotifs: ["الزَّيْتُون", "النَّخْل", "شَجَرَةٌ مُبَارَكَة", "زَيْتُهَا يُضِيء", "بَرَكَة", "رِزْق"],
    moods: ["Blessed", "Warm", "Ancient", "Peaceful", "Rooted"],
    palettes: [
      ["#121C10", "#263B22", "#090F08", "#F2CF78", "#5A7D4A", false],
      ["#192112", "#354526", "#0D1209", "#E8DF9B", "#6F8A4D", false],
      ["#0F1F18", "#1E4032", "#07100C", "#F5D07E", "#3B7A60", false],
      ["#F2F2E8", "#E1E3CE", "#CCCFB0", "#4A5E30", "#FCFCF7", true],
      ["#1C1A10", "#3B3621", "#0F0E08", "#F4CA6E", "#80733F", false],
    ],
    backdrops: ["olive_grove", "madinah_canopy", "emerald_garden", "andalusian_cypress", "ramadan_iftar_table"],
    lightBackdrops: ["madinah_canopy", "white_archway", "mughal_jharokha"],
    patterns: ["floralArabesque", "star8", "rosette", "zellige", "mashrabiya"],
    particles: ["fireflies", "dust", "goldSparks", "petals", "bokeh"],
    lightEffects: ["godRays", "horizonDawn", "lanternGlow", "pulseHalo", "prismCaustics"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "prayerBeads3D", "astrolabe3D"],
    ayatAnims: ["goldenShimmer", "floatingLight", "fadeSerene", "celestialReveal"],
    borders: ["floralBand", "doubleGold", "archTop", "cornerOrnament", "manuscript"],
  },
  {
    category: "Birds & Horizon",
    prefixes: ["White", "Soaring", "Peaceful", "Dawn", "Coastal", "High", "Golden", "Free", "Evening", "Graceful"],
    nouns: ["Dove", "Wings", "Flight", "Flock", "Horizon", "Skyline", "Feather", "Glide", "Journey", "Breeze"],
    arabicMotifs: ["الطَّيْر", "صَافَّات", "سَلَام", "حُرِّيَّة", "رَحْمَة", "تَوَكُّل"],
    moods: ["Free", "Peaceful", "Graceful", "Hopeful", "Airy"],
    palettes: [
      ["#0E1E2E", "#1E3F5E", "#070F1A", "#F2E9D5", "#4375A3", false],
      ["#181A2E", "#31365E", "#0B0D1A", "#F5D084", "#5F68A3", false],
      ["#102429", "#204A54", "#081417", "#FFE6B5", "#418696", false],
      ["#F2F5FA", "#DEE6F2", "#C4D3E8", "#2B4A73", "#FFFFFF", true],
      ["#F9F4EB", "#EBE0CE", "#DACAB0", "#7D5B2B", "#FFFDF8", true],
    ],
    backdrops: ["fajr_dome", "ocean_twilight", "ramadan_eid_crescent", "white_archway", "sahara_dunes"],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome", "white_archway"],
    patterns: ["minimalFrame", "arabesqueWave", "crescentHalo", "arch", "star8"],
    particles: ["dust", "moonDust", "goldSparks", "petals", "bokeh"],
    lightEffects: ["horizonDawn", "godRays", "pulseHalo", "crescentBeam", "auroraVeil"],
    depthMotifs: ["crescentOrbit3D", "petalsSpiral3D", "octagram3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "goldenShimmer"],
    borders: ["minimalLine", "archTop", "doubleGold", "doubleArch", "none"],
  },
  {
    category: "Canyons & Caves",
    prefixes: ["Petra", "Sandstone", "Amber", "Echo", "Sunbeam", "Redrock", "Ancient", "Hidden", "Carved", "Deep"],
    nouns: ["Canyon", "Gorge", "Cave", "Arch", "Cliff", "Chamber", "Passage", "Ravine", "Wall", "Hollow"],
    arabicMotifs: ["الْكَهْف", "رَحْمَةً مِن لَّدُنَّا", "أَصْحَابُ الْكَهْف", "وِقَايَة", "سَكِينَة", "نُور"],
    moods: ["Ancient", "Protective", "Warm", "Epic", "Reflective"],
    palettes: [
      ["#24130D", "#4D261A", "#140A07", "#F7CA74", "#9E533B", false],
      ["#1F110F", "#42231E", "#120908", "#F5BE84", "#8F4A40", false],
      ["#1C1410", "#3D2A21", "#0F0A08", "#F2CE7E", "#875B44", false],
      ["#17131A", "#33283B", "#0C090F", "#F2C57E", "#735882", false],
      ["#F5ECE1", "#E6D5C1", "#D4BCA0", "#7D4424", "#FFFBF5", true],
    ],
    backdrops: ["petra_lanterns", "alhambra_arches", "sahara_dunes", "brass_incense", "desert_crescent"],
    lightBackdrops: ["mughal_jharokha", "fajr_dome"],
    patterns: ["muqarnas", "arch", "islamicArchDouble", "zellige", "kuficGrid"],
    particles: ["dust", "goldSparks", "bokeh", "lanterns", "moonDust"],
    lightEffects: ["godRays", "lanternGlow", "horizonDawn", "pulseHalo", "crescentBeam"],
    depthMotifs: ["archColonnade3D", "fanousCluster3D", "astrolabe3D", "none3D"],
    ayatAnims: ["goldenShimmer", "fadeSerene", "celestialReveal", "ramadanGlow"],
    borders: ["pointedMihrab", "doubleGold", "doubleArch", "cornerOrnament", "manuscript"],
  },
  {
    category: "Mist & Dewdrops",
    prefixes: ["Silver", "Morning", "Blue", "Soft", "Whispered", "Pearl", "Velvet", "Cool", "Dawn", "Silent"],
    nouns: ["Mist", "Dewdrop", "Fog", "Haze", "Pearl", "Vapor", "Breeze", "Whisper", "Veil", "Calm"],
    arabicMotifs: ["النَّدَى", "طُمَأْنِينَة", "سَكِينَة", "رِفْق", "لُطْف", "صَبَاحٌ هَادِئ"],
    moods: ["Ethereal", "Gentle", "Calming", "Dreamy", "Soft"],
    palettes: [
      ["#101D24", "#213B4A", "#080F14", "#D8EFF7", "#487B94", false],
      ["#131E21", "#263D42", "#090F12", "#CCEBE5", "#4D7D75", false],
      ["#161A26", "#2C354D", "#0B0D14", "#E6DCF5", "#5F6E96", false],
      ["#F2F5F5", "#DFE6E6", "#CAD5D6", "#395254", "#FFFFFF", true],
      ["#F4F2EE", "#E3E0D8", "#D0CBBF", "#544E42", "#FFFFFF", true],
    ],
    backdrops: ["rain_mashrabiya", "fajr_dome", "white_archway", "ocean_twilight", "moroccan_riad"],
    lightBackdrops: ["white_archway", "fajr_dome", "ramadan_eid_crescent"],
    patterns: ["minimalFrame", "arabesqueWave", "mashrabiya", "rosette", "floralArabesque"],
    particles: ["dust", "moonDust", "bokeh", "rain", "fireflies"],
    lightEffects: ["crescentBeam", "horizonDawn", "pulseHalo", "auroraVeil", "mirroredWater"],
    depthMotifs: ["none3D", "petalsSpiral3D", "octagram3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "fadeSerene"],
    borders: ["minimalLine", "doubleGold", "cornerOrnament", "archTop", "none"],
  },
];

export function buildQudratiNatureThemes(startIndex: number): IslamicTheme[] {
  const result: IslamicTheme[] = [];
  let idx = startIndex;

  NATURE_BLUEPRINTS.forEach((bp, catIdx) => {
    for (let pi = 0; pi < bp.prefixes.length; pi++) {
      for (let ni = 0; ni < bp.nouns.length; ni++) {
        const localIdx = pi * bp.nouns.length + ni; // 0..99
        const basePalette = bp.palettes[(pi + ni) % bp.palettes.length];
        const [b1, b2, b3, acc, glow, isLight] = basePalette;

        // Deterministic color micro-shifts so all 100 themes per category look genuinely distinct
        const shift = isLight
          ? ((localIdx % 5) - 2) * 3
          : ((localIdx % 7) - 3) * 4;
        const rHue = ((pi * 3 + ni * 2) % 9) - 4;
        const gHue = ((pi * 2 + ni * 4) % 9) - 4;
        const bHue = ((pi * 4 + ni * 1) % 9) - 4;

        const bgStops: [string, string, string] = [
          adjustHueSlightly(adjustHexColor(b1, shift), rHue, gHue, bHue),
          adjustHueSlightly(adjustHexColor(b2, -shift), gHue, bHue, rHue),
          adjustHueSlightly(adjustHexColor(b3, Math.round(shift * 0.6)), bHue, rHue, gHue),
        ];

        const pool = isLight ? bp.lightBackdrops : bp.backdrops;
        const chosenBackdrop = pool[(localIdx + catIdx) % pool.length];
        const gradientAngle = [125, 145, 165, 180, 195, 215, 135, 155][(pi + ni * 2) % 8];
        const glowPos: [number, number] = [
          Number((0.22 + ((pi * 7 + ni * 3) % 56) / 100).toFixed(2)),
          Number((0.16 + ((pi * 3 + ni * 5) % 44) / 100).toFixed(2)),
        ];

        result.push({
          id: `nat-${String(localIdx + catIdx * 100 + 1).padStart(4, "0")}`,
          index: idx,
          name: `${bp.prefixes[pi]} ${bp.nouns[ni]}`,
          arabicMotif: bp.arabicMotifs[localIdx % bp.arabicMotifs.length],
          collection: "Nature & Creation",
          natureCategory: bp.category,
          mood: bp.moods[(pi + ni) % bp.moods.length],
          bgStops,
          gradientAngle,
          radialGlowColor: glow,
          radialGlowPos: glowPos,
          accentColor: acc,
          primaryTextColor: isLight ? "#181C18" : "#F5F3EC",
          secondaryTextColor: isLight ? "#445047" : "#CED4CE",
          pattern: bp.patterns[(pi + ni * 2) % bp.patterns.length],
          patternOpacity: isLight ? 0.11 + (localIdx % 6) * 0.015 : 0.13 + (localIdx % 8) * 0.02,
          patternScale: 0.72 + ((pi * 2 + ni) % 7) * 0.09,
          particles: bp.particles[(pi * 2 + ni) % bp.particles.length],
          borderStyle: bp.borders[(pi + ni * 3) % bp.borders.length],
          fontPair: FONT_PAIRS[(catIdx + pi + ni) % FONT_PAIRS.length],
          isLight,
          suggestedBackdrop: chosenBackdrop,
          lightEffect: bp.lightEffects[(pi + ni) % bp.lightEffects.length],
          depthMotif: bp.depthMotifs[(pi * 2 + ni) % bp.depthMotifs.length],
          recommendedAnimation: bp.ayatAnims[(catIdx + pi + ni) % bp.ayatAnims.length],
        });

        idx += 1;
      }
    }
  });

  return result;
}
