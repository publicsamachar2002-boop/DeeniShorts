import {
  AyatAnimation,
  BackdropPhotoId,
  BaseBackdropPhotoId,
  BorderStyle,
  DepthMotifType,
  IslamicTheme,
  LightEffectType,
  ParticleType,
  PatternType,
  ThemeCollection,
  ThemeFontPair,
} from "../types";
import { buildDuaTasbeehThemes } from "./duaTasbeehThemes";
import { buildNaturalFlowersThemes } from "./naturalFlowersThemes";
import { buildQudratiNatureThemes } from "./qudratiNatureThemes";
import { buildQudratiNatureWonders } from "./qudratiNatureWonders";
import { buildRamadanThemes } from "./ramadanThemes";

export const BACKDROP_PHOTOS: Record<
  BaseBackdropPhotoId,
  { label: string; src: string; hint: string; tone?: "dark" | "light" }
> = {
  none: { label: "Theme Canvas Only", src: "", hint: "Pure procedural Islamic art" },
  dome_gold_mosaic: {
    label: "Imperial Gold Dome",
    src: "/src/assets/images/bg_dome_gold_mosaic_1798619541875.jpg",
    hint: "Gold-leaf & lapis mosque vault",
    tone: "dark",
  },
  petra_lanterns: {
    label: "Canyon Lanterns",
    src: "/src/assets/images/bg_petra_lanterns_1798619542451.jpg",
    hint: "Sandstone gorge & amber glow",
    tone: "dark",
  },
  mughal_jharokha: {
    label: "Mughal Marble Dawn",
    src: "/src/assets/images/bg_mughal_jharokha_1798619543299.jpg",
    hint: "Scalloped arch & misty river",
    tone: "light",
  },
  moroccan_riad: {
    label: "Emerald Zellige Riad",
    src: "/src/assets/images/bg_moroccan_riad_1798619542693.jpg",
    hint: "Twilight pool & floating candles",
    tone: "dark",
  },
  desert_mirage_moon: {
    label: "Mirror Salt Crescent",
    src: "/src/assets/images/bg_desert_mirage_moon_1798619543977.jpg",
    hint: "Reflective moon & Milky Way",
    tone: "dark",
  },
  andalusian_cypress: {
    label: "Moonlit Cypress Arch",
    src: "/src/assets/images/bg_andalusian_cypress_1798619544871.jpg",
    hint: "Alhambra walkway & evening mist",
    tone: "dark",
  },
  ramadan_fanous_street: {
    label: "Cairo Fanous Street",
    src: "/src/assets/images/bg_ramadan_fanous_street_1798602808249.jpg",
    hint: "Old Cairo hanging lanterns",
    tone: "dark",
  },
  ramadan_iftar_table: {
    label: "Iftar Dates & Dallah",
    src: "/src/assets/images/bg_ramadan_iftar_table_1798602808726.jpg",
    hint: "Candlelit mashrabiya dusk",
    tone: "dark",
  },
  ramadan_qadr_sky: {
    label: "Laylatul Qadr Sky",
    src: "/src/assets/images/bg_ramadan_qadr_sky_1798602807654.jpg",
    hint: "Golden aurora & crescent",
    tone: "dark",
  },
  ramadan_suhoor_window: {
    label: "Suhoor Arch Window",
    src: "/src/assets/images/bg_ramadan_suhoor_window_1798602807398.jpg",
    hint: "Pre-dawn crescent & lamp",
    tone: "dark",
  },
  ramadan_taraweeh_hall: {
    label: "Taraweeh Hall",
    src: "/src/assets/images/bg_ramadan_taraweeh_hall_1798602808396.jpg",
    hint: "Emerald arches & chandeliers",
    tone: "dark",
  },
  ramadan_eid_crescent: {
    label: "Eid Dawn Crescent",
    src: "/src/assets/images/bg_ramadan_eid_crescent_1798602809759.jpg",
    hint: "White mosque & mirror pool",
    tone: "light",
  },
  alhambra_arches: {
    label: "Alhambra Arches",
    src: "/src/assets/images/bg_alhambra_arches_1798598267345.jpg",
    hint: "Carved stucco & sunbeams",
    tone: "dark",
  },
  kaaba_night: {
    label: "Sanctuary Night",
    src: "/src/assets/images/bg_kaaba_night_1798598267025.jpg",
    hint: "Starry marble colonnade",
    tone: "dark",
  },
  blue_mosque: {
    label: "Sapphire Dome",
    src: "/src/assets/images/bg_blue_mosque_1798598265952.jpg",
    hint: "Ottoman dome & chandeliers",
    tone: "dark",
  },
  samarkand_tile: {
    label: "Samarkand Portal",
    src: "/src/assets/images/bg_samarkand_tile_1798598268325.jpg",
    hint: "Turquoise & lapis mosaic",
    tone: "dark",
  },
  mosque_courtyard: {
    label: "Twilight Courtyard",
    src: "/src/assets/images/backdrop_mosque_courtyard_1798595575328.jpg",
    hint: "Marble arches & lanterns",
    tone: "dark",
  },
  golden_lanterns: {
    label: "Moroccan Lanterns",
    src: "/src/assets/images/backdrop_golden_lanterns_1798595577345.jpg",
    hint: "Brass lanterns & warm bokeh",
    tone: "dark",
  },
  crescent_nebula: {
    label: "Crescent Sky",
    src: "/src/assets/images/bg_crescent_nebula_1798598267468.jpg",
    hint: "Golden moon & Milky Way",
    tone: "dark",
  },
  desert_crescent: {
    label: "Desert Crescent",
    src: "/src/assets/images/backdrop_desert_crescent_1798595575282.jpg",
    hint: "Midnight dunes & crescent",
    tone: "dark",
  },
  rain_mashrabiya: {
    label: "Rain Mashrabiya",
    src: "/src/assets/images/bg_rain_mashrabiya_1798598268609.jpg",
    hint: "Raindrops & amber lattice",
    tone: "dark",
  },
  emerald_garden: {
    label: "Emerald Pool",
    src: "/src/assets/images/bg_emerald_garden_1798598268661.jpg",
    hint: "Mughal reflecting arches",
    tone: "dark",
  },
  stained_glass: {
    label: "Stained Glass",
    src: "/src/assets/images/bg_stained_glass_1798598281734.jpg",
    hint: "Jewel light mosaic hall",
    tone: "dark",
  },
  brass_incense: {
    label: "Bakhoor Smoke",
    src: "/src/assets/images/bg_brass_incense_1798598281428.jpg",
    hint: "Antique brass & gold haze",
    tone: "dark",
  },
  snow_minaret: {
    label: "Winter Minaret",
    src: "/src/assets/images/bg_snow_minaret_1798598282530.jpg",
    hint: "Soft snow & amber glow",
    tone: "dark",
  },
  sahara_dunes: {
    label: "Sahara Gold",
    src: "/src/assets/images/bg_sahara_dunes_1798598281316.jpg",
    hint: "Sculptural sunset dunes",
    tone: "dark",
  },
  olive_grove: {
    label: "Olive Morning",
    src: "/src/assets/images/bg_olive_grove_1798598281907.jpg",
    hint: "Golden mist & sunbeams",
    tone: "dark",
  },
  ocean_twilight: {
    label: "Ocean Crescent",
    src: "/src/assets/images/bg_ocean_twilight_1798598282982.jpg",
    hint: "Mirror sea & dawn moon",
    tone: "dark",
  },
  madinah_canopy: {
    label: "Sunset Canopy",
    src: "/src/assets/images/bg_madinah_canopy_1798598280485.jpg",
    hint: "Warm peach marble arches",
    tone: "light",
  },
  fajr_dome: {
    label: "Fajr Marble Dome",
    src: "/src/assets/images/backdrop_fajr_dome_1798595576224.jpg",
    hint: "Dawn sky & serene minaret",
    tone: "light",
  },
  manuscript_gold: {
    label: "Gold Parchment",
    src: "/src/assets/images/bg_manuscript_gold_1798598268610.jpg",
    hint: "Illuminated ivory page",
    tone: "light",
  },
  white_archway: {
    label: "Alabaster Hall",
    src: "/src/assets/images/bg_white_archway_1798598283070.jpg",
    hint: "Minimal ivory colonnade",
    tone: "light",
  },
};

const LIGHT_BACKDROPS: BackdropPhotoId[] = [
  "ramadan_eid_crescent",
  "manuscript_gold",
  "white_archway",
  "madinah_canopy",
  "fajr_dome",
  "olive_grove",
];

