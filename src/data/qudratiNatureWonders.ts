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
import { NATURE_CATEGORIES } from "./qudratiNatureThemes";

export const NATURE_WONDERS_CATEGORIES = [
  "Coral Reefs & Sea Life",
  "Rainbows & Sunlight",
  "Autumn Leaves & Woods",
  "Bamboo & Green Groves",
  "Volcanoes & Basalt",
  "Hot Springs & Geysers",
  "Sandstorms & Amber Sky",
  "Pinecones & Cedar Ridge",
  "Lavender & Wild Herbs",
  "Tulips & Spring Fields",
  "Fireflies & Twilight",
  "Butterflies & Wings",
  "Sunflowers & Harvest",
  "Pomegranate & Fig",
  "Honeycomb & Nectar",
  "Cliffs & Coastal Arches",
  "Icebergs & Frozen Fjords",
  "Nebulae & Deep Galaxies",
  "Lotus Ponds & Mirrors",
  "Dew Webs & Silver Dawn",
] as const;

export type NatureWonderCategory = (typeof NATURE_WONDERS_CATEGORIES)[number];

export const ALL_NATURE_CATEGORIES = [
  ...NATURE_CATEGORIES,
  ...NATURE_WONDERS_CATEGORIES,
] as const;

type PaletteTuple = [string, string, string, string, string, boolean];

