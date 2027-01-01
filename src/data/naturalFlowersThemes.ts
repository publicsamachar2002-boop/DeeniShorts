import {
  AyatAnimation,
  BorderStyle,
  DepthMotifType,
  IslamicTheme,
  LightEffectType,
  ParticleType,
  PatternType,
  ThemeFontPair,
} from "../types";

export const FLOWERS_LANDSCAPE_CATEGORIES = [
  "Waterfalls & Cascades",
  "Misty Mountains & Peaks",
  "Rivers & Crystal Streams",
  "Roses & Royal Gardens",
  "Cherry Blossoms & Spring",
  "Lotus Ponds & Lilies",
  "Sunflowers & Meadows",
  "Lavender & Purple Fields",
  "Jasmine & White Blooms",
  "Tulips & Rainbow Valleys",
  "Wildflowers & Hills",
  "Lakes & Reflections",
  "Snow Peaks & Pines",
  "Rainforest & Moss Falls",
  "Sunset Valleys & Rivers",
  "Moonlit Mountains",
  "Orchids & Morning Dew",
  "Daisy & Spring Brooks",
  "Marigold & Terraces",
  "Emerald Fjords & Mist",
] as const;

export type FloralLandscapeCategory = (typeof FLOWERS_LANDSCAPE_CATEGORIES)[number];

type PaletteTuple = [string, string, string, string, string, boolean];