const COLLECTION_BACKDROPS: Record<ThemeCollection, BackdropPhotoId[]> = {
  "Flowers & Landscapes": ["none"],
  "Duas & Tasbeeh": [
    "manuscript_gold",
    "madinah_canopy",
    "kaaba_night",
    "fajr_dome",
    "rain_mashrabiya",
    "emerald_garden",
    "crescent_nebula",
    "alhambra_arches",
    "white_archway",
  ],
  "Ramadan Specials": [
    "ramadan_fanous_street",
    "ramadan_iftar_table",
    "ramadan_qadr_sky",
    "ramadan_suhoor_window",
    "ramadan_taraweeh_hall",
    "ramadan_eid_crescent",
    "golden_lanterns",
    "kaaba_night",
    "crescent_nebula",
  ],
  "Mosque Architecture": [
    "alhambra_arches",
    "blue_mosque",
    "samarkand_tile",
    "mosque_courtyard",
    "stained_glass",
    "kaaba_night",
    "emerald_garden",
    "snow_minaret",
    "madinah_canopy",
  ],
  "Celestial & Night": [
    "crescent_nebula",
    "desert_crescent",
    "kaaba_night",
    "ocean_twilight",
    "snow_minaret",
    "rain_mashrabiya",
    "mosque_courtyard",
  ],
  "Ramadan & Eid": [
    "golden_lanterns",
    "brass_incense",
    "rain_mashrabiya",
    "kaaba_night",
    "crescent_nebula",
    "madinah_canopy",
    "mosque_courtyard",
    "blue_mosque",
  ],
  "Sacred Geometry": [
    "blue_mosque",
    "samarkand_tile",
    "stained_glass",
    "alhambra_arches",
    "rain_mashrabiya",
    "manuscript_gold",
    "emerald_garden",
  ],
  "Holy Cities": [
    "kaaba_night",
    "madinah_canopy",
    "fajr_dome",
    "mosque_courtyard",
    "sahara_dunes",
    "desert_crescent",
    "alhambra_arches",
  ],
  "Nature & Creation": [
    "olive_grove",
    "emerald_garden",
    "ocean_twilight",
    "sahara_dunes",
    "snow_minaret",
    "desert_crescent",
    "crescent_nebula",
  ],
  "Quranic Manuscripts": [
    "manuscript_gold",
    "brass_incense",
    "alhambra_arches",
    "samarkand_tile",
    "stained_glass",
    "white_archway",
  ],
  "Minimal & Modern": [
    "white_archway",
    "madinah_canopy",
    "ocean_twilight",
    "rain_mashrabiya",
    "brass_incense",
    "crescent_nebula",
    "fajr_dome",
  ],
  "Sunsets & Dawn": [
    "sahara_dunes",
    "madinah_canopy",
    "ocean_twilight",
    "olive_grove",
    "fajr_dome",
    "emerald_garden",
    "desert_crescent",
  ],
  "Spiritual Moods": [
    "rain_mashrabiya",
    "brass_incense",
    "emerald_garden",
    "ocean_twilight",
    "snow_minaret",
    "golden_lanterns",
    "olive_grove",
    "crescent_nebula",
  ],
};

const COLLECTION_LIGHT_EFFECTS: Record<ThemeCollection, LightEffectType[]> = {
  "Flowers & Landscapes": ["godRays", "mirroredWater", "auroraVeil", "horizonDawn", "prismCaustics", "pulseHalo", "softVignette"],
  "Duas & Tasbeeh": ["godRays", "pulseHalo", "auroraVeil", "horizonDawn", "sideWindow", "mirroredWater", "lanternGlow", "softVignette"],
  "Ramadan Specials": ["ramadanGarland", "qadrBurst", "iftarEmbers", "crescentEclipse", "lanternGlow", "auroraVeil", "crescentBeam", "godRays"],
  "Mosque Architecture": ["sideWindow", "prismCaustics", "godRays", "pulseHalo", "lanternGlow", "mirroredWater"],
  "Celestial & Night": ["auroraVeil", "crescentBeam", "starBurst", "pulseHalo", "softVignette", "horizonDawn"],
  "Ramadan & Eid": ["ramadanGarland", "lanternGlow", "iftarEmbers", "crescentEclipse", "incenseWisps", "qadrBurst"],
  "Sacred Geometry": ["prismCaustics", "starBurst", "pulseHalo", "sideWindow", "auroraVeil", "softVignette"],
  "Holy Cities": ["horizonDawn", "godRays", "crescentBeam", "pulseHalo", "auroraVeil", "lanternGlow"],
  "Nature & Creation": ["mirroredWater", "horizonDawn", "auroraVeil", "sideWindow", "incenseWisps", "godRays"],
  "Quranic Manuscripts": ["sideWindow", "softVignette", "incenseWisps", "pulseHalo", "prismCaustics", "godRays"],
  "Minimal & Modern": ["softVignette", "sideWindow", "pulseHalo", "horizonDawn", "crescentBeam", "mirroredWater"],
  "Sunsets & Dawn": ["horizonDawn", "mirroredWater", "auroraVeil", "godRays", "crescentBeam", "incenseWisps"],
  "Spiritual Moods": ["incenseWisps", "auroraVeil", "lanternGlow", "mirroredWater", "pulseHalo", "softVignette"],
};

const COLLECTION_DEPTH_MOTIFS: Record<ThemeCollection, DepthMotifType[]> = {
  "Flowers & Landscapes": ["none3D", "petalsSpiral3D", "crescentOrbit3D"],
  "Duas & Tasbeeh": ["prayerBeads3D", "octagram3D", "domeWire3D", "crescentOrbit3D", "archColonnade3D", "petalsSpiral3D", "astrolabe3D"],
  "Ramadan Specials": ["hilalStar3D", "fanousCluster3D", "prayerBeads3D", "archColonnade3D", "astrolabe3D", "domeWire3D", "crescentOrbit3D"],
  "Mosque Architecture": ["domeWire3D", "muqarnasTunnel3D", "octagram3D", "lanternSwing3D", "none3D"],
  "Celestial & Night": ["astrolabe3D", "crescentOrbit3D", "petalsSpiral3D", "octagram3D", "none3D"],
  "Ramadan & Eid": ["fanousCluster3D", "hilalStar3D", "prayerBeads3D", "lanternSwing3D", "crescentOrbit3D"],
  "Sacred Geometry": ["octagram3D", "muqarnasTunnel3D", "astrolabe3D", "domeWire3D", "petalsSpiral3D"],
  "Holy Cities": ["domeWire3D", "muqarnasTunnel3D", "crescentOrbit3D", "octagram3D", "none3D"],
  "Nature & Creation": ["petalsSpiral3D", "crescentOrbit3D", "none3D", "astrolabe3D", "domeWire3D"],
  "Quranic Manuscripts": ["octagram3D", "none3D", "muqarnasTunnel3D", "astrolabe3D"],
  "Minimal & Modern": ["none3D", "crescentOrbit3D", "muqarnasTunnel3D", "astrolabe3D"],
  "Sunsets & Dawn": ["crescentOrbit3D", "petalsSpiral3D", "none3D", "domeWire3D", "astrolabe3D"],
  "Spiritual Moods": ["petalsSpiral3D", "lanternSwing3D", "crescentOrbit3D", "none3D", "domeWire3D"],
};

const ALL_AYAT_ANIMS: AyatAnimation[] = [
  "ramadanGlow",
  "hilalReveal",
  "celestialReveal",
  "wordByWord",
  "goldenShimmer",
  "typewriterNoor",
  "zoomMajesty",
  "floatingLight",
  "perspectiveRise",
  "fadeSerene",
];

export const THEME_COLLECTIONS: ThemeCollection[] = [
  "Flowers & Landscapes",
  "Duas & Tasbeeh",
  "Ramadan Specials",
  "Mosque Architecture",
  "Celestial & Night",
  "Ramadan & Eid",
  "Sacred Geometry",
  "Holy Cities",
  "Nature & Creation",
  "Quranic Manuscripts",
  "Minimal & Modern",
  "Sunsets & Dawn",
  "Spiritual Moods",
];

// Carefully tuned color palettes (bg1, bg2, bg3, accent, glow, isLight)
type PaletteTuple = [string, string, string, string, string, boolean];