interface WonderBlueprint {
  category: NatureWonderCategory;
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

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function shiftHex(hex: string, rShift: number, gShift: number, bShift: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = clampByte(parseInt(clean.slice(0, 2), 16) + rShift);
  const g = clampByte(parseInt(clean.slice(2, 4), 16) + gShift);
  const b = clampByte(parseInt(clean.slice(4, 6), 16) + bShift);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

const FONT_PAIRS: ThemeFontPair[] = ["classic", "editorial", "modern", "kufic"];

const WONDER_BLUEPRINTS: WonderBlueprint[] = [
  {
    category: "Coral Reefs & Sea Life",
    prefixes: ["Turquoise", "Sapphire", "Pearl", "Coral", "Azure", "Abyssal", "Bioluminescent", "Lagoon", "Luminous", "Crystal"],
    nouns: ["Reef", "Atoll", "Lagoon", "Pearl", "Garden", "Current", "Sanctuary", "Shell", "Trench", "Grove"],
    arabicMotifs: ["مَرْجَان", "اللُّؤْلُؤ", "يَخْرُجُ مِنْهُمَا", "بَحْرٌ مَسْجُور", "فَبِأَيِّ آلَاء", "خَلْقُ اللَّه"],
    moods: ["Vibrant", "Luminous", "Wonder-Filled", "Oceanic", "Jewel-Toned"],
    palettes: [
      ["#031824", "#083A52", "#010B12", "#6CF2E6", "#1696A8", false],
      ["#061B2E", "#10406B", "#020E1A", "#FF9E8A", "#2C7DB8", false],
      ["#042124", "#0A4D54", "#021214", "#A6FFE8", "#20999B", false],
      ["#0C162E", "#1B3466", "#050B18", "#FFD18A", "#4A6CC4", false],
      ["#EAF8F7", "#CFEEEC", "#B4E2DF", "#12636D", "#FFFFFF", true],
    ],
    backdrops: ["ocean_twilight", "samarkand_tile", "blue_mosque", "moroccan_riad", "desert_mirage_moon"],
    lightBackdrops: ["ramadan_eid_crescent", "white_archway", "fajr_dome"],
    patterns: ["arabesqueWave", "zellige", "geometricMosaic", "rosette", "sacredMandala"],
    particles: ["bokeh", "fireflies", "moonDust", "goldSparks", "dust"],
    lightEffects: ["prismCaustics", "mirroredWater", "auroraVeil", "pulseHalo", "godRays"],
    depthMotifs: ["octagram3D", "petalsSpiral3D", "crescentOrbit3D", "astrolabe3D"],
    ayatAnims: ["floatingLight", "perspectiveRise", "celestialReveal", "goldenShimmer"],
    borders: ["minimalLine", "doubleGold", "starCorners", "floralBand", "none"],
  },
  {
    category: "Rainbows & Sunlight",
    prefixes: ["Prism", "Iridescent", "Opal", "Sunlit", "Arc", "After-Rain", "Spectral", "Celestial", "Radiant", "Diamond"],
    nouns: ["Rainbow", "Prism", "Beam", "Halo", "Bridge", "Mist", "Spectrum", "Glory", "Sunshower", "Glow"],
    arabicMotifs: ["نُورُ اللَّه", "شُعَاع", "بَهَاء", "آيَاتٌ بَيِّنَات", "رَحْمَة", "سَنَا بَرْقِهِ"],
    moods: ["Uplifting", "Radiant", "Joyful", "Prism-Lit", "Hopeful"],
    palettes: [
      ["#121A2E", "#283963", "#090E1C", "#FFD68A", "#5780C4", false],
      ["#1C142B", "#3B285C", "#0E0A17", "#9BF2E4", "#8A56B8", false],
      ["#142126", "#2B4A54", "#0A1214", "#FFC7A8", "#4AA1A8", false],
      ["#FBF6EE", "#F0E6D8", "#E3D4BE", "#8F5A20", "#FFFFFF", true],
      ["#F0F7FC", "#DAEBF7", "#C2DEF2", "#2C5E8A", "#FFFFFF", true],
    ],
    backdrops: ["stained_glass", "fajr_dome", "rain_mashrabiya", "ramadan_eid_crescent", "mughal_jharokha"],
    lightBackdrops: ["fajr_dome", "ramadan_eid_crescent", "white_archway", "mughal_jharokha"],
    patterns: ["sacredMandala", "rosette", "star12", "arabesqueWave", "minimalFrame"],
    particles: ["goldSparks", "bokeh", "rain", "petals", "moonDust"],
    lightEffects: ["prismCaustics", "godRays", "horizonDawn", "starBurst", "auroraVeil"],
    depthMotifs: ["astrolabe3D", "octagram3D", "petalsSpiral3D", "crescentOrbit3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "perspectiveRise", "floatingLight"],
    borders: ["doubleGold", "doubleArch", "starCorners", "minimalLine", "floralBand"],
  },
  {
    category: "Autumn Leaves & Woods",
    prefixes: ["Crimson", "Amber", "Maple", "Copper", "Russet", "Saffron", "Golden", "Cinnamon", "October", "Velvet"],
    nouns: ["Maple", "Canopy", "Leaf", "Woodland", "Trail", "Foliage", "Orchard", "Clearing", "Avenue", "Breeze"],
    arabicMotifs: ["الْخَرِيف", "وَرَقَة", "تَسَبُّح", "تَغَيُّرُ الْفُصُول", "حِكْمَة", "تَفَكُّر"],
    moods: ["Nostalgic", "Warm", "Cozy", "Reflective", "Golden"],
    palettes: [
      ["#24110B", "#4F2416", "#140906", "#F7C568", "#B84F2A", false],
      ["#26170A", "#543314", "#140C05", "#FFD485", "#BA7429", false],
      ["#210E14", "#471D29", "#12070A", "#F7B977", "#9C3F4D", false],
      ["#1E1A0E", "#42391C", "#0F0D07", "#F5D078", "#967B33", false],
      ["#FAF1E6", "#F0DFCA", "#E3C8A8", "#8C3B1A", "#FFFBF5", true],
    ],
    backdrops: ["petra_lanterns", "alhambra_arches", "olive_grove", "ramadan_iftar_table", "brass_incense"],
    lightBackdrops: ["mughal_jharokha", "fajr_dome"],
    patterns: ["floralArabesque", "rosette", "arch", "star8", "arabesqueWave"],
    particles: ["petals", "goldSparks", "dust", "bokeh", "fireflies"],
    lightEffects: ["horizonDawn", "godRays", "lanternGlow", "incenseWisps", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "prayerBeads3D", "none3D"],
    ayatAnims: ["fadeSerene", "goldenShimmer", "floatingLight", "perspectiveRise"],
    borders: ["floralBand", "doubleGold", "manuscript", "cornerOrnament", "archTop"],
  },
  {
    category: "Bamboo & Green Groves",
    prefixes: ["Jade", "Misty", "Zen", "Emerald", "Silk", "Tall", "Whispering", "Dewy", "Sun-Dappled", "Tranquil"],
    nouns: ["Bamboo", "Stalk", "Grove", "Path", "Shade", "Curtain", "Sanctuary", "Hollow", "Mist", "Breeze"],
    arabicMotifs: ["خُضْرَة", "نَبَات", "سَكِينَة", "طُمَأْنِينَة", "تَنْسِيم", "رَحْمَة"],
    moods: ["Minimal", "Serene", "Meditative", "Fresh", "Grounded"],
    palettes: [
      ["#0B1F16", "#17422E", "#05100B", "#D8F0B4", "#367D59", false],
      ["#10241A", "#224D37", "#07120C", "#E8F2C4", "#4A8A62", false],
      ["#0E211E", "#1D453F", "#061110", "#C4F2E2", "#347D72", false],
      ["#EFF5EC", "#DAE8D5", "#C4D9BC", "#2B5939", "#FBFFF9", true],
      ["#F2F5F0", "#DFE8DB", "#CBD9C5", "#355E42", "#FFFFFF", true],
    ],
    backdrops: ["emerald_garden", "olive_grove", "andalusian_cypress", "rain_mashrabiya", "madinah_canopy"],
    lightBackdrops: ["madinah_canopy", "white_archway", "mughal_jharokha"],
    patterns: ["minimalFrame", "arabesqueWave", "mashrabiya", "floralArabesque", "kuficGrid"],
    particles: ["fireflies", "dust", "bokeh", "rain", "petals"],
    lightEffects: ["sideWindow", "godRays", "horizonDawn", "pulseHalo", "softVignette"],
    depthMotifs: ["archColonnade3D", "petalsSpiral3D", "none3D", "prayerBeads3D"],
    ayatAnims: ["fadeSerene", "floatingLight", "typewriterNoor", "celestialReveal"],
    borders: ["minimalLine", "floralBand", "doubleGold", "cornerOrnament", "none"],
  },
  {
    category: "Volcanoes & Basalt",
    prefixes: ["Obsidian", "Molten", "Basalt", "Magma", "Amber", "Ashen", "Ignited", "Cinder", "Iron", "Blackstone"],
    nouns: ["Caldera", "Peak", "Ember", "Ridge", "Stone", "Crater", "Glow", "Arch", "Column", "Spire"],
    arabicMotifs: ["الْجِبَال", "أَوْتَادًا", "الْقَهَّار", "قُدْرَةُ اللَّه", "تُسَبِّحُ", "عَظَمَة"],
    moods: ["Powerful", "Dramatic", "Awe-Inspiring", "Bold", "Ancient"],
    palettes: [
      ["#1A0D0B", "#3B1B14", "#0D0605", "#FF9A4D", "#C4421A", false],
      ["#171110", "#33221F", "#0A0707", "#FFC26B", "#A64B29", false],
      ["#1C1214", "#3D1E22", "#0D0809", "#FF8C66", "#B33939", false],
      ["#141417", "#292830", "#09090B", "#F5B856", "#8C582B", false],
      ["#21140E", "#4A2717", "#110906", "#FFD07D", "#B86028", false],
    ],
    backdrops: ["petra_lanterns", "brass_incense", "kaaba_night", "sahara_dunes", "ramadan_iftar_table"],
    lightBackdrops: ["fajr_dome"],
    patterns: ["kuficGrid", "muqarnas", "octagonStar", "geometricMosaic", "minimalFrame"],
    particles: ["goldSparks", "dust", "lanterns", "bokeh", "stars"],
    lightEffects: ["iftarEmbers", "lanternGlow", "qadrBurst", "pulseHalo", "horizonDawn"],
    depthMotifs: ["muqarnasTunnel3D", "astrolabe3D", "archColonnade3D", "octagram3D"],
    ayatAnims: ["zoomMajesty", "goldenShimmer", "perspectiveRise", "celestialReveal"],
    borders: ["doubleGold", "pointedMihrab", "starCorners", "minimalLine", "manuscript"],
  },
  {
    category: "Hot Springs & Geysers",
    prefixes: ["Mineral", "Steam", "Sulfur", "Azure", "Emerald", "Thermal", "Geyser", "Sapphire", "Mist", "Warm"],
    nouns: ["Spring", "Pool", "Terrace", "Basin", "Vapor", "Geyser", "Rim", "Lagoon", "Cloud", "Stream"],
    arabicMotifs: ["عَيْنًا", "يَنَابِيع", "مَاءُ الْجَنَّة", "رَحْمَة", "بُرْهَان", "سُبْحَان"],
    moods: ["Steamy", "Restorative", "Exotic", "Calm", "Glowing"],
    palettes: [
      ["#062126", "#0D4752", "#021014", "#7DF5E1", "#1E95A3", false],
      ["#08241E", "#125245", "#04120F", "#F2CE7E", "#2D947E", false],
      ["#0D222B", "#1A4557", "#061117", "#FFD299", "#3B8199", false],
      ["#1A2118", "#354531", "#0C100B", "#B8F2C4", "#5F8F67", false],
      ["#ECF7F7", "#D4ECEE", "#BAE0E3", "#1A6873", "#FFFFFF", true],
    ],
    backdrops: ["moroccan_riad", "ocean_twilight", "rain_mashrabiya", "emerald_garden", "white_archway"],
    lightBackdrops: ["white_archway", "mughal_jharokha", "ramadan_eid_crescent"],
    patterns: ["arabesqueWave", "zellige", "rosette", "crescentHalo", "minimalFrame"],
    particles: ["bokeh", "fireflies", "dust", "moonDust", "rain"],
    lightEffects: ["mirroredWater", "incenseWisps", "prismCaustics", "auroraVeil", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "octagram3D", "none3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "perspectiveRise", "celestialReveal"],
    borders: ["minimalLine", "doubleGold", "archTop", "cornerOrnament", "none"],
  },
  {
    category: "Sandstorms & Amber Sky",
    prefixes: ["Dune", "Sirocco", "Amber", "Terracotta", "Gold", "Saffron", "Ochre", "Copper", "Horizon", "Dust"],
    nouns: ["Wind", "Veil", "Sky", "Swirl", "Desert", "Haze", "Drift", "Tempest", "Crest", "Calm"],
    arabicMotifs: ["الرِّيَاح", "بُشْرًا", "الْمُرْسَلَات", "سَحَابًا ثِقَالًا", "سَبَب", "قُوَّة"],
    moods: ["Epic", "Warm", "Sweeping", "Timeless", "Atmospheric"],
    palettes: [
      ["#24160A", "#4F3116", "#140B05", "#F7C96A", "#B57331", false],
      ["#26140D", "#522C1D", "#140A07", "#FFC085", "#AD5D3B", false],
      ["#1E150F", "#422E21", "#100B08", "#F2D294", "#8C6342", false],
      ["#FAF0DF", "#F0DCB9", "#E3C492", "#8A5319", "#FFFBF2", true],
      ["#F5E9DC", "#E8D2BB", "#D9B896", "#7D4725", "#FFFBF7", true],
    ],
    backdrops: ["sahara_dunes", "desert_crescent", "petra_lanterns", "alhambra_arches", "brass_incense"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha"],
    patterns: ["arabesqueWave", "zellige", "star8", "kuficGrid", "minimalFrame"],
    particles: ["dust", "goldSparks", "moonDust", "bokeh", "stars"],
    lightEffects: ["horizonDawn", "incenseWisps", "godRays", "softVignette", "lanternGlow"],
    depthMotifs: ["archColonnade3D", "astrolabe3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["perspectiveRise", "goldenShimmer", "fadeSerene", "zoomMajesty"],
    borders: ["doubleGold", "archTop", "manuscript", "cornerOrnament", "minimalLine"],
  },
  {
    category: "Pinecones & Cedar Ridge",
    prefixes: ["Lebanon", "Atlas", "Frost", "Alpine", "Timber", "Ancient", "Evergreen", "Silver", "Mountain", "Winter"],
    nouns: ["Cedar", "Pine", "Bough", "Needle", "Ridge", "Cone", "Bark", "Timber", "Hollow", "Slope"],
    arabicMotifs: ["الْأَرْز", "الشَّجَر", "أَصْلُهَا ثَابِت", "فَرْعُهَا فِي السَّمَاء", "بَرَكَة", "ثَبَات"],
    moods: ["Steadfast", "Noble", "Crisp", "Ancient", "Peaceful"],
    palettes: [
      ["#0C1A14", "#183629", "#060D0A", "#E8CC84", "#366952", false],
      ["#121A18", "#243631", "#090D0C", "#D6E8DF", "#4A6E63", false],
      ["#1A1410", "#382A21", "#0D0A08", "#F0CF89", "#785A44", false],
      ["#0E1F1C", "#1E423B", "#07100E", "#C9F0E2", "#3A7D70", false],
      ["#EEF2ED", "#DCE3DA", "#C7D1C4", "#2E4D38", "#FAFCF9", true],
    ],
    backdrops: ["andalusian_cypress", "snow_minaret", "olive_grove", "emerald_garden", "rain_mashrabiya"],
    lightBackdrops: ["white_archway", "fajr_dome", "madinah_canopy"],
    patterns: ["star8", "mashrabiya", "floralArabesque", "minimalFrame", "arch"],
    particles: ["dust", "fireflies", "moonDust", "goldSparks", "bokeh"],
    lightEffects: ["sideWindow", "godRays", "crescentBeam", "softVignette", "horizonDawn"],
    depthMotifs: ["archColonnade3D", "prayerBeads3D", "none3D", "astrolabe3D"],
    ayatAnims: ["fadeSerene", "goldenShimmer", "celestialReveal", "floatingLight"],
    borders: ["doubleGold", "minimalLine", "cornerOrnament", "manuscript", "archTop"],
  },
  {
    category: "Lavender & Wild Herbs",
    prefixes: ["Provence", "Royal", "Twilight", "Velvet", "Aromatic", "Silver", "Violet", "Lilac", "Misty", "Sacred"],
    nouns: ["Lavender", "Thyme", "Sage", "Field", "Row", "Bloom", "Breeze", "Meadow", "Mist", "Horizon"],
    arabicMotifs: ["رَيْحَان", "ذُو الْعَصْف", "طِيب", "سَكِينَة", "رَوْح", "جَنَّةُ نَعِيم"],
    moods: ["Soothing", "Fragrant", "Dreamy", "Soft", "Poetic"],
    palettes: [
      ["#1A102B", "#362159", "#0D0817", "#DFC7FF", "#744FB0", false],
      ["#1D1429", "#3B2954", "#0F0A14", "#F2CEFF", "#7D59A8", false],
      ["#161426", "#2D294F", "#0B0A14", "#F5D99A", "#5C5499", false],
      ["#F5F0FA", "#E6DCF2", "#D5C5E8", "#5A3882", "#FFFFFF", true],
      ["#F2F2F7", "#E1E0ED", "#CCCBE0", "#4A437A", "#FFFFFF", true],
    ],
    backdrops: ["crescent_nebula", "stained_glass", "emerald_garden", "moroccan_riad", "mughal_jharokha"],
    lightBackdrops: ["white_archway", "mughal_jharokha", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "rosette", "arabesqueWave", "minimalFrame", "sacredMandala"],
    particles: ["petals", "moonDust", "bokeh", "fireflies", "dust"],
    lightEffects: ["auroraVeil", "pulseHalo", "horizonDawn", "prismCaustics", "crescentBeam"],
    depthMotifs: ["petalsSpiral3D", "octagram3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "hilalReveal"],
    borders: ["floralBand", "minimalLine", "doubleGold", "cornerOrnament", "doubleArch"],
  },
  {
    category: "Tulips & Spring Fields",
    prefixes: ["Kashmir", "Ottoman", "Ruby", "Saffron", "Velvet", "Imperial", "Blush", "Spring", "Sunlit", "Golden"],
    nouns: ["Tulip", "Garden", "Bed", "Petal", "Valley", "Row", "Bloom", "Festival", "Carpet", "Meadow"],
    arabicMotifs: ["الزُّهُور", "رَبِيع", "جَمَال", "لَطِيف", "بُدِعَت", "نُزْهَة"],
    moods: ["Vibrant", "Celebratory", "Royal", "Fresh", "Joyful"],
    palettes: [
      ["#240E18", "#4D1E34", "#12070C", "#FFD18A", "#B53F6A", false],
      ["#1D1221", "#3D2647", "#0F0912", "#FFA6B8", "#8F4A94", false],
      ["#0F2118", "#204734", "#07120C", "#FFBE99", "#3B8F65", false],
      ["#FDF2F0", "#F7DDD9", "#EDBEB8", "#8F2F3D", "#FFFFFF", true],
      ["#FAF6EB", "#F2E6CC", "#E6D2A8", "#8F5A1A", "#FFFFFF", true],
    ],
    backdrops: ["stained_glass", "emerald_garden", "moroccan_riad", "mughal_jharokha", "alhambra_arches"],
    lightBackdrops: ["mughal_jharokha", "white_archway", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "rosette", "zellige", "islamicArchDouble", "star8"],
    particles: ["petals", "goldSparks", "bokeh", "fireflies", "dust"],
    lightEffects: ["prismCaustics", "godRays", "horizonDawn", "pulseHalo", "lanternGlow"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "octagram3D", "astrolabe3D"],
    ayatAnims: ["floatingLight", "goldenShimmer", "celestialReveal", "perspectiveRise"],
    borders: ["floralBand", "doubleArch", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Fireflies & Twilight",
    prefixes: ["Golden", "Amber", "Silent", "Enchanted", "Summer", "Evening", "Glowing", "Willow", "Midnight", "Soft"],
    nouns: ["Firefly", "Spark", "Meadow", "Twilight", "Lantern", "Glade", "Dusk", "Glow", "Stream", "Night"],
    arabicMotifs: ["النُّور", "مِصْبَاح", "اللَّيْل", "سُكُون", "ذِكْر", "طُمَأْنِينَة"],
    moods: ["Magical", "Intimate", "Quiet", "Glowing", "Serene"],
    palettes: [
      ["#071412", "#0F2E28", "#030A09", "#FFE078", "#2B7A68", false],
      ["#0A1321", "#162A47", "#040912", "#FFD166", "#315B96", false],
      ["#121A10", "#263822", "#080C07", "#F7EA86", "#587D44", false],
      ["#0F1021", "#202347", "#070812", "#FFE299", "#4A5199", false],
      ["#101A1F", "#203642", "#070C0F", "#F5D07E", "#3B6C82", false],
    ],
    backdrops: ["emerald_garden", "andalusian_cypress", "desert_mirage_moon", "ramadan_fanous_street", "moroccan_riad"],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome"],
    patterns: ["star8", "floralArabesque", "mashrabiya", "minimalFrame", "crescentHalo"],
    particles: ["fireflies", "goldSparks", "bokeh", "moonDust", "stars"],
    lightEffects: ["lanternGlow", "pulseHalo", "crescentBeam", "ramadanGarland", "auroraVeil"],
    depthMotifs: ["lanternSwing3D", "fanousCluster3D", "petalsSpiral3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "ramadanGlow", "goldenShimmer", "fadeSerene"],
    borders: ["minimalLine", "starCorners", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Butterflies & Wings",
    prefixes: ["Monarch", "Sapphire", "Emerald", "Golden", "Silk", "Painted", "Iridescent", "Morpho", "Pearl", "Delicate"],
    nouns: ["Wing", "Butterfly", "Flight", "Flutter", "Garden", "Glow", "Breeze", "Dawn", "Petal", "Dance"],
    arabicMotifs: ["الْفَرَاش", "لَطَافَة", "بَدِيعُ السَّمَاوَات", "تَزْيِين", "رِفْق", "جَمَال"],
    moods: ["Graceful", "Airy", "Delicate", "Luminous", "Joyful"],
    palettes: [
      ["#071A2E", "#103963", "#030D17", "#6CE0FF", "#2874B8", false],
      ["#24140A", "#4D2B14", "#120A05", "#FFBF66", "#B86E24", false],
      ["#08211B", "#12473B", "#04100D", "#8CF5D2", "#268C73", false],
      ["#1D1126", "#3D2452", "#0E0814", "#F2BEFF", "#7D48A8", false],
      ["#F5F8FC", "#E1EAF5", "#CAD8EB", "#265285", "#FFFFFF", true],
    ],
    backdrops: ["stained_glass", "emerald_garden", "mughal_jharokha", "ocean_twilight", "olive_grove"],
    lightBackdrops: ["white_archway", "mughal_jharokha", "ramadan_eid_crescent"],
    patterns: ["sacredMandala", "floralArabesque", "rosette", "arabesqueWave", "star12"],
    particles: ["petals", "goldSparks", "fireflies", "bokeh", "moonDust"],
    lightEffects: ["prismCaustics", "godRays", "auroraVeil", "pulseHalo", "horizonDawn"],
    depthMotifs: ["petalsSpiral3D", "octagram3D", "astrolabe3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "perspectiveRise", "celestialReveal", "goldenShimmer"],
    borders: ["floralBand", "minimalLine", "doubleGold", "starCorners", "doubleArch"],
  },
  {
    category: "Sunflowers & Harvest",
    prefixes: ["Golden", "Amber", "Radiant", "Warm", "Saffron", "Honey", "Summer", "Sunlit", "Abundant", "Blessed"],
    nouns: ["Sunflower", "Wheat", "Harvest", "Field", "Grain", "Sheaf", "Sun", "Meadow", "Plain", "Morning"],
    arabicMotifs: ["الرِّزْق", "سُنْبُلَة", "مِائَةُ حَبَّة", "شُكْر", "بَرَكَة", "الْحَمْدُ لِلَّه"],
    moods: ["Grateful", "Abundant", "Warm", "Joyful", "Radiant"],
    palettes: [
      ["#241A08", "#4F3910", "#120D04", "#FFD859", "#B88B1E", false],
      ["#26170A", "#523114", "#140C05", "#FFCF73", "#B06D29", false],
      ["#1F1C0C", "#453D1A", "#0F0E06", "#F7E286", "#8F8236", false],
      ["#FCF6E3", "#F5E6BE", "#E8D196", "#8A6212", "#FFFDF5", true],
      ["#FAF2E1", "#EFE0BC", "#E0CA96", "#7A5415", "#FFFBF2", true],
    ],
    backdrops: ["sahara_dunes", "fajr_dome", "olive_grove", "ramadan_iftar_table", "alhambra_arches"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha", "white_archway"],
    patterns: ["star12", "rosette", "sacredMandala", "star8", "floralArabesque"],
    particles: ["goldSparks", "dust", "bokeh", "petals", "fireflies"],
    lightEffects: ["godRays", "horizonDawn", "starBurst", "lanternGlow", "pulseHalo"],
    depthMotifs: ["astrolabe3D", "octagram3D", "petalsSpiral3D", "prayerBeads3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "zoomMajesty", "floatingLight"],
    borders: ["doubleGold", "floralBand", "manuscript", "cornerOrnament", "archTop"],
  },
  {
    category: "Pomegranate & Fig",
    prefixes: ["Ruby", "Damask", "Sacred", "Garden", "Orchard", "Crimson", "Honeyed", "Ripe", "Velvet", "Blessed"],
    nouns: ["Pomegranate", "Fig", "Bough", "Orchard", "Jewel", "Shade", "Harvest", "Blossom", "Fruit", "Arbor"],
    arabicMotifs: ["التِّين", "الرُّمَّان", "فَاكِهَة", "نَخْلٌ وَرُمَّان", "جَنَّات", "رِزْقٌ حَسَن"],
    moods: ["Rich", "Abundant", "Quranic", "Warm", "Regal"],
    palettes: [
      ["#260C14", "#541A2B", "#14060A", "#F7B58C", "#A82C4A", false],
      ["#1E121A", "#422739", "#0F090D", "#F5CF8E", "#8A476E", false],
      ["#171F12", "#324526", "#0B0F09", "#FFAB9E", "#637D44", false],
      ["#210E0E", "#4A1E1E", "#120707", "#F7CE7E", "#9C3B3B", false],
      ["#FAF0F2", "#F0D8DD", "#E3BBC3", "#7D2336", "#FFFDFD", true],
    ],
    backdrops: ["moroccan_riad", "ramadan_iftar_table", "emerald_garden", "olive_grove", "alhambra_arches"],
    lightBackdrops: ["mughal_jharokha", "white_archway"],
    patterns: ["floralArabesque", "zellige", "rosette", "islamicArchDouble", "minimalFrame"],
    particles: ["petals", "goldSparks", "bokeh", "fireflies", "dust"],
    lightEffects: ["lanternGlow", "godRays", "horizonDawn", "prismCaustics", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "archColonnade3D", "astrolabe3D", "prayerBeads3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "fadeSerene", "ramadanGlow"],
    borders: ["floralBand", "doubleGold", "doubleArch", "pointedMihrab", "manuscript"],
  },
  {
    category: "Honeycomb & Nectar",
    prefixes: ["Amber", "Royal", "Hexagon", "Golden", "Pure", "Nectar", "Sunlit", "Warm", "Wild", "Sacred"],
    nouns: ["Honeycomb", "Honey", "Nectar", "Hive", "Drop", "Cell", "Amber", "Gold", "Bloom", "Elixir"],
    arabicMotifs: ["النَّحْل", "شِفَاءٌ لِلنَّاس", "شَرَابٌ مُخْتَلِف", "عَسَلٌ مُصَفًّى", "بَرَكَة", "آيَة"],
    moods: ["Healing", "Warm", "Geometric", "Golden", "Pure"],
    palettes: [
      ["#241606", "#4F310C", "#120B03", "#FFD459", "#B87C18", false],
      ["#261B0A", "#543B14", "#140E05", "#FFDE8A", "#BA8C2E", false],
      ["#1E160A", "#423015", "#0F0B05", "#F7C363", "#9C7128", false],
      ["#FCF5E6", "#F5E4BF", "#E8CC90", "#8A5A0F", "#FFFDF7", true],
      ["#FAF2DC", "#EFE0B8", "#E0C98F", "#7A5012", "#FFFBF0", true],
    ],
    backdrops: ["brass_incense", "golden_lanterns", "dome_gold_mosaic", "sahara_dunes", "ramadan_iftar_table"],
    lightBackdrops: ["fajr_dome", "mughal_jharokha"],
    patterns: ["geometricMosaic", "zellige", "octagonStar", "star8", "kuficGrid"],
    particles: ["goldSparks", "bokeh", "dust", "fireflies", "lanterns"],
    lightEffects: ["lanternGlow", "godRays", "pulseHalo", "prismCaustics", "iftarEmbers"],
    depthMotifs: ["octagram3D", "astrolabe3D", "fanousCluster3D", "muqarnasTunnel3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "wordByWord", "zoomMajesty"],
    borders: ["doubleGold", "starCorners", "manuscript", "cornerOrnament", "doubleArch"],
  },
  {
    category: "Cliffs & Coastal Arches",
    prefixes: ["Chalk", "Sea-Carved", "Basalt", "Cobalt", "Windy", "Silver", "Emerald", "Golden", "Ancient", "Majestic"],
    nouns: ["Cliff", "Arch", "Stack", "Headland", "Promontory", "Coast", "Edge", "Ledge", "Bay", "Horizon"],
    arabicMotifs: ["الشَّاطِئ", "رَوَاسِي", "صُخُور", "أَمْوَاج", "مُحِيط", "عَظَمَة"],
    moods: ["Dramatic", "Expansive", "Breezy", "Timeless", "Noble"],
    palettes: [
      ["#071A29", "#0F3857", "#030D14", "#DCECF7", "#2B6E9E", false],
      ["#141A21", "#2A3645", "#0A0D11", "#F2CF84", "#546C85", false],
      ["#0C2124", "#1A454C", "#061112", "#B5E8EB", "#36808A", false],
      ["#EEF3F7", "#DAE4ED", "#C2D2E0", "#2A4A6B", "#FFFFFF", true],
      ["#1E1914", "#403429", "#0F0C0A", "#F5D08A", "#8A7154", false],
    ],
    backdrops: ["ocean_twilight", "desert_mirage_moon", "snow_minaret", "petra_lanterns", "white_archway"],
    lightBackdrops: ["white_archway", "fajr_dome", "ramadan_eid_crescent"],
    patterns: ["arch", "islamicArchDouble", "arabesqueWave", "minimalFrame", "star8"],
    particles: ["dust", "moonDust", "rain", "bokeh", "stars"],
    lightEffects: ["horizonDawn", "mirroredWater", "godRays", "crescentBeam", "sideWindow"],
    depthMotifs: ["archColonnade3D", "crescentOrbit3D", "none3D", "astrolabe3D"],
    ayatAnims: ["perspectiveRise", "celestialReveal", "fadeSerene", "goldenShimmer"],
    borders: ["archTop", "doubleArch", "minimalLine", "doubleGold", "cornerOrnament"],
  },
  {
    category: "Icebergs & Frozen Fjords",
    prefixes: ["Glacial", "Polar", "Crystal", "Sapphire", "Arctic", "Frozen", "Cobalt", "Alabaster", "Diamond", "Northern"],
    nouns: ["Iceberg", "Fjord", "Drift", "Spire", "Mirror", "Shelf", "Cavern", "Frost", "Bay", "Horizon"],
    arabicMotifs: ["الْجَلِيد", "نَقَاء", "صَفَاء", "سُكُون", "بَهَاء", "خَالِقُ كُلِّ شَيْء"],
    moods: ["Pure", "Crisp", "Silent", "Sculptural", "Ethereal"],
    palettes: [
      ["#05192B", "#0B375E", "#020C14", "#9CE4FF", "#2278B8", false],
      ["#091F2E", "#134261", "#041017", "#D9F5FF", "#3484B3", false],
      ["#0B1A26", "#16354D", "#050D14", "#E6F4FF", "#3F7399", false],
      ["#ECF6FA", "#D2E8F2", "#B5D6E6", "#1E5273", "#FFFFFF", true],
      ["#F2F8FC", "#DCECF5", "#C2DDEC", "#28587A", "#FFFFFF", true],
    ],
    backdrops: ["snow_minaret", "ocean_twilight", "white_archway", "ramadan_eid_crescent", "blue_mosque"],
    lightBackdrops: ["white_archway", "ramadan_eid_crescent", "fajr_dome"],
    patterns: ["octagonStar", "star12", "sacredMandala", "geometricMosaic", "minimalFrame"],
    particles: ["moonDust", "dust", "stars", "bokeh", "rain"],
    lightEffects: ["auroraVeil", "prismCaustics", "crescentBeam", "mirroredWater", "starBurst"],
    depthMotifs: ["astrolabe3D", "octagram3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["celestialReveal", "floatingLight", "fadeSerene", "hilalReveal"],
    borders: ["minimalLine", "starCorners", "doubleGold", "doubleArch", "none"],
  },
  {
    category: "Nebulae & Deep Galaxies",
    prefixes: ["Carina", "Andromeda", "Emerald", "Orion", "Celestial", "Violet", "Deep", "Golden", "Cosmic", "Infinite"],
    nouns: ["Nebula", "Galaxy", "Cluster", "Void", "Spiral", "Expanse", "Stardust", "Ring", "Veil", "Cosmos"],
    arabicMotifs: ["الْكَوْن", "السَّمَاء ذَاتُ الْحُبُك", "وَإِنَّا لَمُوسِعُون", "مَجَرَّة", "سُبْحَانَ الْخَالِق", "مَصَابِيح"],
    moods: ["Infinite", "Cosmic", "Awe-Inspiring", "Deep", "Majestic"],
    palettes: [
      ["#07081C", "#131645", "#03030D", "#F5D284", "#4D46A8", false],
      ["#0A1024", "#182959", "#040712", "#84E6FF", "#3A64B8", false],
      ["#120821", "#2B134F", "#080310", "#F7AEFF", "#7D3BB0", false],
      ["#04171A", "#0A363D", "#020B0D", "#8CF7D4", "#248C82", false],
      ["#170D1F", "#361D4A", "#0B060F", "#FFD099", "#874B8F", false],
    ],
    backdrops: ["crescent_nebula", "ramadan_qadr_sky", "kaaba_night", "desert_mirage_moon", "blue_mosque"],
    lightBackdrops: ["ramadan_eid_crescent"],
    patterns: ["sacredMandala", "star12", "crescentHalo", "octagonStar", "star8"],
    particles: ["shootingStars", "stars", "moonDust", "goldSparks", "fireflies"],
    lightEffects: ["starBurst", "qadrBurst", "auroraVeil", "crescentEclipse", "prismCaustics"],
    depthMotifs: ["astrolabe3D", "hilalStar3D", "octagram3D", "crescentOrbit3D"],
    ayatAnims: ["zoomMajesty", "celestialReveal", "hilalReveal", "goldenShimmer"],
    borders: ["starCorners", "doubleGold", "minimalLine", "pointedMihrab", "doubleArch"],
  },
  {
    category: "Lotus Ponds & Mirrors",
    prefixes: ["Blush", "Jade", "Still", "Dawn", "Pearl", "Sacred", "Velvet", "Emerald", "Dewy", "Silver"],
    nouns: ["Lotus", "Pond", "Lily", "Mirror", "Ripple", "Bloom", "Pool", "Pad", "Reflection", "Sanctuary"],
    arabicMotifs: ["صَفَاء", "مِرْآة", "سَكِينَة", "زَهْرَة", "نَقَاء", "رَوْضَة"],
    moods: ["Meditative", "Pure", "Tranquil", "Graceful", "Still"],
    palettes: [
      ["#071E1B", "#10423B", "#030F0D", "#FFD1E0", "#29857A", false],
      ["#0A1F24", "#15424D", "#040F12", "#F7DCE6", "#357D8F", false],
      ["#121A26", "#253652", "#090D14", "#F7C5D8", "#4B6999", false],
      ["#FBF2F5", "#F2DCE4", "#E6C1CF", "#7D304D", "#FFFFFF", true],
      ["#EEF6F4", "#D8EAE6", "#BFDBD5", "#245C52", "#FFFFFF", true],
    ],
    backdrops: ["moroccan_riad", "emerald_garden", "mughal_jharokha", "ocean_twilight", "ramadan_eid_crescent"],
    lightBackdrops: ["mughal_jharokha", "white_archway", "ramadan_eid_crescent"],
    patterns: ["rosette", "floralArabesque", "sacredMandala", "arabesqueWave", "minimalFrame"],
    particles: ["petals", "bokeh", "fireflies", "moonDust", "dust"],
    lightEffects: ["mirroredWater", "pulseHalo", "horizonDawn", "prismCaustics", "crescentBeam"],
    depthMotifs: ["petalsSpiral3D", "octagram3D", "none3D", "crescentOrbit3D"],
    ayatAnims: ["fadeSerene", "floatingLight", "celestialReveal", "perspectiveRise"],
    borders: ["floralBand", "minimalLine", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Dew Webs & Silver Dawn",
    prefixes: ["Silver", "Silk", "Pearl", "Morning", "Gossamer", "Crystalline", "Diamond", "Quiet", "Cool", "First"],
    nouns: ["Dew", "Thread", "Bead", "Web", "Lace", "Sparkle", "Veil", "Glint", "Drop", "Dawn"],
    arabicMotifs: ["النَّدَى", "لُؤْلُؤ", "لُطْف", "دِقَّةُ الصُّنْع", "سُبْحَان", "فَجْر"],
    moods: ["Delicate", "Pure", "Intricate", "Calm", "Luminous"],
    palettes: [
      ["#0F1A24", "#1F364A", "#070D12", "#E3F2FA", "#4A7599", false],
      ["#121E1F", "#243D40", "#090F10", "#D9F5F0", "#4A7D7B", false],
      ["#181A26", "#31354D", "#0B0D14", "#EDE6FA", "#646B99", false],
      ["#F2F5F7", "#E0E7EB", "#CCD6DC", "#344E5C", "#FFFFFF", true],
      ["#F7F5F2", "#E8E4DE", "#D6CFC5", "#544C40", "#FFFFFF", true],
    ],
    backdrops: ["rain_mashrabiya", "white_archway", "fajr_dome", "mughal_jharokha", "ocean_twilight"],
    lightBackdrops: ["white_archway", "fajr_dome", "ramadan_eid_crescent"],
    patterns: ["sacredMandala", "mashrabiya", "minimalFrame", "star12", "rosette"],
    particles: ["moonDust", "bokeh", "dust", "rain", "goldSparks"],
    lightEffects: ["sideWindow", "prismCaustics", "crescentBeam", "horizonDawn", "pulseHalo"],
    depthMotifs: ["astrolabe3D", "octagram3D", "none3D", "petalsSpiral3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "typewriterNoor", "celestialReveal"],
    borders: ["minimalLine", "starCorners", "doubleGold", "cornerOrnament", "none"],
  },
];

export function buildQudratiNatureWonders(startIndex: number): IslamicTheme[] {
  const result: IslamicTheme[] = [];
  let idx = startIndex;

  WONDER_BLUEPRINTS.forEach((bp, catIdx) => {
    for (let pi = 0; pi < bp.prefixes.length; pi++) {
      for (let ni = 0; ni < bp.nouns.length; ni++) {
        const localIdx = pi * bp.nouns.length + ni; // 0..99
        const basePalette = bp.palettes[(pi * 2 + ni) % bp.palettes.length];
        const [b1, b2, b3, acc, glow, isLight] = basePalette;

        // Distinct deterministic color drift across all 100 variants per category
        const rD = ((pi * 5 + ni * 3 + catIdx) % 13) - 6;
        const gD = ((pi * 3 + ni * 6 + catIdx) % 13) - 6;
        const bD = ((pi * 6 + ni * 2 + catIdx) % 13) - 6;
        const scale = isLight ? 1 : 1.4;

        const bgStops: [string, string, string] = [
          shiftHex(b1, rD * scale, gD * scale, bD * scale),
          shiftHex(b2, -rD * scale, gD * scale * 0.8, -bD * scale),
          shiftHex(b3, bD * scale * 0.6, rD * scale * 0.5, gD * scale * 0.6),
        ];

        const pool = isLight ? bp.lightBackdrops : bp.backdrops;
        const chosenBackdrop = pool[(localIdx + catIdx * 2) % pool.length];
        const gradientAngle = [120, 138, 152, 168, 184, 198, 212, 226][(pi + ni * 3 + catIdx) % 8];
        const glowPos: [number, number] = [
          Number((0.18 + ((pi * 9 + ni * 4 + catIdx) % 64) / 100).toFixed(2)),
          Number((0.14 + ((pi * 4 + ni * 7 + catIdx) % 52) / 100).toFixed(2)),
        ];

        result.push({
          id: `nat-${String(2000 + catIdx * 100 + localIdx + 1).padStart(4, "0")}`,
          index: idx,
          name: `${bp.prefixes[pi]} ${bp.nouns[ni]}`,
          arabicMotif: bp.arabicMotifs[(localIdx + catIdx) % bp.arabicMotifs.length],
          collection: "Nature & Creation",
          natureCategory: bp.category,
          mood: bp.moods[(pi + ni + catIdx) % bp.moods.length],
          bgStops,
          gradientAngle,
          radialGlowColor: glow,
          radialGlowPos: glowPos,
          accentColor: acc,
          primaryTextColor: isLight ? "#181C19" : "#F6F4ED",
          secondaryTextColor: isLight ? "#445047" : "#D2D7D1",
          pattern: bp.patterns[(pi * 3 + ni) % bp.patterns.length],
          patternOpacity: isLight ? 0.1 + (localIdx % 6) * 0.015 : 0.14 + (localIdx % 7) * 0.02,
          patternScale: 0.7 + ((pi * 3 + ni) % 8) * 0.085,
          particles: bp.particles[(pi + ni * 2) % bp.particles.length],
          borderStyle: bp.borders[(pi * 2 + ni * 3) % bp.borders.length],
          fontPair: FONT_PAIRS[(catIdx + pi + ni * 2) % FONT_PAIRS.length],
          isLight,
          suggestedBackdrop: chosenBackdrop,
          lightEffect: bp.lightEffects[(pi * 2 + ni) % bp.lightEffects.length],
          depthMotif: bp.depthMotifs[(pi + ni * 3) % bp.depthMotifs.length],
          recommendedAnimation: bp.ayatAnims[(catIdx + pi * 2 + ni) % bp.ayatAnims.length],
        });

        idx += 1;
      }
    }
  });

  return result;
}