interface FloralBlueprint {
  category: FloralLandscapeCategory;
  prefixes: string[]; // 20 prefixes
  nouns: string[]; // 10 nouns => 20 x 10 = 200 unique themes per category (20 x 200 = 4,000 exact)
  arabicMotifs: string[];
  moods: string[];
  palettes: PaletteTuple[];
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

const FLORAL_BLUEPRINTS: FloralBlueprint[] = [
  {
    category: "Waterfalls & Cascades",
    prefixes: ["Crystal", "Misty", "Emerald", "Silver", "Azure", "Thunder", "Silk", "Rainbow", "Hidden", "Canyon", "Mossy", "Whispering", "Turquoise", "Golden", "Moonlit", "Starlit", "Alpine", "Jade", "Velvet", "Sacred"],
    nouns: ["Waterfall", "Cascade", "Falls", "Plunge", "Gorge", "Rapids", "Veil", "Spring", "Tiers", "Pool"],
    arabicMotifs: ["وَأَنزَلَ مَاءً", "جَنَّاتٌ تَجْرِي", "عَيْنًا سَلْسَبِيلًا", "فَبِأَيِّ آلَاء", "رَحْمَةُ اللَّه", "سُبْحَانَ اللَّه"],
    moods: ["Refreshing", "Pure", "Majestic", "Flowing", "Peaceful"],
    palettes: [
      ["#051D26", "#0E485B", "#021017", "#7EE8F5", "#1D9CB0", false],
      ["#06211F", "#12524C", "#031312", "#88F5DC", "#1CA692", false],
      ["#081B2C", "#163F66", "#040E18", "#9DD4FF", "#2F78B8", false],
      ["#0A2218", "#1B4E38", "#05140E", "#A3F5B8", "#349464", false],
      ["#EAF8F9", "#CBEBEF", "#B0DCE3", "#0E6B7A", "#FFFFFF", true],
    ],
    patterns: ["waterfallCascade", "flowingRiver", "mountainPeaks", "valleySunrise"],
    particles: ["rain", "bokeh", "fireflies", "moonDust", "dust"],
    lightEffects: ["prismCaustics", "mirroredWater", "godRays", "auroraVeil", "softVignette"],
    depthMotifs: ["none3D", "petalsSpiral3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "celestialReveal", "fadeSerene", "goldenShimmer"],
    borders: ["minimalLine", "floralBand", "doubleGold", "cornerOrnament", "none"],
  },
  {
    category: "Misty Mountains & Peaks",
    prefixes: ["Cloud", "Summit", "Alpine", "Emerald", "Cedar", "Granite", "Dawn", "Twilight", "Amber", "Silver", "Indigo", "Silent", "Highland", "Sacred", "Glacier", "Frost", "Golden", "Ridge", "Horizon", "Serene"],
    nouns: ["Peak", "Mountain", "Ridge", "Summit", "Valley", "Pass", "Range", "Crag", "Slope", "Mist"],
    arabicMotifs: ["وَالْجِبَالَ أَوْتَادًا", "الْجِبَالُ الرَّوَاسِي", "خَلْقُ اللَّه", "سُبْحَانَ الْخَالِق", "الْعَظِيم", "تَبَارَكَ اللَّه"],
    moods: ["Majestic", "Steadfast", "Calm", "Elevated", "Breathing"],
    palettes: [
      ["#0B1622", "#1E3852", "#060D14", "#B8D9F8", "#3B6B99", false],
      ["#101A19", "#243D39", "#080E0D", "#C8E8D4", "#3E6E64", false],
      ["#1A1526", "#352B4D", "#0E0B16", "#F0CFA4", "#6B5294", false],
      ["#1C1814", "#3B3128", "#0F0C0A", "#F7D388", "#8A6A47", false],
      ["#EEF3F7", "#D5E1EC", "#BCCDDD", "#2C4D6E", "#FFFFFF", true],
    ],
    patterns: ["mountainPeaks", "valleySunrise", "waterfallCascade", "flowingRiver"],
    particles: ["dust", "moonDust", "stars", "bokeh", "fireflies"],
    lightEffects: ["horizonDawn", "godRays", "auroraVeil", "softVignette", "sideWindow"],
    depthMotifs: ["none3D", "crescentOrbit3D", "astrolabe3D"],
    ayatAnims: ["celestialReveal", "zoomMajesty", "fadeSerene", "goldenShimmer"],
    borders: ["minimalLine", "doubleGold", "starCorners", "none", "cornerOrnament"],
  },
  {
    category: "Rivers & Crystal Streams",
    prefixes: ["Crystal", "Emerald", "Silver", "Jade", "Winding", "Golden", "Azure", "Tranquil", "Pebble", "Whispering", "Pure", "Dewy", "Serene", "Sunlit", "Moonlit", "Luminous", "Spring", "Calm", "Flowing", "Deep"],
    nouns: ["River", "Stream", "Brook", "Creek", "Current", "Bend", "Bank", "Waterway", "Tributary", "Pool"],
    arabicMotifs: ["تَجْرِي مِن تَحْتِهَا", "الْأَنْهَارُ", "مَاءً طَهُورًا", "نِعْمَةُ اللَّه", "شُكْرًا لِلَّه", "سُبْحَانَ اللَّه"],
    moods: ["Soothing", "Gentle", "Clear", "Meditative", "Alive"],
    palettes: [
      ["#051D22", "#0F454F", "#021014", "#7DF0E2", "#1C939E", false],
      ["#082118", "#164A37", "#04120D", "#9FF0C0", "#2A8F6B", false],
      ["#0A192A", "#193A5C", "#050D17", "#A8DCFF", "#3472B0", false],
      ["#122026", "#27434F", "#091114", "#F2D59B", "#4B7F94", false],
      ["#E8F6F4", "#C9E9E4", "#A9DAD3", "#0D6A68", "#FFFFFF", true],
    ],
    patterns: ["flowingRiver", "waterfallCascade", "lotusPond", "valleySunrise"],
    particles: ["fireflies", "bokeh", "rain", "dust", "moonDust"],
    lightEffects: ["mirroredWater", "prismCaustics", "godRays", "horizonDawn", "softVignette"],
    depthMotifs: ["none3D", "petalsSpiral3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "wordByWord"],
    borders: ["minimalLine", "floralBand", "doubleGold", "none"],
  },
  {
    category: "Roses & Royal Gardens",
    prefixes: ["Crimson", "Damask", "Velvet", "Blush", "Golden", "Ruby", "Dewy", "Ivory", "Persian", "Royal", "Silken", "Fragrant", "Coral", "Scarlet", "Rosewater", "Twilight", "Dawn", "Pearl", "Garden", "Wild"],
    nouns: ["Rose", "Garden", "Petal", "Bower", "Vine", "Trellis", "Bouquet", "Bloom", "Attar", "Arbor"],
    arabicMotifs: ["وَرْدَةً كَالدِّهَان", "جَنَّةِ النَّعِيم", "رَوْحٌ وَرَيْحَان", "لَطِيفٌ خَبِير", "جَمِيلٌ يُحِبُّ", "رَحْمَة"],
    moods: ["Romantic", "Elegant", "Fragrant", "Tender", "Royal"],
    palettes: [
      ["#240A14", "#52162D", "#12040A", "#FFA6BD", "#9E2B57", false],
      ["#291012", "#5C2126", "#160708", "#FFC2A8", "#A33E46", false],
      ["#1E0D1F", "#451D47", "#0F0610", "#F5B8E4", "#853A8A", false],
      ["#1C1214", "#40262C", "#0E090A", "#F2CF88", "#8A5660", false],
      ["#FDF0F3", "#F5D7DE", "#EAC0CB", "#8A2444", "#FFFFFF", true],
    ],
    patterns: ["roseGarden", "bloomingFlowers", "cherryBlossom", "lotusPond"],
    particles: ["petals", "goldSparks", "bokeh", "fireflies", "dust"],
    lightEffects: ["godRays", "pulseHalo", "horizonDawn", "softVignette", "auroraVeil"],
    depthMotifs: ["petalsSpiral3D", "none3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "goldenShimmer", "celestialReveal", "fadeSerene"],
    borders: ["floralBand", "doubleGold", "cornerOrnament", "minimalLine"],
  },
  {
    category: "Cherry Blossoms & Spring",
    prefixes: ["Sakura", "Spring", "Blush", "Pink", "Dawn", "Petal", "Breeze", "Silk", "Cloud", "Morning", "Soft", "Japanese", "Pearl", "Misty", "Sunlit", "Golden", "Dreamy", "Delicate", "Pure", "Glowing"],
    nouns: ["Blossom", "Sakura", "Bough", "Branch", "Grove", "Petal", "Canopy", "Garden", "Rain", "Breeze"],
    arabicMotifs: ["أَزْهَار", "فَسُبْحَانَ اللَّه", "رَحْمَةُ اللَّه", "نَسِيمُ الْفَجْر", "الْجَمَال", "لُطْفُ اللَّه"],
    moods: ["Delicate", "Fresh", "Dreamy", "Hopeful", "Airy"],
    palettes: [
      ["#24111D", "#4F2440", "#130810", "#FFC2DA", "#9E4C7D", false],
      ["#1A1424", "#3B2C52", "#0D0A14", "#F5B8E0", "#735599", false],
      ["#211419", "#4A2B36", "#11090C", "#FFD6C4", "#91556A", false],
      ["#161D22", "#31424D", "#0B0F12", "#FFC7DA", "#5C798C", false],
      ["#FFF2F6", "#F7DAE4", "#EFC2D2", "#993B60", "#FFFFFF", true],
    ],
    patterns: ["cherryBlossom", "bloomingFlowers", "roseGarden", "valleySunrise"],
    particles: ["petals", "bokeh", "moonDust", "fireflies", "dust"],
    lightEffects: ["horizonDawn", "godRays", "auroraVeil", "softVignette", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "typewriterNoor"],
    borders: ["floralBand", "minimalLine", "cornerOrnament", "none"],
  },
  {
    category: "Lotus Ponds & Lilies",
    prefixes: ["Sacred", "Mirror", "Jade", "Pink", "White", "Golden", "Twilight", "Dawn", "Dewy", "Serene", "Emerald", "Quiet", "Moonlit", "Glass", "Silver", "Pure", "Calm", "Floating", "Velvet", "Luminous"],
    nouns: ["Lotus", "Lily", "Pond", "Reflection", "Blossom", "Pad", "Ripple", "Lagoon", "Pool", "Mirror"],
    arabicMotifs: ["طُهُورًا", "سَكِينَة", "نُورٌ عَلَى نُور", "قَلْبٌ سَلِيم", "السَّلَام", "سُبْحَانَ اللَّه"],
    moods: ["Pure", "Still", "Reflective", "Zen", "Blessed"],
    palettes: [
      ["#071E1D", "#124240", "#031010", "#F7B5CC", "#1F807A", false],
      ["#0B1A24", "#1B3B50", "#050D12", "#E6B8F2", "#31698A", false],
      ["#0A2116", "#1A4A33", "#05120C", "#FFD6B0", "#2F8A61", false],
      ["#141926", "#2C3754", "#0A0C14", "#F2D28C", "#526699", false],
      ["#ECF7F5", "#D1EBE6", "#B6DDD6", "#16615A", "#FFFFFF", true],
    ],
    patterns: ["lotusPond", "flowingRiver", "bloomingFlowers", "roseGarden"],
    particles: ["petals", "fireflies", "bokeh", "moonDust", "dust"],
    lightEffects: ["mirroredWater", "prismCaustics", "pulseHalo", "horizonDawn", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "goldenShimmer"],
    borders: ["floralBand", "minimalLine", "doubleGold", "cornerOrnament"],
  },
  {
    category: "Sunflowers & Meadows",
    prefixes: ["Golden", "Sunlit", "Amber", "Honey", "Summer", "Warm", "Radiant", "Morning", "Bright", "Harvest", "Saffron", "Breezy", "Emerald", "Meadow", "Sweet", "Sunburst", "Velvet", "Joyful", "Rolling", "Pure"],
    nouns: ["Sunflower", "Meadow", "Field", "Blossom", "Petal", "Hill", "Ray", "Garden", "Gold", "Bloom"],
    arabicMotifs: ["وَالشَّمْسِ وَضُحَاهَا", "نُورُ السَّمَاوَات", "رِزْقُ اللَّه", "شُكْرًا", "الْحَمْدُ لِلَّه", "رَحْمَة"],
    moods: ["Sunny", "Joyful", "Warm", "Grateful", "Vibrant"],
    palettes: [
      ["#211706", "#4D350B", "#110B03", "#FFD859", "#B57E1A", false],
      ["#181F0B", "#364718", "#0C1005", "#FFE06B", "#6F8A2E", false],
      ["#24140A", "#522C16", "#130A05", "#FFCA70", "#B05D2E", false],
      ["#142118", "#2B4A35", "#0A110C", "#F7D96A", "#49855C", false],
      ["#FEF9E8", "#F7ECBE", "#EEDB94", "#8A5E08", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "valleySunrise", "roseGarden", "mountainPeaks"],
    particles: ["goldSparks", "petals", "dust", "bokeh", "fireflies"],
    lightEffects: ["godRays", "horizonDawn", "pulseHalo", "auroraVeil", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "floatingLight", "zoomMajesty"],
    borders: ["floralBand", "doubleGold", "minimalLine", "cornerOrnament"],
  },
  {
    category: "Lavender & Purple Fields",
    prefixes: ["Violet", "Amethyst", "Lavender", "Twilight", "Lilac", "Dusk", "Royal", "Misty", "Fragrant", "Velvet", "Iris", "Plum", "Heather", "Evening", "Dreamy", "Soft", "Silver", "Indigo", "Calm", "Pure"],
    nouns: ["Lavender", "Field", "Row", "Valley", "Breeze", "Mist", "Bloom", "Meadow", "Sprig", "Horizon"],
    arabicMotifs: ["سَكِينَة", "اللَّطِيف", "سُبْحَانَ اللَّه", "رَاحَةُ الْقَلْب", "بِذِكْرِ اللَّه", "هُدًى"],
    moods: ["Calming", "Dreamy", "Fragrant", "Twilight", "Soothing"],
    palettes: [
      ["#180E29", "#35205C", "#0C0716", "#D9B8FF", "#6E46B5", false],
      ["#1E122B", "#42275E", "#0F0817", "#EAB8FA", "#824DBA", false],
      ["#11122B", "#26285E", "#080917", "#C2C9FF", "#4E52A8", false],
      ["#201324", "#472952", "#100913", "#F0C4EB", "#8A519E", false],
      ["#F4EFFB", "#E2D6F5", "#CEBBEA", "#5A368A", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "valleySunrise", "cherryBlossom", "flowingRiver"],
    particles: ["petals", "moonDust", "fireflies", "bokeh", "dust"],
    lightEffects: ["auroraVeil", "horizonDawn", "godRays", "pulseHalo", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "goldenShimmer"],
    borders: ["floralBand", "minimalLine", "doubleGold", "cornerOrnament"],
  },
  {
    category: "Jasmine & White Blooms",
    prefixes: ["Ivory", "Pearl", "Jasmine", "Snow", "Moonlit", "Pure", "Silver", "Dewy", "Silk", "Fragrant", "Star", "Night", "Garden", "White", "Cloud", "Angel", "Soft", "Sacred", "Velvet", "Luminous"],
    nouns: ["Jasmine", "Blossom", "Garland", "Petal", "Vine", "Bower", "Bloom", "Star", "Night", "Garden"],
    arabicMotifs: ["نُورٌ عَلَى نُور", "رَوْحٌ وَرَيْحَان", "السَّلَام", "طَيِّبَة", "رَحْمَة", "سُبْحَانَ اللَّه"],
    moods: ["Pure", "Fragrant", "Peaceful", "Elegant", "Luminous"],
    palettes: [
      ["#0C1816", "#1D3833", "#060D0B", "#FFF6DE", "#3A6E63", false],
      ["#0F1722", "#22354D", "#080C12", "#F5F2E4", "#42628A", false],
      ["#141A18", "#2B3834", "#0A0D0C", "#F2E9CF", "#526B63", false],
      ["#131521", "#2B2F4A", "#090A12", "#F8F0DA", "#515887", false],
      ["#F8F9F6", "#EAECE5", "#D8DCD2", "#2E4A3E", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "cherryBlossom", "lotusPond", "roseGarden"],
    particles: ["petals", "moonDust", "fireflies", "bokeh", "dust"],
    lightEffects: ["pulseHalo", "auroraVeil", "softVignette", "godRays", "crescentBeam"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["fadeSerene", "floatingLight", "celestialReveal", "typewriterNoor"],
    borders: ["minimalLine", "floralBand", "doubleGold", "cornerOrnament"],
  },
  {
    category: "Tulips & Rainbow Valleys",
    prefixes: ["Spring", "Scarlet", "Golden", "Royal", "Coral", "Pastel", "Velvet", "Dutch", "Sunrise", "Vibrant", "Ruby", "Amber", "Apricot", "Rose", "Emerald", "Morning", "Fresh", "Garden", "Blooming", "Rainbow"],
    nouns: ["Tulip", "Valley", "Field", "Row", "Garden", "Petal", "Bloom", "Hill", "Meadow", "Breeze"],
    arabicMotifs: ["أَلْوَان", "بَدِيعُ السَّمَاوَات", "آيَاتُ اللَّه", "جَمِيل", "تَبَارَكَ اللَّه", "شُكْر"],
    moods: ["Joyful", "Colorful", "Fresh", "Vibrant", "Spring"],
    palettes: [
      ["#240E18", "#521E36", "#12060B", "#FFB38A", "#9E3B63", false],
      ["#1C1226", "#422759", "#0E0814", "#FFD175", "#7B4A9E", false],
      ["#0C1F1C", "#1B4740", "#06110F", "#FFA8B8", "#328275", false],
      ["#21140E", "#4F2E20", "#110906", "#FFE08C", "#99573B", false],
      ["#FEF4F0", "#F5DED5", "#EAC6B8", "#943A2E", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "valleySunrise", "roseGarden", "mountainPeaks"],
    particles: ["petals", "goldSparks", "bokeh", "fireflies", "dust"],
    lightEffects: ["horizonDawn", "godRays", "auroraVeil", "prismCaustics", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["celestialReveal", "floatingLight", "goldenShimmer", "perspectiveRise"],
    borders: ["floralBand", "doubleGold", "minimalLine", "none"],
  },
  {
    category: "Wildflowers & Hills",
    prefixes: ["Alpine", "Wild", "Meadow", "Emerald", "Golden", "Breezy", "Sunlit", "Pastel", "Clover", "Mountain", "Dewy", "Rolling", "Quiet", "Natural", "Morning", "Fresh", "Soft", "Sweet", "Spring", "Heather"],
    nouns: ["Wildflower", "Hill", "Meadow", "Slope", "Path", "Trail", "Glade", "Blossom", "Garden", "Ridge"],
    arabicMotifs: ["نَبَاتُ الْأَرْض", "فَبِأَيِّ آلَاء", "رَحْمَة", "بَرَكَة", "خَلْقُ اللَّه", "الْحَمْدُ لِلَّه"],
    moods: ["Natural", "Free", "Fresh", "Peaceful", "Rustic"],
    palettes: [
      ["#0C1F14", "#1C4A2F", "#06100A", "#F5D78A", "#348556", false],
      ["#121C16", "#274032", "#090F0B", "#FFC9C2", "#47735B", false],
      ["#1A1B0E", "#3C3E1F", "#0D0E07", "#FFE694", "#6E7339", false],
      ["#0E1C21", "#20424D", "#070E11", "#B8F2D6", "#3B7A8C", false],
      ["#F2F8EF", "#DAEBD2", "#C1DDB5", "#2B5E2E", "#FFFFFF", true],
    ],
    patterns: ["valleySunrise", "bloomingFlowers", "mountainPeaks", "flowingRiver"],
    particles: ["petals", "fireflies", "dust", "bokeh", "rain"],
    lightEffects: ["horizonDawn", "godRays", "auroraVeil", "softVignette", "mirroredWater"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "wordByWord"],
    borders: ["minimalLine", "floralBand", "cornerOrnament", "none"],
  },
  {
    category: "Lakes & Reflections",
    prefixes: ["Mirror", "Glass", "Sapphire", "Emerald", "Still", "Alpine", "Crystal", "Silver", "Dawn", "Twilight", "Quiet", "Moonlit", "Azure", "Turquoise", "Hidden", "Sacred", "Misty", "Golden", "Deep", "Jade"],
    nouns: ["Lake", "Mirror", "Lagoon", "Tarn", "Basin", "Shore", "Water", "Cove", "Bay", "Reflection"],
    arabicMotifs: ["مِرْآة", "سَكِينَة", "السَّلَام", "نُور", "خَشْيَة", "سُبْحَانَ اللَّه"],
    moods: ["Still", "Reflective", "Calm", "Glass-Clear", "Deep"],
    palettes: [
      ["#051624", "#0E3454", "#020B12", "#8AD6FF", "#20689E", false],
      ["#051E1D", "#104542", "#02100F", "#87F2DF", "#1F857F", false],
      ["#0E1826", "#203859", "#070C14", "#FFDCA4", "#3F6799", false],
      ["#0C1F1A", "#1C473C", "#06100D", "#C4F2DC", "#32806D", false],
      ["#EBF4F8", "#CDE3EE", "#AFCFE0", "#175478", "#FFFFFF", true],
    ],
    patterns: ["flowingRiver", "mountainPeaks", "lotusPond", "waterfallCascade"],
    particles: ["moonDust", "stars", "fireflies", "bokeh", "dust"],
    lightEffects: ["mirroredWater", "auroraVeil", "prismCaustics", "horizonDawn", "softVignette"],
    depthMotifs: ["none3D", "crescentOrbit3D"],
    ayatAnims: ["fadeSerene", "floatingLight", "celestialReveal", "goldenShimmer"],
    borders: ["minimalLine", "doubleGold", "starCorners", "none"],
  },
  {
    category: "Snow Peaks & Pines",
    prefixes: ["Snowy", "Glacier", "Frost", "Evergreen", "Pine", "Winter", "Silver", "Crystal", "Nordic", "Pure", "Silent", "Ice", "Cedar", "Misty", "Aurora", "Starlit", "Moonlit", "Pearl", "Crisp", "Alpine"],
    nouns: ["Peak", "Pine", "Forest", "Glacier", "Ridge", "Timberline", "Summit", "Grove", "Slope", "Snowfall"],
    arabicMotifs: ["يُسَبِّحُ لِلَّه", "الْعَظِيم", "سُبْحَانَ اللَّه", "قُدُّوس", "نُور", "بَرْدًا وَسَلَامًا"],
    moods: ["Crisp", "Majestic", "Pure", "Quiet", "Cool"],
    palettes: [
      ["#081421", "#16324F", "#040A12", "#D9F0FF", "#3A6D9C", false],
      ["#0A181B", "#1A3B42", "#050C0E", "#C8F5F0", "#35737D", false],
      ["#0E1720", "#22374D", "#070B10", "#E3F2FA", "#4A7094", false],
      ["#0D1B17", "#1F4037", "#060E0B", "#CBECE2", "#3C7868", false],
      ["#F0F6FA", "#D8E6F0", "#BED5E6", "#234966", "#FFFFFF", true],
    ],
    patterns: ["mountainPeaks", "waterfallCascade", "valleySunrise", "flowingRiver"],
    particles: ["dust", "stars", "moonDust", "rain", "bokeh"],
    lightEffects: ["auroraVeil", "crescentBeam", "godRays", "softVignette", "sideWindow"],
    depthMotifs: ["none3D", "crescentOrbit3D"],
    ayatAnims: ["fadeSerene", "celestialReveal", "floatingLight", "typewriterNoor"],
    borders: ["minimalLine", "starCorners", "doubleGold", "none"],
  },
  {
    category: "Rainforest & Moss Falls",
    prefixes: ["Emerald", "Mossy", "Lush", "Rain", "Jade", "Deep", "Jungle", "Fern", "Canopy", "Misty", "Dewy", "Hidden", "Tropical", "Secret", "Verdant", "Green", "Wild", "Living", "Sacred", "Fresh"],
    nouns: ["Falls", "Rainforest", "Canopy", "Moss", "Fern", "Valley", "Stream", "Hollow", "Grove", "Oasis"],
    arabicMotifs: ["وَمِن كُلِّ زَوْجٍ", "جَنَّاتٍ مَعْرُوشَات", "خَلْقُ اللَّه", "فَتَبَارَكَ اللَّه", "رَحْمَة", "نِعْمَة"],
    moods: ["Lush", "Alive", "Fresh", "Rain-Washed", "Verdant"],
    palettes: [
      ["#041A12", "#0C402B", "#020E09", "#8CF5B8", "#1F8A5B", false],
      ["#081E14", "#154A33", "#04100A", "#A8F5C4", "#2E8C62", false],
      ["#061A1C", "#114045", "#030E0F", "#7DEBE4", "#217E87", false],
      ["#0F1D10", "#264728", "#081008", "#CFF59D", "#4D8A4E", false],
      ["#EBF7F0", "#CEEBD9", "#B0DEC2", "#14613A", "#FFFFFF", true],
    ],
    patterns: ["waterfallCascade", "flowingRiver", "bloomingFlowers", "valleySunrise"],
    particles: ["rain", "fireflies", "bokeh", "petals", "dust"],
    lightEffects: ["godRays", "prismCaustics", "mirroredWater", "auroraVeil", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "celestialReveal", "wordByWord"],
    borders: ["floralBand", "minimalLine", "doubleGold", "cornerOrnament"],
  },
  {
    category: "Sunset Valleys & Rivers",
    prefixes: ["Amber", "Crimson", "Golden", "Saffron", "Coral", "Copper", "Twilight", "Dusk", "Apricot", "Warm", "Velvet", "Rose", "Fiery", "Glowing", "Evening", "Horizon", "Radiant", "Sunset", "Honey", "Quiet"],
    nouns: ["Valley", "Sunset", "River", "Bend", "Horizon", "Ridge", "Stream", "Glow", "Sky", "Pass"],
    arabicMotifs: ["وَاللَّيْلِ إِذَا يَغْشَى", "سُبْحَانَ اللَّه", "تَسْبِيحُ الْمَسَاء", "الرَّحِيم", "شُكْر", "آمِين"],
    moods: ["Warm", "Poetic", "Reflective", "Golden", "Peaceful"],
    palettes: [
      ["#240E0C", "#59221C", "#120605", "#FFBE78", "#B54D32", false],
      ["#241118", "#572638", "#12080C", "#FFD18C", "#A84E68", false],
      ["#1E120A", "#4A2C16", "#0F0905", "#FFD97D", "#9C612B", false],
      ["#1C1221", "#452852", "#0E0811", "#FFB59E", "#8A4A80", false],
      ["#FEF3EC", "#F6D9C7", "#ECBEA2", "#8C3B22", "#FFFFFF", true],
    ],
    patterns: ["valleySunrise", "flowingRiver", "mountainPeaks", "waterfallCascade"],
    particles: ["goldSparks", "dust", "bokeh", "fireflies", "petals"],
    lightEffects: ["horizonDawn", "godRays", "mirroredWater", "auroraVeil", "softVignette"],
    depthMotifs: ["none3D", "crescentOrbit3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "fadeSerene", "floatingLight"],
    borders: ["doubleGold", "minimalLine", "floralBand", "cornerOrnament"],
  },
  {
    category: "Moonlit Mountains",
    prefixes: ["Lunar", "Silver", "Midnight", "Crescent", "Indigo", "Starlit", "Night", "Velvet", "Quiet", "Deep", "Sapphire", "Misty", "Blue", "Sacred", "Dream", "Celestial", "Calm", "Shadow", "Pearl", "Evening"],
    nouns: ["Mountain", "Peak", "Lake", "Valley", "Ridge", "Stream", "Horizon", "Silhouette", "Mist", "Night"],
    arabicMotifs: ["وَالْقَمَرِ إِذَا اتَّسَقَ", "تَهَجُّد", "الْوَتْر", "سَكِينَة", "رَبِّ اغْفِرْ لِي", "سُبْحَانَ اللَّه"],
    moods: ["Spiritual", "Silent", "Night-Calm", "Sacred", "Deep"],
    palettes: [
      ["#060E1F", "#12264D", "#030710", "#F5DC9B", "#2B4D8A", false],
      ["#0A0E24", "#1C2659", "#050712", "#D9E4FF", "#3F4E99", false],
      ["#07141F", "#13334D", "#030A10", "#B8EAFF", "#28658A", false],
      ["#0E1024", "#242A54", "#070812", "#F0D28C", "#4A5294", false],
      ["#EDF0F8", "#D2DAF0", "#B6C3E6", "#25346B", "#FFFFFF", true],
    ],
    patterns: ["mountainPeaks", "flowingRiver", "lotusPond", "waterfallCascade"],
    particles: ["stars", "moonDust", "shootingStars", "crescents", "fireflies"],
    lightEffects: ["crescentBeam", "auroraVeil", "mirroredWater", "softVignette", "pulseHalo"],
    depthMotifs: ["crescentOrbit3D", "none3D", "astrolabe3D"],
    ayatAnims: ["celestialReveal", "fadeSerene", "floatingLight", "typewriterNoor"],
    borders: ["starCorners", "doubleGold", "minimalLine", "none"],
  },
  {
    category: "Orchids & Morning Dew",
    prefixes: ["Velvet", "Orchid", "Dewy", "Magenta", "Pearl", "Silk", "Morning", "Royal", "Soft", "Crystal", "Luminous", "Tropical", "Coral", "Violet", "Blush", "Ivory", "Exotic", "Fresh", "Garden", "Graceful"],
    nouns: ["Orchid", "Dew", "Petal", "Stem", "Bloom", "Drop", "Mist", "Leaf", "Spray", "Blossom"],
    arabicMotifs: ["لُطْفُ اللَّه", "جَمِيل", "رَحْمَة", "تَسْبِيح", "الْبَدِيع", "الْكَرِيم"],
    moods: ["Graceful", "Luxurious", "Fresh", "Delicate", "Pure"],
    palettes: [
      ["#1E0C21", "#471D4F", "#0F0511", "#F2AEE8", "#8A3B99", false],
      ["#171024", "#362654", "#0B0812", "#D9B8FF", "#6B4DA3", false],
      ["#0E1A1E", "#213E47", "#070D0F", "#F2B8D4", "#447C8C", false],
      ["#24101C", "#542642", "#12080E", "#FFC4DF", "#9E4C7D", false],
      ["#FAF0FA", "#EDD8ED", "#DFBFE0", "#732C73", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "cherryBlossom", "roseGarden", "lotusPond"],
    particles: ["petals", "bokeh", "fireflies", "moonDust", "dust"],
    lightEffects: ["prismCaustics", "pulseHalo", "godRays", "auroraVeil", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "goldenShimmer", "celestialReveal", "fadeSerene"],
    borders: ["floralBand", "cornerOrnament", "doubleGold", "minimalLine"],
  },
  {
    category: "Daisy & Spring Brooks",
    prefixes: ["Daisy", "Spring", "Morning", "Fresh", "Pure", "Golden", "Clear", "Sunny", "Sweet", "Breezy", "Green", "Dewy", "Silver", "Meadow", "Happy", "Pastel", "Bright", "Calm", "Gentle", "Wild"],
    nouns: ["Daisy", "Brook", "Stream", "Meadow", "Petal", "Bank", "Glade", "Blossom", "Pebble", "Field"],
    arabicMotifs: ["الْحَمْدُ لِلَّه", "نِعْمَة", "رَحْمَة", "فَبِأَيِّ آلَاء", "خَلْقُ اللَّه", "شُكْر"],
    moods: ["Innocent", "Bright", "Fresh", "Cheerful", "Peaceful"],
    palettes: [
      ["#0B1F19", "#1B4A3C", "#05100C", "#FFF099", "#348A70", false],
      ["#112114", "#274D2E", "#08110A", "#FFF5B8", "#4D8F59", false],
      ["#0A1C24", "#1A4254", "#050E12", "#F7F0A8", "#357B99", false],
      ["#162118", "#334D38", "#0B110C", "#FFEDA8", "#5C8A65", false],
      ["#F5FBF5", "#DCF0DC", "#C2E3C2", "#265E33", "#FFFFFF", true],
    ],
    patterns: ["bloomingFlowers", "flowingRiver", "valleySunrise", "lotusPond"],
    particles: ["petals", "bokeh", "fireflies", "dust", "rain"],
    lightEffects: ["horizonDawn", "godRays", "mirroredWater", "softVignette", "pulseHalo"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["floatingLight", "wordByWord", "fadeSerene", "celestialReveal"],
    borders: ["floralBand", "minimalLine", "cornerOrnament", "none"],
  },
  {
    category: "Marigold & Terraces",
    prefixes: ["Marigold", "Saffron", "Golden", "Amber", "Warm", "Terrace", "Sunrise", "Copper", "Honey", "Harvest", "Bright", "Royal", "Festival", "Silk", "Glowing", "Sunlit", "Rustic", "Sweet", "Velvet", "Radiant"],
    nouns: ["Marigold", "Terrace", "Garland", "Petal", "Bloom", "Ridge", "Garden", "Glow", "Field", "Hill"],
    arabicMotifs: ["بَرَكَة", "رِزْق", "نُور", "فَضْلُ اللَّه", "شُكْرًا لِلَّه", "الْكَرِيم"],
    moods: ["Festive", "Warm", "Golden", "Blessed", "Radiant"],
    palettes: [
      ["#241305", "#572E0E", "#120902", "#FFBE4F", "#B56A1B", false],
      ["#261006", "#5C270F", "#140803", "#FFA859", "#B85524", false],
      ["#1F1609", "#4A3416", "#0F0B04", "#FFD875", "#946B2E", false],
      ["#1E1210", "#472B26", "#0F0908", "#FFC266", "#8F5347", false],
      ["#FFF4E6", "#F7E0C1", "#EECA9A", "#8F4A0E", "#FFFFFF", true],
    ],
    patterns: ["roseGarden", "valleySunrise", "bloomingFlowers", "mountainPeaks"],
    particles: ["goldSparks", "petals", "bokeh", "dust", "fireflies"],
    lightEffects: ["godRays", "horizonDawn", "pulseHalo", "auroraVeil", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "none3D"],
    ayatAnims: ["goldenShimmer", "celestialReveal", "floatingLight", "zoomMajesty"],
    borders: ["floralBand", "doubleGold", "cornerOrnament", "minimalLine"],
  },
  {
    category: "Emerald Fjords & Mist",
    prefixes: ["Emerald", "Nordic", "Misty", "Deep", "Jade", "Fjord", "Glacier", "Azure", "Pine", "Cloud", "Silver", "Calm", "Hidden", "Sacred", "Teal", "Whispering", "Coastal", "Storm", "Crystal", "Dawn"],
    nouns: ["Fjord", "Cliff", "Water", "Mist", "Inlet", "Sound", "Peak", "Channel", "Shore", "Falls"],
    arabicMotifs: ["سُبْحَانَ اللَّه", "الْمُحِيط", "الْحَفِيظ", "الْعَلِيم", "آيَاتٌ لِّقَوْمٍ", "يَتَفَكَّرُونَ"],
    moods: ["Awe-Inspiring", "Deep", "Misty", "Serene", "Vast"],
    palettes: [
      ["#05191B", "#0F3D42", "#020D0E", "#8AEBE4", "#1F7A82", false],
      ["#061821", "#123A4F", "#030C11", "#99DCFF", "#286C8F", false],
      ["#0A1F18", "#184738", "#05100C", "#A8F0D4", "#2E8268", false],
      ["#0D1B21", "#203E4C", "#060D11", "#C4E8F5", "#3E728A", false],
      ["#EAF5F6", "#CCE6E8", "#AED5D9", "#135861", "#FFFFFF", true],
    ],
    patterns: ["waterfallCascade", "mountainPeaks", "flowingRiver", "valleySunrise"],
    particles: ["rain", "moonDust", "dust", "bokeh", "fireflies"],
    lightEffects: ["auroraVeil", "mirroredWater", "godRays", "softVignette", "prismCaustics"],
    depthMotifs: ["none3D", "crescentOrbit3D"],
    ayatAnims: ["celestialReveal", "fadeSerene", "floatingLight", "zoomMajesty"],
    borders: ["minimalLine", "doubleGold", "starCorners", "none"],
  },
];

export function buildNaturalFlowersThemes(startIndex: number): IslamicTheme[] {
  const result: IslamicTheme[] = [];
  let idx = startIndex;

  FLORAL_BLUEPRINTS.forEach((bp, catIdx) => {
    for (let pi = 0; pi < bp.prefixes.length; pi++) {
      for (let ni = 0; ni < bp.nouns.length; ni++) {
        const localIdx = pi * bp.nouns.length + ni; // 0..199
        const basePalette = bp.palettes[(pi * 2 + ni + catIdx) % bp.palettes.length];
        const [b1, b2, b3, acc, glow, isLight] = basePalette;

        // Distinct deterministic color drift across all 200 variants per category
        const rD = ((pi * 7 + ni * 5 + catIdx * 3) % 19) - 9;
        const gD = ((pi * 5 + ni * 7 + catIdx * 2) % 19) - 9;
        const bD = ((pi * 3 + ni * 9 + catIdx * 4) % 19) - 9;
        const scale = isLight ? 0.9 : 1.5;

        const bgStops: [string, string, string] = [
          shiftHex(b1, rD * scale, gD * scale, bD * scale),
          shiftHex(b2, -rD * scale * 0.8, gD * scale * 0.9, -bD * scale * 0.8),
          shiftHex(b3, bD * scale * 0.6, rD * scale * 0.5, gD * scale * 0.6),
        ];

        const gradientAngle = [125, 140, 155, 170, 180, 195, 210, 225][(pi + ni * 3 + catIdx) % 8];
        const glowPos: [number, number] = [
          Number((0.18 + ((pi * 11 + ni * 5 + catIdx) % 64) / 100).toFixed(2)),
          Number((0.14 + ((pi * 5 + ni * 9 + catIdx) % 46) / 100).toFixed(2)),
        ];

        result.push({
          id: `flr-${String(catIdx * 200 + localIdx + 1).padStart(4, "0")}`,
          index: idx,
          name: `${bp.prefixes[pi]} ${bp.nouns[ni]}`,
          arabicMotif: bp.arabicMotifs[(localIdx + catIdx) % bp.arabicMotifs.length],
          collection: "Flowers & Landscapes",
          floralCategory: bp.category,
          mood: bp.moods[(pi + ni + catIdx) % bp.moods.length],
          bgStops,
          gradientAngle,
          radialGlowColor: glow,
          radialGlowPos: glowPos,
          accentColor: acc,
          primaryTextColor: isLight ? "#171D19" : "#F7F5EE",
          secondaryTextColor: isLight ? "#3F5046" : "#D4DDD7",
          pattern: bp.patterns[(pi * 3 + ni) % bp.patterns.length],
          patternOpacity: isLight ? 0.24 + (localIdx % 6) * 0.025 : 0.28 + (localIdx % 7) * 0.03,
          patternScale: 0.78 + ((pi * 3 + ni) % 7) * 0.075,
          particles: bp.particles[(pi + ni * 2) % bp.particles.length],
          borderStyle: bp.borders[(pi * 2 + ni * 3) % bp.borders.length],
          fontPair: FONT_PAIRS[(catIdx + pi + ni * 2) % FONT_PAIRS.length],
          isLight,
          suggestedBackdrop: "none",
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