const COLLECTION_PALETTES: Record<ThemeCollection, PaletteTuple[]> = {
  "Flowers & Landscapes": [
    ["#051D26", "#0E485B", "#021017", "#7EE8F5", "#1D9CB0", false],
    ["#240A14", "#52162D", "#12040A", "#FFA6BD", "#9E2B57", false],
    ["#082118", "#164A37", "#04120D", "#9FF0C0", "#2A8F6B", false],
    ["#0B1622", "#1E3852", "#060D14", "#B8D9F8", "#3B6B99", false],
  ],
  "Duas & Tasbeeh": [
    ["#081E1A", "#133F36", "#04120F", "#F2CE79", "#2D7D69", false],
    ["#071C1E", "#0F3A40", "#031012", "#6EE7D2", "#1F828A", false],
    ["#070E22", "#12244D", "#040814", "#F2CE84", "#2B4D8F", false],
    ["#F6F1E6", "#EAE0CD", "#DDD0B6", "#8F6524", "#FFFDF7", true],
  ],
  "Ramadan Specials": [
    ["#0C241C", "#184234", "#071712", "#F3CF7A", "#2F7D60", false],
    ["#1D120A", "#3B2413", "#120B06", "#F7C86A", "#9E5C25", false],
    ["#071A24", "#103242", "#041017", "#F3CF7A", "#2C7691", false],
    ["#F7F3EB", "#ECE4D4", "#DFD4BF", "#9E7028", "#FFFFFF", true],
  ],
  "Mosque Architecture": [
    ["#0A1F24", "#12323A", "#08171B", "#D7B267", "#2B6B74", false],
    ["#1A130F", "#342419", "#120D0A", "#E3BA74", "#8B5A2B", false],
    ["#0B2130", "#163B54", "#081824", "#DEC07C", "#2A6D94", false],
    ["#1C1B18", "#35312A", "#131210", "#CFB078", "#6B5D44", false],
    ["#0E261E", "#194234", "#091A14", "#DFBC6E", "#2D775C", false],
    ["#2B1612", "#4B261E", "#1C0E0B", "#E8BE78", "#8F4A39", false],
    ["#13222E", "#213E52", "#0D1720", "#D3B982", "#3B6C8C", false],
    ["#F3EFE6", "#E5DDD0", "#D9CEBD", "#8A6932", "#FFFFFF", true],
    ["#1E1B24", "#362E42", "#141118", "#DFC086", "#5D4B73", false],
    ["#0F282B", "#1A464B", "#0A1B1E", "#E6C78A", "#2C7E87", false],
    ["#261E18", "#44362A", "#19130F", "#DEC089", "#7F6449", false],
    ["#101D28", "#1F364A", "#0A131B", "#E0B96B", "#3A6484", false],
    ["#1D2620", "#2F4135", "#131915", "#D6BB79", "#51735A", false],
  ],
  "Celestial & Night": [
    ["#050A18", "#0C1A38", "#030610", "#E4C678", "#1E3F7A", false],
    ["#090C1C", "#161F42", "#060813", "#C8D5F0", "#384B8A", false],
    ["#06121A", "#0E2938", "#040C12", "#E2C072", "#1F5870", false],
    ["#0D0E1B", "#1F223E", "#080912", "#F0D594", "#404578", false],
    ["#040F16", "#0A2534", "#02090D", "#A8D5E2", "#1E5C75", false],
    ["#110E22", "#261E47", "#0A0815", "#E8CC8C", "#4C3B82", false],
    ["#08141E", "#132E44", "#050D14", "#D8C18A", "#2A5E82", false],
    ["#0D151B", "#1C2E3C", "#080D11", "#CBD6DC", "#3A5A70", false],
    ["#0B0A16", "#1D1938", "#07060E", "#DEC07A", "#3F3570", false],
    ["#071820", "#113647", "#040E14", "#E6C77E", "#246A80", false],
    ["#101220", "#222744", "#0A0B14", "#E0B972", "#444D7D", false],
    ["#060D14", "#102133", "#03080D", "#B8D0E0", "#264B6E", false],
    ["#0E0D17", "#211E33", "#090810", "#F0CF86", "#4B426E", false],
  ],
  "Ramadan & Eid": [
    ["#0D241C", "#184234", "#081712", "#F0C86E", "#2F7D60", false],
    ["#1E120B", "#3B2214", "#130B06", "#F2BE68", "#96532B", false],
    ["#131A2E", "#223154", "#0C111E", "#F1CA78", "#425E96", false],
    ["#241118", "#441E2D", "#170A0F", "#EDC288", "#8A3E59", false],
    ["#0F2126", "#1C3E47", "#0A1519", "#F0C674", "#367382", false],
    ["#1C180E", "#382F1B", "#120F09", "#F3D07E", "#7D6636", false],
    ["#F6F1E6", "#EAE0CD", "#DDD0B6", "#9A6D29", "#FFFFFF", true],
    ["#1B1522", "#352842", "#110D16", "#F0C684", "#6B4E80", false],
    ["#112722", "#1F493F", "#0B1916", "#EBD08A", "#357D6A", false],
    ["#261710", "#4A2C1D", "#180E0A", "#F5CB7A", "#9B5D3A", false],
    ["#0E1F2A", "#1C3D52", "#09141C", "#F2CA74", "#356F91", false],
    ["#20131C", "#3D2336", "#140B12", "#E8C38C", "#7A456A", false],
    ["#152418", "#27442D", "#0E1810", "#ECC978", "#497A53", false],
  ],
  "Sacred Geometry": [
    ["#0B1F29", "#14384A", "#07141A", "#D9B66C", "#296985", false],
    ["#0E2622", "#1B4A42", "#091916", "#DFC27E", "#327D6F", false],
    ["#1C1915", "#352F26", "#12100D", "#D6A864", "#705D43", false],
    ["#11192D", "#1F2E54", "#0A101D", "#E2C37E", "#3B5591", false],
    ["#261614", "#472925", "#180E0C", "#DFAF72", "#874E45", false],
    ["#142021", "#253D3F", "#0C1515", "#D4B97E", "#426E70", false],
    ["#1A1D24", "#2F3542", "#111318", "#D9BE82", "#535E75", false],
    ["#0C231D", "#174237", "#081713", "#E3C070", "#2A7360", false],
    ["#211B18", "#3D322C", "#15110F", "#DEB57C", "#755E50", false],
    ["#0F1D2C", "#1C3652", "#0A131C", "#D6B87A", "#33608A", false],
    ["#F1ECE2", "#E2D9C9", "#D4C8B4", "#6B522D", "#FFFFFF", true],
    ["#171E26", "#2B3847", "#0E1318", "#E0BE74", "#4A627A", false],
    ["#1D1419", "#382630", "#120D10", "#DFBA82", "#6E485C", false],
  ],
  "Holy Cities": [
    ["#0A0B0D", "#171A1E", "#050607", "#E6C167", "#3D3520", false],
    ["#0C241B", "#184735", "#071711", "#E6C87D", "#2E7D5E", false],
    ["#1D1712", "#382C22", "#120E0B", "#DFBC7A", "#785D43", false],
    ["#F4F2EC", "#E8E4D8", "#DAD4C4", "#7D6639", "#FFFFFF", true],
    ["#0E2229", "#1B424F", "#09161B", "#E8C674", "#306E82", false],
    ["#1A1F24", "#2E3842", "#111418", "#DCC082", "#516475", false],
    ["#241612", "#442A21", "#170E0B", "#E5BD7A", "#855440", false],
    ["#10211E", "#1E3E38", "#0A1513", "#E2C37E", "#346C61", false],
    ["#1B1814", "#332E26", "#110F0C", "#E0B96B", "#6B5E48", false],
    ["#14202C", "#253C52", "#0D151C", "#E4C57A", "#3F6487", false],
    ["#1E1C1A", "#383430", "#131210", "#DBC088", "#695F55", false],
    ["#0D1F18", "#183B2E", "#081410", "#DFBA6C", "#2B6650", false],
    ["#221916", "#402F2A", "#15100E", "#E6C484", "#7D594D", false],
  ],
  "Nature & Creation": [
    ["#132018", "#233B2C", "#0C140F", "#D8BC7A", "#3E664B", false],
    ["#0F2120", "#1D403D", "#091514", "#DFC388", "#356E68", false],
    ["#1F1C14", "#3B3424", "#14120D", "#E2BE72", "#706240", false],
    ["#102026", "#1E3E4A", "#0A1519", "#D7B984", "#366B7D", false],
    ["#241B16", "#453329", "#17110E", "#E4BF84", "#82614E", false],
    ["#17221B", "#2A4032", "#0F1611", "#D6C08A", "#486E55", false],
    ["#141D22", "#263740", "#0D1316", "#D9B97E", "#426170", false],
    ["#231A14", "#423025", "#16100C", "#E8C174", "#7E5B44", false],
    ["#19211F", "#2F3E3A", "#101514", "#D8BE82", "#516B64", false],
    ["#1D2218", "#37422C", "#13160F", "#E0C47C", "#61734C", false],
    ["#161E24", "#293842", "#0E1317", "#C8D3D8", "#486273", false],
    ["#261918", "#472E2C", "#18100F", "#E6BD88", "#825552", false],
    ["#11241E", "#204539", "#0B1713", "#DEC178", "#367360", false],
  ],
  "Quranic Manuscripts": [
    ["#EFE7D6", "#E2D6BD", "#D3C4A5", "#8B6328", "#FAF6EE", true],
    ["#17130E", "#2D241B", "#0F0C09", "#E2B969", "#695134", false],
    ["#121B28", "#21324A", "#0B111A", "#E6C16C", "#3D587D", false],
    ["#211410", "#3E261E", "#150C0A", "#E8BD74", "#784839", false],
    ["#11221B", "#1F4032", "#0A1611", "#E5C272", "#386B55", false],
    ["#F4EDE0", "#E8DEC9", "#D9CCB2", "#6E5228", "#FDFBF7", true],
    ["#1B1813", "#332D23", "#110F0C", "#E4BE74", "#665942", false],
    ["#1E151B", "#3A2834", "#130D11", "#E2BD82", "#704D64", false],
    ["#132124", "#243E44", "#0C1517", "#E6C474", "#3E6973", false],
    ["#ECE3CF", "#DED2B8", "#CEBF9F", "#7A4C24", "#F8F3E8", true],
    ["#1C1A16", "#353129", "#12110E", "#DFBD7A", "#665E4D", false],
    ["#101D26", "#1E3647", "#0A1319", "#E3C072", "#36607D", false],
    ["#231A15", "#423027", "#16100D", "#E6C27D", "#7C5A49", false],
  ],
  "Minimal & Modern": [
    ["#0C0E0D", "#171B19", "#080A09", "#C8A252", "#2D3632", false],
    ["#F5F3EE", "#ECE8E0", "#E1DCD1", "#7D6230", "#FFFFFF", true],
    ["#121514", "#202624", "#0C0E0E", "#D1B77E", "#3A4541", false],
    ["#161616", "#262626", "#0F0F0F", "#D9BC7E", "#444444", false],
    ["#14181D", "#222933", "#0D1014", "#CBB37A", "#3A4757", false],
    ["#ECEAE4", "#E1DDD4", "#D4CFC3", "#4F4637", "#F8F7F3", true],
    ["#1A1817", "#2E2A28", "#11100F", "#D4B684", "#544C47", false],
    ["#111917", "#1E2D29", "#0B100F", "#D2B778", "#354F48", false],
    ["#181A1F", "#282C35", "#101216", "#C9B486", "#454D5C", false],
    ["#EFECE6", "#E5E0D6", "#D9D2C4", "#5C5242", "#FAF8F5", true],
    ["#151715", "#242824", "#0E100E", "#CEB97A", "#414A41", false],
    ["#1C1A19", "#302C2A", "#121110", "#D9BA7C", "#574F4B", false],
    ["#101518", "#1D262C", "#0A0D0F", "#C8B68A", "#33434E", false],
  ],
  "Sunsets & Dawn": [
    ["#141C2B", "#3B313B", "#5E3F35", "#F2C77E", "#9E6648", false],
    ["#1F1521", "#4A2738", "#2B181E", "#F0BE82", "#994C62", false],
    ["#101B29", "#283D52", "#47463F", "#F1CA82", "#7C755F", false],
    ["#241313", "#522823", "#2E1712", "#F2C278", "#9E4F3D", false],
    ["#0E1826", "#23364D", "#3B3438", "#E9C58A", "#685C66", false],
    ["#26181A", "#573234", "#36201D", "#F3CC8A", "#A3605D", false],
    ["#1A1B2E", "#3D314A", "#593E41", "#F1CA88", "#8C6368", false],
    ["#241A12", "#543620", "#2C1D13", "#F4CE7C", "#9E6B40", false],
    ["#121E29", "#2E4354", "#4D4540", "#EDC988", "#807368", false],
    ["#1D141F", "#452A3F", "#2E1E2B", "#F0C58A", "#855273", false],
    ["#261611", "#573121", "#331D15", "#F5CB7E", "#A35E40", false],
    ["#131A26", "#2C3B4D", "#3B322C", "#ECC684", "#705D50", false],
    ["#21171F", "#4C2E3F", "#382524", "#F2C886", "#965D6E", false],
  ],
  "Spiritual Moods": [
    ["#0F1F20", "#1B3B3D", "#0A1415", "#DEC17E", "#31696E", false],
    ["#1A1712", "#332C20", "#110F0C", "#E6C272", "#695A40", false],
    ["#121B26", "#213347", "#0C1219", "#C8D5E0", "#3D5C80", false],
    ["#131426", "#24274A", "#0C0D19", "#E2C47C", "#444985", false],
    ["#21151B", "#402733", "#150D11", "#EABFA0", "#7A4C60", false],
    ["#0E221D", "#1A4036", "#091613", "#D8C284", "#2E705F", false],
    ["#1B1E1A", "#333930", "#111310", "#E4C57A", "#5C6655", false],
    ["#221A11", "#423220", "#16100A", "#F0C872", "#82613C", false],
    ["#131B20", "#24343E", "#0C1114", "#D8BE86", "#425E70", false],
    ["#0F1926", "#1D314A", "#0A1019", "#DCE2EA", "#375A85", false],
    ["#1E1918", "#3B302E", "#13100F", "#E6C488", "#705B56", false],
    ["#102124", "#1E3E44", "#0A1517", "#E2C47A", "#346B75", false],
    ["#191722", "#312C42", "#100F16", "#DEC288", "#5B527A", false],
  ],
};

