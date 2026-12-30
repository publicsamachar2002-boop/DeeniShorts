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

export const RAMADAN_CATEGORIES = [
  "Hilal & Moon Sighting",
  "Fanous & Lanterns",
  "Laylatul Qadr",
  "Taraweeh & Qiyam",
  "Suhoor & Pre-Dawn",
  "Iftar & Maghrib",
  "Ashra: Mercy & Forgiveness",
  "Quran & Khatam",
  "Zakat & Barakah",
  "Itikaf & Eid Dawn",
] as const;

export type RamadanCategory = (typeof RAMADAN_CATEGORIES)[number];

type PaletteTuple = [string, string, string, string, string, boolean];

interface CategoryBlueprint {
  category: RamadanCategory;
  prefixes: string[]; // 8 unique prefixes × 5 unique nouns = 40 exact themes per category
  nouns: string[];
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

const BLUEPRINTS: CategoryBlueprint[] = [
  {
    category: "Hilal & Moon Sighting",
    prefixes: [
      "First Hilal",
      "Silver Crescent",
      "Blessed Sighting",
      "Shaaban Horizon",
      "Pearl Moon",
      "Golden Arc",
      "Royal Ramadan",
      "Luminous Sky",
    ],
    nouns: ["Emerald", "Sapphire", "Obsidian", "Indigo", "Alabaster"],
    arabicMotifs: ["هِلَال", "رَمَضَان كَرِيم", "شَهْرُ رَمَضَان", "مُبَارَك", "قَمَر", "نُور"],
    moods: ["Blessed", "Hopeful", "Celestial", "Pure", "Serene"],
    palettes: [
      ["#071A24", "#103242", "#041017", "#F3CF7A", "#2C7691", false],
      ["#091B18", "#143A32", "#05110E", "#F0CA72", "#2D7A67", false],
      ["#0C1329", "#192952", "#070B19", "#E8D298", "#3D5BA3", false],
      ["#120E24", "#271F4A", "#0A0716", "#F2CE84", "#54428F", false],
      ["#F4EFE5", "#E8DFCF", "#DCD0BB", "#946A28", "#FFFBF2", true],
      ["#0B1C26", "#16384B", "#061118", "#D9E4F2", "#2F6C8C", false],
      ["#16120B", "#312817", "#0D0A06", "#F5D07E", "#7D622D", false],
      ["#0E2221", "#1B423F", "#081413", "#EBC77C", "#33756F", false],
    ],
    backdrops: [
      "ramadan_qadr_sky",
      "crescent_nebula",
      "desert_crescent",
      "ocean_twilight",
      "ramadan_suhoor_window",
      "ramadan_eid_crescent",
    ],
    lightBackdrops: ["ramadan_eid_crescent", "fajr_dome", "white_archway", "madinah_canopy"],
    patterns: ["crescentHalo", "crescent", "star12", "arch", "sacredMandala"],
    particles: ["moonDust", "stars", "shootingStars", "goldSparks", "crescents"],
    lightEffects: ["crescentEclipse", "crescentBeam", "auroraVeil", "starBurst", "pulseHalo"],
    depthMotifs: ["hilalStar3D", "crescentOrbit3D", "astrolabe3D", "petalsSpiral3D"],
    ayatAnims: ["hilalReveal", "ramadanGlow", "celestialReveal", "floatingLight", "goldenShimmer"],
    borders: ["doubleArch", "pointedMihrab", "starCorners", "doubleGold", "archTop"],
  },
  {
    category: "Fanous & Lanterns",
    prefixes: [
      "Cairo Fanous",
      "Al-Muizz Glow",
      "Marrakesh Brass",
      "Damascus Lamp",
      "Gilded Lantern",
      "Amber Courtyard",
      "Ruby Garland",
      "Copper Sanctuary",
    ],
    nouns: ["Night", "Radiance", "Warmth", "Bokeh", "Shimmer"],
    arabicMotifs: ["فَانُوس", "أَنْوَار", "نُور", "بَهْجَة", "مَشْعَل", "رَمَضَان"],
    moods: ["Warm", "Festive", "Glowing", "Artisan", "Inviting"],
    palettes: [
      ["#1D120A", "#3B2413", "#120B06", "#F7C86A", "#9E5C25", false],
      ["#0C1F1A", "#194036", "#071310", "#F5C66E", "#2F7D66", false],
      ["#241118", "#47212F", "#160A0F", "#F2C77E", "#8F3E5B", false],
      ["#141A2B", "#263354", "#0C101B", "#F4C970", "#455E96", false],
      ["#26180E", "#4A2F1B", "#170F09", "#F7D386", "#996134", false],
      ["#102124", "#1F4247", "#0A1416", "#F0C36C", "#3A7882", false],
      ["#211411", "#422620", "#140C0A", "#F2BF72", "#8A4D3E", false],
      ["#1B1521", "#352942", "#100D14", "#F5CB78", "#6B5282", false],
    ],
    backdrops: [
      "ramadan_fanous_street",
      "golden_lanterns",
      "brass_incense",
      "mosque_courtyard",
      "ramadan_taraweeh_hall",
      "stained_glass",
    ],
    lightBackdrops: ["manuscript_gold", "madinah_canopy", "ramadan_eid_crescent"],
    patterns: ["lanterns", "mihrabGlow", "mashrabiya", "islamicArchDouble", "rosette"],
    particles: ["goldSparks", "lanterns", "fireflies", "bokeh", "dust"],
    lightEffects: ["ramadanGarland", "lanternGlow", "iftarEmbers", "prismCaustics", "incenseWisps"],
    depthMotifs: ["fanousCluster3D", "lanternSwing3D", "archColonnade3D", "octagram3D"],
    ayatAnims: ["ramadanGlow", "goldenShimmer", "celestialReveal", "zoomMajesty", "wordByWord"],
    borders: ["cornerOrnament", "doubleGold", "archTop", "floralBand", "pointedMihrab"],
  },
  {
    category: "Laylatul Qadr",
    prefixes: [
      "Night of Power",
      "Thousand Months",
      "Peace Until Dawn",
      "Odd Night",
      "Angels Descend",
      "Qadr Celestial",
      "Silent Vigil",
      "Infinite Decree",
    ],
    nouns: ["Sapphire", "Obsidian", "Twilight", "Starlight", "Nebula"],
    arabicMotifs: ["لَيْلَةُ الْقَدْر", "سَلَامٌ هِيَ", "قَدْر", "نُور السَّمَاء", "مَطْلَع الْفَجْر", "دُعَاء"],
    moods: ["Sacred", "Awe-Inspiring", "Infinite", "Devotional", "Hushed"],
    palettes: [
      ["#040916", "#0B1938", "#02050E", "#EED591", "#22468C", false],
      ["#080B1C", "#161E45", "#040610", "#D5E2F8", "#3B4FA0", false],
      ["#0D0A1E", "#221A4A", "#070512", "#F2CE84", "#513E99", false],
      ["#051118", "#0E2938", "#030A0F", "#E8C97E", "#246482", false],
      ["#0A0D14", "#172033", "#05070C", "#F0D28A", "#354B75", false],
      ["#0F0D1F", "#262147", "#080713", "#E6C784", "#53488C", false],
      ["#06101B", "#12263F", "#030910", "#CBD8EC", "#2B568A", false],
      ["#12101A", "#272238", "#0A0910", "#F3D38C", "#544775", false],
    ],
    backdrops: [
      "ramadan_qadr_sky",
      "crescent_nebula",
      "kaaba_night",
      "desert_crescent",
      "ocean_twilight",
      "snow_minaret",
    ],
    lightBackdrops: ["fajr_dome", "ramadan_eid_crescent"],
    patterns: ["star12", "sacredMandala", "crescentHalo", "muqarnas", "octagonStar"],
    particles: ["moonDust", "shootingStars", "stars", "fireflies", "goldSparks"],
    lightEffects: ["qadrBurst", "auroraVeil", "starBurst", "crescentBeam", "crescentEclipse"],
    depthMotifs: ["astrolabe3D", "hilalStar3D", "crescentOrbit3D", "muqarnasTunnel3D"],
    ayatAnims: ["celestialReveal", "hilalReveal", "ramadanGlow", "floatingLight", "typewriterNoor"],
    borders: ["starCorners", "doubleArch", "pointedMihrab", "minimalLine", "doubleGold"],
  },
  {
    category: "Taraweeh & Qiyam",
    prefixes: [
      "Taraweeh Hall",
      "Qiyam Stillness",
      "Mosque Chandelier",
      "Standing in Peace",
      "Haramain Night",
      "Witr Reflection",
      "Marble Mihrab",
      "Sanctuary Echo",
    ],
    nouns: ["Emerald", "Teal", "Slate", "Velvet", "Bronze"],
    arabicMotifs: ["تَرَاوِيح", "قِيَام", "خُشُوع", "سُجُود", "صَلَاة", "سَكِينَة"],
    moods: ["Reverent", "Calm", "Majestic", "Focused", "Humble"],
    palettes: [
      ["#081E17", "#123C2F", "#04110D", "#EBC772", "#28785E", false],
      ["#091B24", "#143747", "#051016", "#DFBE76", "#2B6C88", false],
      ["#121A1D", "#223238", "#0A0F12", "#E3C37A", "#415E69", false],
      ["#17131E", "#2D253B", "#0E0B13", "#E6C682", "#594870", false],
      ["#19140E", "#33291D", "#0F0C08", "#E9C26E", "#6B5438", false],
      ["#0C221E", "#19433B", "#071411", "#EBD08A", "#307A6B", false],
      ["#101824", "#1E3047", "#0A0F17", "#D9BE80", "#395A82", false],
      ["#F2EFE8", "#E6E0D3", "#D8CFC0", "#7A5F2C", "#FFFFFF", true],
    ],
    backdrops: [
      "ramadan_taraweeh_hall",
      "blue_mosque",
      "alhambra_arches",
      "kaaba_night",
      "mosque_courtyard",
      "emerald_garden",
    ],
    lightBackdrops: ["white_archway", "fajr_dome", "madinah_canopy"],
    patterns: ["arch", "islamicArchDouble", "dome", "mihrabGlow", "muqarnas"],
    particles: ["dust", "goldSparks", "bokeh", "fireflies", "stars"],
    lightEffects: ["sideWindow", "ramadanGarland", "godRays", "pulseHalo", "lanternGlow"],
    depthMotifs: ["archColonnade3D", "domeWire3D", "prayerBeads3D", "muqarnasTunnel3D"],
    ayatAnims: ["wordByWord", "zoomMajesty", "ramadanGlow", "perspectiveRise", "fadeSerene"],
    borders: ["pointedMihrab", "doubleArch", "doubleGold", "archTop", "cornerOrnament"],
  },
  {
    category: "Suhoor & Pre-Dawn",
    prefixes: [
      "Suhoor Window",
      "Pre-Dawn Breeze",
      "Blessed Suhoor",
      "Fajr Whisper",
      "Silent Oil Lamp",
      "Third of Night",
      "Dawn Awakening",
      "Misty Minaret",
    ],
    nouns: ["Mist", "Horizon", "Dew", "Pearl", "Slate"],
    arabicMotifs: ["سُحُور", "فَجْر", "بَرَكَة السَّحَر", "نَدَى", "طُمَأْنِينَة", "سَحَر"],
    moods: ["Tranquil", "Fresh", "Quiet", "Airy", "Gentle"],
    palettes: [
      ["#0C1A26", "#1A354A", "#071018", "#EED08C", "#38698C", false],
      ["#121D28", "#273C4F", "#3D494E", "#F2CE84", "#637C8C", false],
      ["#0E2024", "#1C3F47", "#081417", "#E6C986", "#377380", false],
      ["#151A28", "#28324D", "#0C0F18", "#D9E0F0", "#4A5A87", false],
      ["#192120", "#2F403E", "#0F1413", "#E4C782", "#51706C", false],
      ["#F2F0EC", "#E4E0D8", "#D6CFC3", "#6B5735", "#FFFFFF", true],
      ["#101B22", "#203645", "#091015", "#ECD094", "#3E6680", false],
      ["#181A24", "#2E3347", "#0E1017", "#E6C98C", "#545D80", false],
    ],
    backdrops: [
      "ramadan_suhoor_window",
      "fajr_dome",
      "snow_minaret",
      "rain_mashrabiya",
      "ocean_twilight",
      "olive_grove",
    ],
    lightBackdrops: ["fajr_dome", "white_archway", "ramadan_eid_crescent", "olive_grove"],
    patterns: ["crescent", "arch", "minimalFrame", "dome", "arabesqueWave"],
    particles: ["moonDust", "rain", "dust", "stars", "bokeh"],
    lightEffects: ["horizonDawn", "crescentBeam", "sideWindow", "mirroredWater", "softVignette"],
    depthMotifs: ["hilalStar3D", "domeWire3D", "crescentOrbit3D", "none3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "hilalReveal", "typewriterNoor", "celestialReveal"],
    borders: ["minimalLine", "archTop", "pointedMihrab", "doubleGold", "none"],
  },
  {
    category: "Iftar & Maghrib",
    prefixes: [
      "Iftar Courtyard",
      "Maghrib Call",
      "Dates & Dallah",
      "Sunset Gratitude",
      "Golden Dusk",
      "Evening Prayer",
      "Table of Barakah",
      "Saffron Twilight",
    ],
    nouns: ["Amber", "Terracotta", "Rose", "Copper", "Honey"],
    arabicMotifs: ["إِفْطَار", "مَغْرِب", "أَذَان", "تَمْر", "شُكْر", "رِزْق"],
    moods: ["Heartwarming", "Grateful", "Rich", "Radiant", "Cozy"],
    palettes: [
      ["#24130D", "#4A2619", "#170C08", "#F7C86C", "#9E5332", false],
      ["#1D1418", "#42252D", "#120C0F", "#F2C482", "#8C4759", false],
      ["#21170E", "#4A311B", "#140E08", "#F6D07C", "#9C6735", false],
      ["#1B1624", "#402B4A", "#2C1D24", "#F2C886", "#87537A", false],
      ["#261412", "#522823", "#170C0B", "#F5BE74", "#A34F43", false],
      ["#1E1B16", "#443728", "#12100D", "#F0C87A", "#8C704D", false],
      ["#141B29", "#3B313B", "#5E3F35", "#F2C77E", "#9E6648", false],
      ["#F7EFE2", "#EBDCC5", "#DEC8A8", "#8F5A24", "#FFFBF5", true],
    ],
    backdrops: [
      "ramadan_iftar_table",
      "sahara_dunes",
      "madinah_canopy",
      "golden_lanterns",
      "brass_incense",
      "ramadan_fanous_street",
    ],
    lightBackdrops: ["madinah_canopy", "manuscript_gold", "ramadan_eid_crescent"],
    patterns: ["mihrabGlow", "floralArabesque", "lanterns", "rosette", "arabesqueWave"],
    particles: ["goldSparks", "bokeh", "fireflies", "petals", "dust"],
    lightEffects: ["iftarEmbers", "horizonDawn", "lanternGlow", "incenseWisps", "godRays"],
    depthMotifs: ["fanousCluster3D", "prayerBeads3D", "lanternSwing3D", "petalsSpiral3D"],
    ayatAnims: ["ramadanGlow", "goldenShimmer", "wordByWord", "zoomMajesty", "celestialReveal"],
    borders: ["floralBand", "doubleGold", "cornerOrnament", "archTop", "doubleArch"],
  },
  {
    category: "Ashra: Mercy & Forgiveness",
    prefixes: [
      "Ten Days of Rahma",
      "Gates of Mercy",
      "Ashra Maghfirah",
      "Forgiving Dawn",
      "Refuge & Peace",
      "Gentle Tawbah",
      "Boundless Grace",
      "Merciful Breeze",
    ],
    nouns: ["Jade", "Rosewood", "Lotus", "Cypress", "Silk"],
    arabicMotifs: ["رَحْمَة", "مَغْفِرَة", "عِتْقٌ مِنَ النَّار", "تَوْبَة", "عَفْو", "لُطْف"],
    moods: ["Merciful", "Soothing", "Renewing", "Compassionate", "Pure"],
    palettes: [
      ["#0C211B", "#184236", "#071410", "#E8CC88", "#2E7863", false],
      ["#201219", "#402331", "#140B10", "#F0C4A0", "#824663", false],
      ["#121F26", "#233E4D", "#0B1317", "#E6C98C", "#42738C", false],
      ["#192018", "#31402E", "#0F140E", "#DFC686", "#587352", false],
      ["#1C1722", "#382E45", "#110E15", "#EBCAA2", "#6A5682", false],
      ["#1F1915", "#3E3229", "#130F0C", "#E8C384", "#785F4D", false],
      ["#F5EFEA", "#E9DED5", "#DCCDC1", "#7E5640", "#FFFDFB", true],
      ["#0F2120", "#1E403E", "#091413", "#E2CB8A", "#35706C", false],
    ],
    backdrops: [
      "emerald_garden",
      "olive_grove",
      "rain_mashrabiya",
      "ramadan_suhoor_window",
      "ramadan_taraweeh_hall",
      "brass_incense",
    ],
    lightBackdrops: ["white_archway", "fajr_dome", "manuscript_gold", "ramadan_eid_crescent"],
    patterns: ["floralArabesque", "sacredMandala", "rosette", "arabesqueWave", "zellige"],
    particles: ["petals", "fireflies", "rain", "moonDust", "bokeh"],
    lightEffects: ["auroraVeil", "incenseWisps", "mirroredWater", "pulseHalo", "softVignette"],
    depthMotifs: ["petalsSpiral3D", "prayerBeads3D", "domeWire3D", "crescentOrbit3D"],
    ayatAnims: ["floatingLight", "fadeSerene", "ramadanGlow", "celestialReveal", "wordByWord"],
    borders: ["floralBand", "manuscript", "pointedMihrab", "minimalLine", "doubleGold"],
  },
  {
    category: "Quran & Khatam",
    prefixes: [
      "Month of Quran",
      "Juz Illuminated",
      "Khatam Gold Leaf",
      "Rehal Parchment",
      "Tajweed Rhythm",
      "Royal Mushaf",
      "Samarkand Folio",
      "Sacred Ink",
    ],
    nouns: ["Parchment", "Lapis", "Leather", "Goldleaf", "Vellum"],
    arabicMotifs: ["شَهْرُ الْقُرْآن", "خَتْم", "تِلَاوَة", "مُصْحَف", "آيَة", "تَجْوِيد"],
    moods: ["Heritage", "Illuminated", "Scholarly", "Timeless", "Noble"],
    palettes: [
      ["#F2E9D6", "#E5D7BC", "#D6C4A1", "#8C6124", "#FCF8F0", true],
      ["#0D1A2B", "#1A3354", "#08101A", "#EAC36C", "#325E96", false],
      ["#1A130D", "#332519", "#100B08", "#EBBF6E", "#6E4F33", false],
      ["#0E221A", "#1C4233", "#091510", "#E8C572", "#317358", false],
      ["#221210", "#42221E", "#150B0A", "#EBBF78", "#80423B", false],
      ["#EFE6D4", "#E0D3B8", "#CFC0A0", "#734B22", "#FAF6EE", true],
      ["#121E24", "#233C47", "#0B1216", "#E6C67C", "#3E6B7D", false],
      ["#1D1620", "#382A3D", "#120D14", "#E8C288", "#6B5075", false],
    ],
    backdrops: [
      "manuscript_gold",
      "samarkand_tile",
      "alhambra_arches",
      "stained_glass",
      "ramadan_taraweeh_hall",
      "blue_mosque",
    ],
    lightBackdrops: ["manuscript_gold", "white_archway", "ramadan_eid_crescent"],
    patterns: ["kuficGrid", "star12", "octagonStar", "geometricMosaic", "rosette"],
    particles: ["dust", "goldSparks", "bokeh", "moonDust", "none"],
    lightEffects: ["sideWindow", "prismCaustics", "godRays", "softVignette", "incenseWisps"],
    depthMotifs: ["octagram3D", "muqarnasTunnel3D", "astrolabe3D", "archColonnade3D"],
    ayatAnims: ["typewriterNoor", "goldenShimmer", "wordByWord", "perspectiveRise", "celestialReveal"],
    borders: ["manuscript", "starCorners", "doubleGold", "cornerOrnament", "floralBand"],
  },
  {
    category: "Zakat & Barakah",
    prefixes: [
      "Barakah Overflow",
      "Zakat Radiance",
      "Sadaqah Glow",
      "Generous Heart",
      "Sharing Light",
      "Abundant Grace",
      "Kindness Crescent",
      "Golden Charity",
    ],
    nouns: ["Gold", "Saffron", "Emerald", "Ivory", "Ochre"],
    arabicMotifs: ["بَرَكَة", "زَكَاة", "صَدَقَة", "كَرَم", "إِحْسَان", "خَيْر"],
    moods: ["Generous", "Uplifting", "Bright", "Abundant", "Warm"],
    palettes: [
      ["#161A0F", "#2D361E", "#0D1009", "#F0CA6E", "#5A6B38", false],
      ["#1F180D", "#403018", "#130F08", "#F7CE72", "#87632E", false],
      ["#0C231D", "#19453A", "#071612", "#F2CE7A", "#2E7D6A", false],
      ["#241610", "#4A2D20", "#170E0A", "#F2C678", "#94593F", false],
      ["#121E26", "#233B4A", "#0B1217", "#EBC878", "#416D8A", false],
      ["#F5F0E4", "#E9E0CB", "#DDD0B5", "#8F6525", "#FFFDF7", true],
      ["#1C1712", "#382E24", "#110E0B", "#EAC372", "#705D47", false],
      ["#0F211B", "#1E4236", "#091410", "#E8CB7E", "#35755F", false],
    ],
    backdrops: [
      "olive_grove",
      "sahara_dunes",
      "golden_lanterns",
      "ramadan_iftar_table",
      "madinah_canopy",
      "ramadan_fanous_street",
    ],
    lightBackdrops: ["madinah_canopy", "manuscript_gold", "ramadan_eid_crescent", "olive_grove"],
    patterns: ["zellige", "octagonStar", "islamicArchDouble", "geometricMosaic", "lanterns"],
    particles: ["goldSparks", "fireflies", "dust", "bokeh", "petals"],
    lightEffects: ["ramadanGarland", "godRays", "iftarEmbers", "pulseHalo", "horizonDawn"],
    depthMotifs: ["prayerBeads3D", "octagram3D", "fanousCluster3D", "petalsSpiral3D"],
    ayatAnims: ["ramadanGlow", "goldenShimmer", "zoomMajesty", "celestialReveal", "wordByWord"],
    borders: ["doubleGold", "starCorners", "floralBand", "doubleArch", "cornerOrnament"],
  },
  {
    category: "Itikaf & Eid Dawn",
    prefixes: [
      "Itikaf Retreat",
      "Shawwal Crescent",
      "Eid Mubarak Pearl",
      "Takbeer Sunrise",
      "Fitr Morning",
      "White Mosque Dawn",
      "Joyful Eid",
      "Mirror Sanctuary",
    ],
    nouns: ["Pearl", "Champagne", "Alabaster", "Emerald", "Dawn"],
    arabicMotifs: ["عِيد مُبَارَك", "اعْتِكَاف", "شَوَّال", "تَكْبِير", "فِطْر", "فَرَح"],
    moods: ["Joyful", "Serene", "Radiant", "Celebratory", "Pure"],
    palettes: [
      ["#F7F3EB", "#ECE4D4", "#DFD4BF", "#9E7028", "#FFFFFF", true],
      ["#F4EEE6", "#E8DDD0", "#DACCB9", "#8E6334", "#FFFDF9", true],
      ["#0C231D", "#19473A", "#071612", "#F5D282", "#318069", false],
      ["#121A2B", "#243554", "#0B101B", "#F3D180", "#45649C", false],
      ["#22141B", "#452836", "#150C11", "#F2CE8E", "#8A4F6B", false],
      ["#F2F4F0", "#E2E8DF", "#D2DBD0", "#4F6B54", "#FFFFFF", true],
      ["#181A1F", "#2F3440", "#0F1014", "#F2CE80", "#59637A", false],
      ["#142024", "#274047", "#0C1417", "#F2CD7E", "#487682", false],
    ],
    backdrops: [
      "ramadan_eid_crescent",
      "fajr_dome",
      "white_archway",
      "madinah_canopy",
      "mosque_courtyard",
      "ramadan_taraweeh_hall",
    ],
    lightBackdrops: ["ramadan_eid_crescent", "white_archway", "fajr_dome", "madinah_canopy"],
    patterns: ["crescentHalo", "arch", "islamicArchDouble", "dome", "sacredMandala"],
    particles: ["moonDust", "goldSparks", "petals", "bokeh", "stars"],
    lightEffects: ["crescentEclipse", "horizonDawn", "mirroredWater", "ramadanGarland", "qadrBurst"],
    depthMotifs: ["hilalStar3D", "domeWire3D", "archColonnade3D", "petalsSpiral3D"],
    ayatAnims: ["hilalReveal", "ramadanGlow", "goldenShimmer", "celestialReveal", "floatingLight"],
    borders: ["doubleArch", "doubleGold", "starCorners", "archTop", "minimalLine"],
  },
];

function adjustHex(hex: string, delta: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + delta));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + Math.round(delta * 0.85)));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + Math.round(delta * 1.1)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function buildRamadanThemes(startIndex: number): IslamicTheme[] {
  const themes: IslamicTheme[] = [];
  let idx = startIndex;
  let localCounter = 0;

  for (const bp of BLUEPRINTS) {
    for (let pIdx = 0; pIdx < bp.prefixes.length; pIdx++) {
      for (let nIdx = 0; nIdx < bp.nouns.length; nIdx++) {
        const slot = pIdx * bp.nouns.length + nIdx; // 0..39
        const palette = bp.palettes[(pIdx + nIdx) % bp.palettes.length];
        const [b1, b2, b3, acc, glow, isLight] = palette;

        const shift = isLight ? (nIdx - 2) * 5 : (nIdx - 2) * 9 + (pIdx % 2 === 0 ? 4 : -4);
        const bgStops: [string, string, string] = [
          adjustHex(b1, shift),
          adjustHex(b2, -Math.round(shift * 0.6)),
          adjustHex(b3, shift),
        ];

        const backdropPool = isLight ? bp.lightBackdrops : bp.backdrops;
        const backdrop = backdropPool[(slot + pIdx) % backdropPool.length];
        const pattern = bp.patterns[(slot + nIdx) % bp.patterns.length];
        const particles = bp.particles[(slot * 2 + pIdx) % bp.particles.length];
        const lightEffect = bp.lightEffects[(slot + pIdx * 2) % bp.lightEffects.length];
        const depthMotif = bp.depthMotifs[(slot + nIdx * 2) % bp.depthMotifs.length];
        const recommendedAnimation = bp.ayatAnims[(slot + localCounter) % bp.ayatAnims.length];
        const borderStyle = bp.borders[(slot + pIdx + nIdx) % bp.borders.length];
        const fontPair: ThemeFontPair = (["classic", "editorial", "modern", "kufic"] as const)[
          (slot + pIdx) % 4
        ];

        themes.push({
          id: `ramadan-${String(localCounter + 1).padStart(3, "0")}`,
          index: idx,
          name: `${bp.prefixes[pIdx]} ${bp.nouns[nIdx]}`,
          arabicMotif: bp.arabicMotifs[(slot + pIdx) % bp.arabicMotifs.length],
          collection: "Ramadan Specials",
          ramadanCategory: bp.category,
          mood: bp.moods[nIdx % bp.moods.length],
          bgStops,
          gradientAngle: [135, 160, 180, 145, 200, 125][slot % 6],
          radialGlowColor: glow,
          radialGlowPos: [
            [0.5, 0.2],
            [0.24, 0.24],
            [0.76, 0.24],
            [0.5, 0.78],
            [0.5, 0.44],
          ][slot % 5] as [number, number],
          accentColor: acc,
          primaryTextColor: isLight ? "#1B1812" : "#F6F2E8",
          secondaryTextColor: isLight ? "#52493A" : "#CFC8B8",
          pattern,
          patternOpacity: isLight ? 0.14 : 0.17 + (slot % 4) * 0.035,
          patternScale: 0.78 + (slot % 5) * 0.12,
          particles,
          borderStyle,
          fontPair,
          isLight,
          suggestedBackdrop: backdrop,
          lightEffect,
          depthMotif,
          recommendedAnimation,
        });

        idx += 1;
        localCounter += 1;
      }
    }
  }

  return themes; // Exactly 10 categories × 8 prefixes × 5 nouns = 400 unique Ramadan themes!
}