// 26 unique curated theme names & Arabic motifs per collection (total 260!)
const COLLECTION_ITEMS: Record<
  ThemeCollection,
  Array<{ name: string; arabicMotif: string; mood: string; backdrop?: BackdropPhotoId }>
> = {
  "Flowers & Landscapes": [
    { name: "Crystal Waterfall", arabicMotif: "وَأَنزَلَ مَاءً", mood: "Refreshing", backdrop: "none" },
  ],
  "Duas & Tasbeeh": [],
  "Ramadan Specials": [],
  "Mosque Architecture": [
    { name: "Cordoba Arches", arabicMotif: "قُرْطُبَة", mood: "Timeless", backdrop: "mosque_courtyard" },
    { name: "Alhambra Gold", arabicMotif: "الْحَمْرَاء", mood: "Regal", backdrop: "golden_lanterns" },
    { name: "Samarkand Turquoise", arabicMotif: "سَمَرْقَنْد", mood: "Serene" },
    { name: "Ottoman Marble", arabicMotif: "عُثْمَانِي", mood: "Refined" },
    { name: "Isfahan Emerald", arabicMotif: "أَصْفَهَان", mood: "Classical" },
    { name: "Mamluk Sandstone", arabicMotif: "مَمْلُوكِي", mood: "Warm" },
    { name: "Blue Mosque Dome", arabicMotif: "الْقُبَّة", mood: "Majestic", backdrop: "mosque_courtyard" },
    { name: "Sheikh Zayed Ivory", arabicMotif: "نُور", mood: "Pure", backdrop: "fajr_dome" },
    { name: "Fatimid Twilight", arabicMotif: "فَاطِمِي", mood: "Quiet" },
    { name: "Bursa Tilework", arabicMotif: "بُورْصَة", mood: "Artisan" },
    { name: "Qutb Courtyard", arabicMotif: "رِوَاق", mood: "Historic" },
    { name: "Iznik Ceramic", arabicMotif: "إِزْنِيق", mood: "Crisp" },
    { name: "Granada Shadow", arabicMotif: "غَرْنَاطَة", mood: "Poetic" },
    { name: "Damascus Cloister", arabicMotif: "دِمَشْق", mood: "Calm" },
    { name: "Cairo Minaret", arabicMotif: "مِئْذَنَة", mood: "Sacred", backdrop: "fajr_dome" },
    { name: "Fez Courtyard", arabicMotif: "فَاس", mood: "Intimate", backdrop: "mosque_courtyard" },
    { name: "Marrakesh Terracotta", arabicMotif: "مُرَّاكُش", mood: "Earthy" },
    { name: "Suleymaniye Slate", arabicMotif: "سُلَيْمَانِيَّة", mood: "Dignified" },
    { name: "Konya Sanctuary", arabicMotif: "قُونْيَا", mood: "Reflective" },
    { name: "Bukhara Cupola", arabicMotif: "بُخَارَى", mood: "Deep" },
    { name: "Andalusian Arcade", arabicMotif: "أَنْدَلُسِي", mood: "Graceful" },
    { name: "Mihrab Lantern", arabicMotif: "مِحْرَاب", mood: "Warm", backdrop: "golden_lanterns" },
    { name: "Qiblah Symmetry", arabicMotif: "قِبْلَة", mood: "Balanced" },
    { name: "Minbar Walnut", arabicMotif: "مِنْبَر", mood: "Grounded" },
    { name: "Riad Fountain", arabicMotif: "نَافُورَة", mood: "Tranquil" },
    { name: "Seljuk Relief", arabicMotif: "سَلْجُوقِي", mood: "Noble" },
  ],
  "Celestial & Night": [
    { name: "Laylat al-Qadr", arabicMotif: "لَيْلَةُ الْقَدْر", mood: "Sacred", backdrop: "desert_crescent" },
    { name: "Crescent Indigo", arabicMotif: "هِلَال", mood: "Quiet", backdrop: "desert_crescent" },
    { name: "Tahajjud Midnight", arabicMotif: "تَهَجُّد", mood: "Still" },
    { name: "Qamar Silver", arabicMotif: "قَمَر", mood: "Soft" },
    { name: "Starlit Mihrab", arabicMotif: "نُجُوم", mood: "Contemplative" },
    { name: "Velvet Firmament", arabicMotif: "سَمَاء", mood: "Vast" },
    { name: "Medina Night", arabicMotif: "لَيْل", mood: "Peaceful", backdrop: "mosque_courtyard" },
    { name: "Silver Horizon", arabicMotif: "أُفُق", mood: "Hushed" },
    { name: "Constellation Veil", arabicMotif: "كَوَاكِب", mood: "Dreamy" },
    { name: "Isha Deep Teal", arabicMotif: "عِشَاء", mood: "Calm" },
    { name: "Eclipse Brass", arabicMotif: "خُسُوف", mood: "Dramatic" },
    { name: "Astrolabe Sky", arabicMotif: "أَسْطُرْلَاب", mood: "Classical" },
    { name: "Nocturne Lantern", arabicMotif: "فَانُوس", mood: "Warm", backdrop: "golden_lanterns" },
    { name: "Desert Milky Way", arabicMotif: "مَجَرَّة", mood: "Awed", backdrop: "desert_crescent" },
    { name: "Moonlit Dunes", arabicMotif: "كُثْبَان", mood: "Minimal" },
    { name: "Polaris Calm", arabicMotif: "قُطْب", mood: "Steady" },
    { name: "Sapphire Vigil", arabicMotif: "قِيَام", mood: "Devotional" },
    { name: "Midnight Courtyard", arabicMotif: "سُكُون", mood: "Serene" },
    { name: "Lunar Mist", arabicMotif: "ضَبَاب", mood: "Airy" },
    { name: "Deep Space Dua", arabicMotif: "دُعَاء", mood: "Infinite" },
    { name: "Night Rain Glass", arabicMotif: "مَطَر", mood: "Soothing" },
    { name: "Horizon Star", arabicMotif: "نَجْم", mood: "Hopeful" },
    { name: "Astral Lapis", arabicMotif: "لَازَوَرْد", mood: "Rich" },
    { name: "Twilight Whisper", arabicMotif: "هَمْس", mood: "Tender" },
    { name: "Obsidian Sky", arabicMotif: "ظَلَام", mood: "Bold" },
    { name: "Third of Night", arabicMotif: "سَحَر", mood: "Sacred" },
  ],
  "Ramadan & Eid": [
    { name: "Ramadan Emerald", arabicMotif: "رَمَضَان", mood: "Blessed", backdrop: "golden_lanterns" },
    { name: "Fanous Amber", arabicMotif: "فَانُوس", mood: "Glowing", backdrop: "golden_lanterns" },
    { name: "Taraweeh Indigo", arabicMotif: "تَرَاوِيح", mood: "Reverent", backdrop: "mosque_courtyard" },
    { name: "Hilal Rose", arabicMotif: "هِلَال", mood: "Warm" },
    { name: "Iftar Courtyard", arabicMotif: "إِفْطَار", mood: "Gathering" },
    { name: "Suhoor Lantern", arabicMotif: "سُحُور", mood: "Quiet" },
    { name: "Eid Ivory Pearl", arabicMotif: "عِيد مُبَارَك", mood: "Joyful" },
    { name: "Mubarak Plum", arabicMotif: "مُبَارَك", mood: "Festive" },
    { name: "Zakat Gold", arabicMotif: "زَكَاة", mood: "Generous" },
    { name: "Dates & Oud", arabicMotif: "تَمْر", mood: "Rich" },
    { name: "Shawwal Crescent", arabicMotif: "شَوَّال", mood: "Hopeful", backdrop: "desert_crescent" },
    { name: "Rosewater Silk", arabicMotif: "وَرْد", mood: "Gentle" },
    { name: "Kareem Pine", arabicMotif: "كَرِيم", mood: "Noble" },
    { name: "Blessed Nights", arabicMotif: "عَشْر", mood: "Reflective" },
    { name: "Eid al-Adha Sand", arabicMotif: "أَضْحَى", mood: "Warm" },
    { name: "Fitr Morning", arabicMotif: "فِطْر", mood: "Bright", backdrop: "fajr_dome" },
    { name: "Sadaqah Glow", arabicMotif: "صَدَقَة", mood: "Kind" },
    { name: "Lantern Garland", arabicMotif: "أَنْوَار", mood: "Celebratory" },
    { name: "Bukhoor Charcoal", arabicMotif: "بُخُور", mood: "Atmospheric" },
    { name: "Jumuah Mubarak", arabicMotif: "جُمُعَة", mood: "Crisp" },
    { name: "Maghrib Call", arabicMotif: "أَذَان", mood: "Timely" },
    { name: "Festive Brass", arabicMotif: "نُحَاس", mood: "Classic" },
    { name: "Khatm Completion", arabicMotif: "خَتْم", mood: "Graceful" },
    { name: "Eid Saffron", arabicMotif: "زَعْفَرَان", mood: "Luminous" },
    { name: "Itikaf Retreat", arabicMotif: "اعْتِكَاف", mood: "Solitary" },
    { name: "Ramadan Calm", arabicMotif: "طُمَأْنِينَة", mood: "Peaceful" },
  ],
  "Sacred Geometry": [
    { name: "Khatam Octagon", arabicMotif: "خَاتَم", mood: "Precise" },
    { name: "Zellige Teal", arabicMotif: "زَلِّيج", mood: "Vibrant" },
    { name: "Girih Bronze", arabicMotif: "زَخْرَفَة", mood: "Architectural" },
    { name: "Twelve-Fold Star", arabicMotif: "نَجْمَة", mood: "Harmonious" },
    { name: "Mashrabiya Lattice", arabicMotif: "مَشْرَبِيَّة", mood: "Intricate" },
    { name: "Arabesque Jade", arabicMotif: "تَوْرِيق", mood: "Flowing" },
    { name: "Symmetry Obsidian", arabicMotif: "تَنَاظُر", mood: "Modern" },
    { name: "Rosette Emerald", arabicMotif: "وَرْدَة", mood: "Ornate" },
    { name: "Terracotta Tessella", arabicMotif: "فُسَيْفِسَاء", mood: "Tactile" },
    { name: "Hexagonal Lapis", arabicMotif: "سُدَاسِي", mood: "Noble" },
    { name: "Marble Inlay", arabicMotif: "رُخَام", mood: "Pure" },
    { name: "Ironwork Slate", arabicMotif: "نَقْش", mood: "Sharp" },
    { name: "Burgundy Medallion", arabicMotif: "شَمْسَة", mood: "Classic" },
    { name: "Muqarnas Vault", arabicMotif: "مُقَرْنَص", mood: "Deep" },
    { name: "Compass Gold", arabicMotif: "هَنْدَسَة", mood: "Balanced" },
    { name: "Interlace Pewter", arabicMotif: "تَشَابُك", mood: "Subtle" },
    { name: "Carved Cedar", arabicMotif: "أَرْز", mood: "Warm" },
    { name: "Eight-Point Seal", arabicMotif: "رُبْع", mood: "Timeless" },
    { name: "Lattice Shadow", arabicMotif: "ظِلّ", mood: "Moody" },
    { name: "Stucco Pattern", arabicMotif: "جِبْس", mood: "Fine" },
    { name: "Infinite Weave", arabicMotif: "إِتْقَان", mood: "Rhythmic" },
    { name: "Cobalt Starfield", arabicMotif: "نِظَام", mood: "Structured" },
    { name: "Brass Filigree", arabicMotif: "صِيَاغَة", mood: "Delicate" },
    { name: "Kufic Matrix", arabicMotif: "كُوفِي", mood: "Graphic" },
    { name: "Shatranj Grid", arabicMotif: "مُرَبَّع", mood: "Clean" },
    { name: "Radial Blossom", arabicMotif: "شُعَاع", mood: "Luminous" },
  ],
  "Holy Cities": [
    { name: "Kaaba Kiswah", arabicMotif: "الْكَعْبَة", mood: "Reverent", backdrop: "desert_crescent" },
    { name: "Green Dome", arabicMotif: "الْقُبَّة الْخَضْرَاء", mood: "Beloved", backdrop: "fajr_dome" },
    { name: "Uhud Sandstone", arabicMotif: "أُحُد", mood: "Steadfast" },
    { name: "Quba Alabaster", arabicMotif: "قُبَاء", mood: "Pure", backdrop: "fajr_dome" },
    { name: "Al-Aqsa Teal", arabicMotif: "الْأَقْصَى", mood: "Sacred" },
    { name: "Zamzam Mist", arabicMotif: "زَمْزَم", mood: "Refreshing" },
    { name: "Mount Hira", arabicMotif: "حِرَاء", mood: "Reflective", backdrop: "desert_crescent" },
    { name: "Rawdah Emerald", arabicMotif: "الرَّوْضَة", mood: "Peaceful" },
    { name: "Arafah Horizon", arabicMotif: "عَرَفَات", mood: "Expansive" },
    { name: "Muzdalifah Sky", arabicMotif: "مُزْدَلِفَة", mood: "Still" },
    { name: "Mina Dusk", arabicMotif: "مِنَى", mood: "Calm" },
    { name: "Mecca Dawn", arabicMotif: "مَكَّة", mood: "Radiant", backdrop: "fajr_dome" },
    { name: "Madinah Courtyard", arabicMotif: "الْمَدِينَة", mood: "Tender", backdrop: "mosque_courtyard" },
    { name: "Safa & Marwa", arabicMotif: "الصَّفَا", mood: "Graceful" },
    { name: "Haram Marble", arabicMotif: "الْحَرَم", mood: "Bright" },
    { name: "Jerusalem Stone", arabicMotif: "الْقُدْس", mood: "Timeless" },
    { name: "Taif Valley", arabicMotif: "الطَّائِف", mood: "Soft" },
    { name: "Badr Twilight", arabicMotif: "بَدْر", mood: "Solemn" },
    { name: "Hijaz Desert", arabicMotif: "الْحِجَاز", mood: "Earthy" },
    { name: "Jabal al-Nour", arabicMotif: "جَبَل النُّور", mood: "Inspired" },
    { name: "Prophet's Shade", arabicMotif: "مِظَلَّة", mood: "Cool" },
    { name: "Golden Maqam", arabicMotif: "مَقَام", mood: "Sacred" },
    { name: "Cave of Thawr", arabicMotif: "ثَوْر", mood: "Sheltered" },
    { name: "Hebron Sanctuary", arabicMotif: "الْخَلِيل", mood: "Ancient" },
    { name: "Tawaf Spiral", arabicMotif: "طَوَاف", mood: "Meditative" },
    { name: "Baqi Silence", arabicMotif: "سَكِينَة", mood: "Quiet" },
  ],
  "Nature & Creation": [
    { name: "Olive Grove", arabicMotif: "زَيْتُون", mood: "Peaceful" },
    { name: "Oasis Palm", arabicMotif: "وَاحَة", mood: "Refreshing" },
    { name: "Atlas Cedar", arabicMotif: "أَرْز", mood: "Grounded" },
    { name: "Red Sea Depth", arabicMotif: "بَحْر", mood: "Vast" },
    { name: "Desert Wadi", arabicMotif: "وَادِي", mood: "Warm" },
    { name: "Cypress Alley", arabicMotif: "سَرْو", mood: "Quiet" },
    { name: "Rain on Courtyard", arabicMotif: "غَيْث", mood: "Gentle" },
    { name: "Saffron Fields", arabicMotif: "زَعْفَرَان", mood: "Rich" },
    { name: "Fig & Pomegranate", arabicMotif: "تِين", mood: "Abundant" },
    { name: "Meadow Dew", arabicMotif: "نَدَى", mood: "Fresh" },
    { name: "Mountain Mist", arabicMotif: "جَبَل", mood: "Serene" },
    { name: "Cedar Bark", arabicMotif: "تُرَاب", mood: "Earthy" },
    { name: "River Euphrates", arabicMotif: "فُرَات", mood: "Flowing" },
    { name: "Palm Breeze", arabicMotif: "نَخْل", mood: "Calm" },
    { name: "Rose Garden", arabicMotif: "جَنَّة", mood: "Tender" },
    { name: "Autumn Vineyard", arabicMotif: "كَرْم", mood: "Warm" },
    { name: "Silent Canyon", arabicMotif: "صَخْر", mood: "Steady" },
    { name: "Monsoon Clouds", arabicMotif: "سَحَاب", mood: "Reflective" },
    { name: "Sage Steppe", arabicMotif: "مَرْعَى", mood: "Natural" },
    { name: "Golden Wheat", arabicMotif: "سُنْبُلَة", mood: "Bountiful" },
    { name: "Deep Forest", arabicMotif: "شَجَر", mood: "Still" },
    { name: "Coral Horizon", arabicMotif: "مَرْجَان", mood: "Delicate" },
    { name: "Clear Spring", arabicMotif: "عَيْن", mood: "Crisp" },
    { name: "Morning Fog", arabicMotif: "فَجْر", mood: "Airy", backdrop: "fajr_dome" },
    { name: "Honey Comb", arabicMotif: "نَحْل", mood: "Golden" },
    { name: "Wild Thyme", arabicMotif: "رَيْحَان", mood: "Fragrant" },
  ],
  "Quranic Manuscripts": [
    { name: "Mushaf Parchment", arabicMotif: "مُصْحَف", mood: "Heritage" },
    { name: "Kufic Ink", arabicMotif: "مِدَاد", mood: "Classic" },
    { name: "Lapis Folio", arabicMotif: "صَفْحَة", mood: "Illuminated" },
    { name: "Vermilion Verse", arabicMotif: "آيَة", mood: "Editorial" },
    { name: "Emerald Binding", arabicMotif: "سُورَة", mood: "Timeless" },
    { name: "Warm Vellum", arabicMotif: "رَقّ", mood: "Soft" },
    { name: "Gold Leaf Border", arabicMotif: "تَذْهِيب", mood: "Regal" },
    { name: "Plum Calligraphy", arabicMotif: "خَطّ", mood: "Poetic" },
    { name: "Teal Margin", arabicMotif: "حَاشِيَة", mood: "Scholarly" },
    { name: "Sepia Scroll", arabicMotif: "مَخْطُوط", mood: "Vintage" },
    { name: "Thuluth Charcoal", arabicMotif: "ثُلُث", mood: "Bold" },
    { name: "Naskh Midnight", arabicMotif: "نَسْخ", mood: "Readable" },
    { name: "Diwani Leather", arabicMotif: "دِيوَانِي", mood: "Refined" },
    { name: "Ochre Folio", arabicMotif: "بَيَان", mood: "Warm" },
    { name: "Abbasid Cream", arabicMotif: "عَبَّاسِي", mood: "Pure" },
    { name: "Inkwell Obsidian", arabicMotif: "قَلَم", mood: "Focused" },
    { name: "Illuminated Juz", arabicMotif: "جُزْء", mood: "Sacred" },
    { name: "Saffron Rubric", arabicMotif: "عُنْوَان", mood: "Clear" },
    { name: "Ivory Talisman", arabicMotif: "ذِكْر", mood: "Calm" },
    { name: "Walnut Library", arabicMotif: "مَكْتَبَة", mood: "Studious" },
    { name: "Persian Margin", arabicMotif: "شِيرَاز", mood: "Artistic" },
    { name: "Brass Bookstand", arabicMotif: "رَحْل", mood: "Dignified" },
    { name: "Antique Paper", arabicMotif: "وَرَق", mood: "Gentle" },
    { name: "Archival Blue", arabicMotif: "تُرَاث", mood: "Deep" },
    { name: "Manuscript Olive", arabicMotif: "حِكْمَة", mood: "Wise" },
    { name: "Golden Tajweed", arabicMotif: "تَجْوِيد", mood: "Harmonic" },
  ],
  "Minimal & Modern": [
    { name: "Noor Studio", arabicMotif: "نُور", mood: "Crisp" },
    { name: "Alabaster Calm", arabicMotif: "بَيَاض", mood: "Minimal" },
    { name: "Matte Obsidian", arabicMotif: "أَسْوَد", mood: "Sleek" },
    { name: "Monolith Grey", arabicMotif: "هَادِئ", mood: "Editorial" },
    { name: "Nordic Slate", arabicMotif: "سُكُون", mood: "Clean" },
    { name: "Soft Linen", arabicMotif: "لُطْف", mood: "Airy" },
    { name: "Espresso Minimal", arabicMotif: "قَهْوَة", mood: "Warm" },
    { name: "Quiet Pine", arabicMotif: "أَخْضَر", mood: "Balanced" },
    { name: "Carbon Hairline", arabicMotif: "صَفَاء", mood: "Sharp" },
    { name: "Chalk Stone", arabicMotif: "حَجَر", mood: "Tactile" },
    { name: "Moss Neutral", arabicMotif: "هَدُوء", mood: "Soft" },
    { name: "Warm Clay", arabicMotif: "طِين", mood: "Grounded" },
    { name: "Harbor Blue", arabicMotif: "مِينَاء", mood: "Composed" },
    { name: "Paper White", arabicMotif: "نَقَاء", mood: "Simple" },
    { name: "Bronze Shadow", arabicMotif: "ظِلّ", mood: "Refined" },
    { name: "Mist Concrete", arabicMotif: "غَيْم", mood: "Modern" },
    { name: "Graphite Line", arabicMotif: "خَطّ", mood: "Subtle" },
    { name: "Dusk Charcoal", arabicMotif: "غَسَق", mood: "Focused" },
    { name: "Sandstone Flat", arabicMotif: "رَمْل", mood: "Warm" },
    { name: "Deep Cypress", arabicMotif: "سَرْو", mood: "Rich" },
    { name: "Oyster Cream", arabicMotif: "صَدَف", mood: "Gentle" },
    { name: "Studio Umber", arabicMotif: "بُنِّي", mood: "Classic" },
    { name: "Quiet Teal", arabicMotif: "رَوَاق", mood: "Cool" },
    { name: "Silver Print", arabicMotif: "فِضَّة", mood: "Sleek" },
    { name: "Pure Ink", arabicMotif: "حِبْر", mood: "Bold" },
    { name: "Still Water", arabicMotif: "مَاء", mood: "Clear" },
  ],
  "Sunsets & Dawn": [
    { name: "Fajr Horizon", arabicMotif: "فَجْر", mood: "Hopeful", backdrop: "fajr_dome" },
    { name: "Maghrib Rose", arabicMotif: "مَغْرِب", mood: "Poetic" },
    { name: "Amber Dusk", arabicMotif: "شَفَق", mood: "Warm" },
    { name: "Crimson Twilight", arabicMotif: "غُرُوب", mood: "Rich" },
    { name: "Dawn Mist", arabicMotif: "صُبْح", mood: "Fresh", backdrop: "fajr_dome" },
    { name: "Desert Rose Sky", arabicMotif: "وَرْدِي", mood: "Gentle" },
    { name: "Asr Golden Hour", arabicMotif: "عَصْر", mood: "Luminous" },
    { name: "Dune Copper", arabicMotif: "صَحْرَاء", mood: "Radiant" },
    { name: "Blue to Amber", arabicMotif: "إِشْرَاق", mood: "Balanced" },
    { name: "Lavender Evening", arabicMotif: "مَسَاء", mood: "Soft" },
    { name: "Terracotta Sunset", arabicMotif: "نُحَاس", mood: "Bold" },
    { name: "Quiet Sunrise", arabicMotif: "شُرُوق", mood: "Peaceful" },
    { name: "Plum Horizon", arabicMotif: "أُفُق", mood: "Deep" },
    { name: "Apricot Haze", arabicMotif: "ضِيَاء", mood: "Tender" },
    { name: "Dhuhr Clarity", arabicMotif: "ظُهْر", mood: "Bright" },
    { name: "Isha Afterglow", arabicMotif: "عِشَاء", mood: "Still" },
    { name: "Silk Coral", arabicMotif: "مَرْجَان", mood: "Warm" },
    { name: "Sahara Ember", arabicMotif: "جَمْر", mood: "Glowing" },
    { name: "Golden Reflection", arabicMotif: "انْعِكَاس", mood: "Serene" },
    { name: "Violet Dusk", arabicMotif: "بَنَفْسَج", mood: "Reflective" },
    { name: "Warm Horizon", arabicMotif: "مَطْلَع", mood: "Comforting" },
    { name: "Twilight Mirage", arabicMotif: "سَرَاب", mood: "Dreamy" },
    { name: "Sunset Minaret", arabicMotif: "مِئْذَنَة", mood: "Sacred", backdrop: "fajr_dome" },
    { name: "First Light", arabicMotif: "نُور الْفَجْر", mood: "Pure" },
    { name: "Dusk Sanctuary", arabicMotif: "مَلاَذ", mood: "Quiet" },
    { name: "Daybreak Prayer", arabicMotif: "صَلَاة", mood: "Devotional" },
  ],
  "Spiritual Moods": [
    { name: "Sabr Stillness", arabicMotif: "صَبْر", mood: "Patient" },
    { name: "Shukr Warmth", arabicMotif: "شُكْر", mood: "Grateful" },
    { name: "Tawakkul Mist", arabicMotif: "تَوَكُّل", mood: "Trusting" },
    { name: "Dhikr Indigo", arabicMotif: "ذِكْر", mood: "Meditative" },
    { name: "Rahma Rose", arabicMotif: "رَحْمَة", mood: "Merciful" },
    { name: "Salam Jade", arabicMotif: "سَلَام", mood: "Peaceful" },
    { name: "Hidayah Light", arabicMotif: "هِدَايَة", mood: "Guided" },
    { name: "Barakah Amber", arabicMotif: "بَرَكَة", mood: "Blessed" },
    { name: "Taqwa Slate", arabicMotif: "تَقْوَى", mood: "Mindful" },
    { name: "Sakina Blue", arabicMotif: "سَكِينَة", mood: "Tranquil" },
    { name: "Ihsan Harmony", arabicMotif: "إِحْسَان", mood: "Excellent" },
    { name: "Tawbah Dawn", arabicMotif: "تَوْبَة", mood: "Renewing" },
    { name: "Yaqeen Deep", arabicMotif: "يَقِين", mood: "Certain" },
    { name: "Iman Glow", arabicMotif: "إِيمَان", mood: "Steady" },
    { name: "Khushu Quiet", arabicMotif: "خُشُوع", mood: "Humble" },
    { name: "Maghfirah Soft", arabicMotif: "مَغْفِرَة", mood: "Forgiving" },
    { name: "Niyyah Clear", arabicMotif: "نِيَّة", mood: "Sincere" },
    { name: "Rida Calm", arabicMotif: "رِضَا", mood: "Content" },
    { name: "Afiyah Breeze", arabicMotif: "عَافِيَة", mood: "Wellbeing" },
    { name: "Ilm Focus", arabicMotif: "عِلْم", mood: "Clear" },
    { name: "Rizq Abundance", arabicMotif: "رِزْق", mood: "Warm" },
    { name: "Amal Horizon", arabicMotif: "أَمَل", mood: "Hopeful" },
    { name: "Ikhlas Pure", arabicMotif: "إِخْلَاص", mood: "Devoted" },
    { name: "Mahabba Velvet", arabicMotif: "مَحَبَّة", mood: "Loving" },
    { name: "Wafa Charcoal", arabicMotif: "وَفَاء", mood: "Faithful" },
    { name: "Subhanallah Sky", arabicMotif: "سُبْحَانَ الله", mood: "Awed" },
  ],
};

const COLLECTION_PATTERNS: Record<ThemeCollection, PatternType[]> = {
  "Flowers & Landscapes": [
    "waterfallCascade",
    "mountainPeaks",
    "flowingRiver",
    "bloomingFlowers",
    "roseGarden",
    "lotusPond",
    "cherryBlossom",
    "valleySunrise",
  ],
  "Duas & Tasbeeh": ["mihrabGlow", "sacredMandala", "islamicArchDouble", "crescentHalo", "floralArabesque", "rosette"],
  "Ramadan Specials": ["crescentHalo", "lanterns", "mihrabGlow", "star12", "islamicArchDouble", "sacredMandala"],
  "Mosque Architecture": [
    "arch",
    "dome",
    "mashrabiya",
    "lanterns",
    "muqarnas",
    "islamicArchDouble",
    "mihrabGlow",
  ],
  "Celestial & Night": [
    "crescent",
    "crescentHalo",
    "star8",
    "lanterns",
    "mihrabGlow",
    "arch",
  ],
  "Ramadan & Eid": [
    "lanterns",
    "crescentHalo",
    "star12",
    "islamicArchDouble",
    "rosette",
    "sacredMandala",
  ],
  "Sacred Geometry": [
    "star12",
    "zellige",
    "octagonStar",
    "geometricMosaic",
    "sacredMandala",
    "kuficGrid",
    "mashrabiya",
  ],
  "Holy Cities": [
    "arch",
    "dome",
    "islamicArchDouble",
    "mihrabGlow",
    "muqarnas",
    "star8",
  ],
  "Nature & Creation": [
    "arabesqueWave",
    "floralArabesque",
    "rosette",
    "crescentHalo",
    "minimalFrame",
  ],
  "Quranic Manuscripts": [
    "kuficGrid",
    "star12",
    "floralArabesque",
    "octagonStar",
    "rosette",
    "minimalFrame",
  ],
  "Minimal & Modern": [
    "minimalFrame",
    "arch",
    "mihrabGlow",
    "octagonStar",
    "arabesqueWave",
  ],
  "Sunsets & Dawn": [
    "crescentHalo",
    "dome",
    "mihrabGlow",
    "arabesqueWave",
    "floralArabesque",
  ],
  "Spiritual Moods": [
    "sacredMandala",
    "rosette",
    "floralArabesque",
    "crescentHalo",
    "minimalFrame",
  ],
};

const ALL_PATTERNS: PatternType[] = [
  "star8",
  "star12",
  "arch",
  "mashrabiya",
  "zellige",
  "crescent",
  "lanterns",
  "dome",
  "rosette",
  "kuficGrid",
  "arabesqueWave",
  "minimalFrame",
  "muqarnas",
  "octagonStar",
  "islamicArchDouble",
  "mihrabGlow",
  "floralArabesque",
  "crescentHalo",
  "geometricMosaic",
  "sacredMandala",
  "waterfallCascade",
  "mountainPeaks",
  "flowingRiver",
  "bloomingFlowers",
  "roseGarden",
  "lotusPond",
  "cherryBlossom",
  "valleySunrise",
];

const COLLECTION_PARTICLES: Record<ThemeCollection, ParticleType[]> = {
  "Flowers & Landscapes": ["petals", "rain", "fireflies", "bokeh", "moonDust", "goldSparks", "dust"],
  "Duas & Tasbeeh": ["goldSparks", "moonDust", "fireflies", "bokeh", "stars", "petals", "rain"],
  "Ramadan Specials": ["goldSparks", "moonDust", "lanterns", "fireflies", "stars", "bokeh"],
  "Mosque Architecture": ["dust", "lanterns", "fireflies", "bokeh", "none"],
  "Celestial & Night": ["stars", "shootingStars", "crescents", "fireflies", "dust"],
  "Ramadan & Eid": ["goldSparks", "moonDust", "lanterns", "fireflies", "bokeh", "stars"],
  "Sacred Geometry": ["dust", "stars", "none", "bokeh", "fireflies"],
  "Holy Cities": ["dust", "stars", "shootingStars", "bokeh", "crescents"],
  "Nature & Creation": ["petals", "rain", "fireflies", "dust", "bokeh"],
  "Quranic Manuscripts": ["dust", "none", "bokeh"],
  "Minimal & Modern": ["none", "dust", "bokeh"],
  "Sunsets & Dawn": ["dust", "bokeh", "stars", "shootingStars", "petals"],
  "Spiritual Moods": ["fireflies", "bokeh", "dust", "rain", "shootingStars"],
};

const ALL_PARTICLES: ParticleType[] = [
  "goldSparks",
  "moonDust",
  "stars",
  "dust",
  "lanterns",
  "bokeh",
  "rain",
  "crescents",
  "petals",
  "shootingStars",
  "fireflies",
  "none",
];

const BORDERS: BorderStyle[] = [
  "doubleGold",
  "archTop",
  "cornerOrnament",
  "manuscript",
  "minimalLine",
  "pointedMihrab",
  "starCorners",
  "floralBand",
  "doubleArch",
  "none",
];

const FONT_PAIRS: ThemeFontPair[] = ["classic", "editorial", "modern", "kufic"];

const NAME_PREFIXES = [
  "Noor", "Safa", "Alhambra", "Bukhara", "Qamar", "Laylat", "Zellige", "Rawdah",
  "Cordoba", "Isfahan", "Khatam", "Tawakkul", "Fajr", "Sakina", "Samarkand", "Barakah",
  "Mihrab", "Hilal", "Iznik", "Damascus", "Shukr", "Rahma", "Madinah", "Suhoor",
  "Arabesque", "Mushaf", "Sabr", "Hijaz", "Muqarnas", "Salam", "Quba", "Arafah",
  "Kufic", "Fanous", "Dhikr", "Andalus", "Zamzam", "Tawbah", "Hidayah", "Jumuah",
];

const NAME_SUFFIXES = [
  "Obsidian", "Emerald", "Sapphire", "Amber", "Gold", "Turquoise", "Ivory", "Slate",
  "Velvet", "Crimson", "Cedar", "Pearl", "Indigo", "Copper", "Bronze", "Jade",
  "Sandstone", "Dusk", "Dawn", "Parchment", "Mist", "Shadow", "Rose", "Horizon",
  "Lapis", "Saffron", "Ochre", "Teal", "Marble", "Garnet", "Lantern", "Starlight",
];

const ARABIC_MOTIFS = [
  "نُور", "سَكِينَة", "صَبْر", "شُكْر", "رَحْمَة", "بَرَكَة", "هِدَايَة", "سَلَام",
  "هِلَال", "فَجْر", "ذِكْر", "تَوَكُّل", "إِحْسَان", "مِحْرَاب", "قَمَر", "فَانُوس",
  "دُعَاء", "يَقِين", "أَمَل", "صَفَاء", "حِكْمَة", "طُمَأْنِينَة", "عِيد", "جُمُعَة",
];

const MOODS = [
  "Serene", "Regal", "Sacred", "Poetic", "Peaceful", "Contemplative", "Luminous",
  "Minimal", "Timeless", "Artisan", "Devotional", "Warm", "Refined", "Tranquil",
];

// Small deterministic color shift helper so all 26 themes in a collection feel uniquely graded
function adjustHex(hex: string, delta: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + delta));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + Math.round(delta * 0.85)));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + Math.round(delta * 1.1)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => {
    const k = (n + hn / 30) % 12;
    const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// Fast deterministic PRNG (Mulberry32) so any seed always produces the exact same gorgeous theme
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ISLAMIC_THEMES: IslamicTheme[] = (() => {
  const floralThemes = buildNaturalFlowersThemes(1);
  const ramadanThemes = buildRamadanThemes(floralThemes.length + 1);
  const natureThemes = buildQudratiNatureThemes(floralThemes.length + ramadanThemes.length + 1);
  const natureWonders = buildQudratiNatureWonders(
    floralThemes.length + ramadanThemes.length + natureThemes.length + 1
  );
  const duaThemes = buildDuaTasbeehThemes(
    floralThemes.length + ramadanThemes.length + natureThemes.length + natureWonders.length + 1
  );
  const themes: IslamicTheme[] = [
    ...floralThemes,
    ...duaThemes,
    ...ramadanThemes,
    ...natureThemes,
    ...natureWonders,
  ];
  let index = themes.length + 1;

  for (const collection of THEME_COLLECTIONS) {
    if (
      collection === "Flowers & Landscapes" ||
      collection === "Ramadan Specials" ||
      collection === "Duas & Tasbeeh"
    ) {
      continue;
    }
    const items = COLLECTION_ITEMS[collection];
    const palettes = COLLECTION_PALETTES[collection];
    const patterns = COLLECTION_PATTERNS[collection];
    const particles = COLLECTION_PARTICLES[collection];

    items.forEach((item, i) => {
      const palette = palettes[i % palettes.length];
      const variantShift = i >= palettes.length ? (i % 2 === 0 ? 12 : -10) : 0;
      const [b1, b2, b3, acc, glow, isLight] = palette;

      const bgStops: [string, string, string] =
        variantShift === 0
          ? [b1, b2, b3]
          : [adjustHex(b1, variantShift), adjustHex(b2, -variantShift), adjustHex(b3, variantShift)];

      const pattern = patterns[(i + Math.floor(index / 7)) % patterns.length];
      const particle = particles[(i + Math.floor(index / 5)) % particles.length];
      const borderStyle = BORDERS[(i * 2 + Math.floor(index / 9)) % BORDERS.length];
      const fontPair = FONT_PAIRS[(i + Math.floor(index / 11)) % FONT_PAIRS.length];
      const gradientAngle = [135, 160, 180, 150, 200, 120][i % 6];
      const glowPos: [number, number] = [
        [0.5, 0.24],
        [0.25, 0.2],
        [0.75, 0.28],
        [0.5, 0.72],
        [0.5, 0.45],
      ][i % 5] as [number, number];

      const colBackdrops = COLLECTION_BACKDROPS[collection];
      const assignedBackdrop: BackdropPhotoId = isLight
        ? LIGHT_BACKDROPS[(i + index) % LIGHT_BACKDROPS.length]
        : item.backdrop && item.backdrop !== "none" && (i % 3 === 0)
        ? item.backdrop
        : colBackdrops[(i + Math.floor(index / 3)) % colBackdrops.length];

      const colLights = COLLECTION_LIGHT_EFFECTS[collection];
      const colMotifs = COLLECTION_DEPTH_MOTIFS[collection];
      const lightEffect = colLights[(i + index) % colLights.length];
      const depthMotif = colMotifs[(i * 2 + Math.floor(index / 2)) % colMotifs.length];
      const recommendedAnimation = ALL_AYAT_ANIMS[(i + index) % ALL_AYAT_ANIMS.length];

      const legacyId = index - ramadanThemes.length;
      themes.push({
        id: `theme-${String(legacyId).padStart(3, "0")}`,
        index,
        name: item.name,
        arabicMotif: item.arabicMotif,
        collection,
        mood: item.mood,
        bgStops,
        gradientAngle,
        radialGlowColor: glow,
        radialGlowPos: glowPos,
        accentColor: acc,
        primaryTextColor: isLight ? "#1B1914" : "#F5F2EA",
        secondaryTextColor: isLight ? "#524A3C" : "#C9C3B4",
        pattern,
        patternOpacity: isLight ? 0.14 : 0.18 + (i % 4) * 0.04,
        patternScale: 0.75 + (i % 5) * 0.14,
        particles: particle,
        borderStyle,
        fontPair,
        isLight,
        suggestedBackdrop: assignedBackdrop,
        lightEffect,
        depthMotif,
        recommendedAnimation,
      });

      index += 1;
    });
  }

  return themes;
})();

/**
 * Generates a harmonious, truly unique Islamic theme from any numeric seed.
 * Supports unlimited themes without repetition.
 */
export function generateUniqueTheme(
  seedInput?: number,
  options?: {
    displayIndex?: number;
    collection?: ThemeCollection;
    tone?: "any" | "dark" | "light";
  }
): IslamicTheme {
  const seed = Math.abs(Math.floor(seedInput ?? Math.random() * 9_999_999 + Date.now() % 100000));
  const rand = mulberry32(seed);

  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
  const baseHue = Math.floor(rand() * 360);
  const harmonyShift = pick([18, 28, -24, 38, 150, 210]);
  const accentHue = pick([38, 42, 46, 32, (baseHue + 40) % 360, (baseHue + 185) % 360]);

  const forceTone = options?.tone || "any";
  const isLight =
    forceTone === "light" ? true : forceTone === "dark" ? false : rand() < 0.16;

  const satBase = isLight ? 20 + rand() * 14 : 26 + rand() * 36;
  const bgStops: [string, string, string] = isLight
    ? [
        hslToHex(baseHue, satBase, 94 - rand() * 4),
        hslToHex(baseHue + harmonyShift * 0.4, satBase + 4, 88 - rand() * 4),
        hslToHex(baseHue + harmonyShift * 0.7, satBase + 6, 81 - rand() * 5),
      ]
    : [
        hslToHex(baseHue, satBase, 8 + rand() * 7),
        hslToHex(baseHue + harmonyShift * 0.5, satBase + 8, 15 + rand() * 10),
        hslToHex(baseHue - harmonyShift * 0.3, satBase, 5 + rand() * 5),
      ];

  const accentColor = isLight
    ? hslToHex(accentHue, 48 + rand() * 20, 32 + rand() * 10)
    : hslToHex(accentHue, 62 + rand() * 22, 64 + rand() * 14);

  const radialGlowColor = isLight
    ? "#FFFFFF"
    : hslToHex(baseHue + harmonyShift * 0.6, 55, 36 + rand() * 14);

  const collection = options?.collection || pick(THEME_COLLECTIONS);
  const pattern = pick(ALL_PATTERNS);
  const particles = pick(ALL_PARTICLES);
  const borderStyle = pick(BORDERS);
  const fontPair = pick(FONT_PAIRS);
  const backdropPool: BackdropPhotoId[] = isLight
    ? LIGHT_BACKDROPS
    : COLLECTION_BACKDROPS[collection];

  const prefix = pick(NAME_PREFIXES);
  const suffix = pick(NAME_SUFFIXES);
  const arabicMotif = pick(ARABIC_MOTIFS);
  const mood = pick(MOODS);

  return {
    id: `gen-${seed}`,
    index: options?.displayIndex ?? 261 + (seed % 9000),
    name: `${prefix} ${suffix}`,
    arabicMotif,
    collection,
    mood,
    bgStops,
    gradientAngle: Math.floor(rand() * 360),
    radialGlowColor,
    radialGlowPos: [0.2 + rand() * 0.6, 0.16 + rand() * 0.58],
    accentColor,
    primaryTextColor: isLight ? "#1B1914" : "#F5F2EA",
    secondaryTextColor: isLight ? "#504738" : "#CFC8B8",
    pattern,
    patternOpacity: isLight ? 0.13 + rand() * 0.08 : 0.16 + rand() * 0.16,
    patternScale: 0.68 + rand() * 0.68,
    particles,
    borderStyle,
    fontPair,
    isLight,
    suggestedBackdrop: pick(backdropPool),
    lightEffect: pick(COLLECTION_LIGHT_EFFECTS[collection]),
    depthMotif: pick(COLLECTION_DEPTH_MOTIFS[collection]),
    recommendedAnimation: pick(ALL_AYAT_ANIMS),
    customSeed: seed,
    isGenerated: true,
  };
}

export function generateThemeBatch(
  startIndex: number,
  count: number,
  collection?: ThemeCollection | "All",
  tone: "any" | "dark" | "light" = "any"
): IslamicTheme[] {
  const list: IslamicTheme[] = [];
  const baseOffset = Date.now() % 1_000_000;
  for (let i = 0; i < count; i++) {
    const seed = baseOffset + (startIndex + i) * 7919 + i * 31;
    list.push(
      generateUniqueTheme(seed, {
        displayIndex: startIndex + i,
        collection: collection && collection !== "All" ? collection : undefined,
        tone,
      })
    );
  }
  return list;
}

const ISLAMIC_THEME_MAP = new Map<string, IslamicTheme>();
for (const t of ISLAMIC_THEMES) {
  ISLAMIC_THEME_MAP.set(t.id, t);
}

const dynamicThemeRegistry = new Map<string, IslamicTheme>();

export function registerCustomThemes(themes: IslamicTheme[]) {
  themes.forEach((t) => dynamicThemeRegistry.set(t.id, t));
}

export function getThemeById(id: string): IslamicTheme {
  const found = ISLAMIC_THEME_MAP.get(id);
  if (found) return found;
  const dynamic = dynamicThemeRegistry.get(id);
  if (dynamic) return dynamic;
  if (id.startsWith("gen-")) {
    const numericSeed = Number(id.replace("gen-", ""));
    if (Number.isFinite(numericSeed) && numericSeed > 0) {
      const rebuilt = generateUniqueTheme(numericSeed);
      dynamicThemeRegistry.set(id, rebuilt);
      return rebuilt;
    }
  }
  return ISLAMIC_THEMES[0];
}

