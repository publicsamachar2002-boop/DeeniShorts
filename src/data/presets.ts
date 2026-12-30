import {
  AmbientPresetId,
  ArabicFontId,
  AyatAnimation,
  DepthMotifType,
  LightEffectType,
  ProjectSettings,
  VideoProject,
  WordHighlightPaletteId,
} from "../types";

export const LIGHT_EFFECTS: Array<{
  id: LightEffectType | "theme";
  label: string;
  desc: string;
}> = [
  { id: "theme", label: "Auto (Theme Signature)", desc: "Each theme's unique lighting" },
  { id: "godRays", label: "Sanctuary Shafts", desc: "Angled overhead volumetric beams" },
  { id: "auroraVeil", label: "Celestial Aurora", desc: "Flowing silk night ribbons" },
  { id: "horizonDawn", label: "Horizon Dawn", desc: "Warm rising amber glow below" },
  { id: "prismCaustics", label: "Stained-Glass Prism", desc: "Jewel light dancing diagonally" },
  { id: "lanternGlow", label: "Swinging Lanterns", desc: "Warm twin brass light pools" },
  { id: "crescentBeam", label: "Moonlight Beam", desc: "Diagonal silver-gold crescent ray" },
  { id: "mirroredWater", label: "Water Reflection", desc: "Shimmering bottom pool ripples" },
  { id: "incenseWisps", label: "Rising Noor Wisps", desc: "Curving backlit gold smoke" },
  { id: "starBurst", label: "Sacred Starburst", desc: "Rotating celestial corona rays" },
  { id: "sideWindow", label: "Mashrabiya Sun", desc: "Slanted carved window shadows" },
  { id: "pulseHalo", label: "Breathing Halo", desc: "Concentric sacred golden rings" },
  { id: "ramadanGarland", label: "Fanous Garland Lights", desc: "Glowing arched Ramadan string bulbs" },
  { id: "qadrBurst", label: "Laylatul Qadr Beams", desc: "Descending silver-gold night light" },
  { id: "iftarEmbers", label: "Iftar Twilight Glow", desc: "Warm sunset amber pulse below" },
  { id: "crescentEclipse", label: "Crescent Corona", desc: "Luminous golden lunar halo ring" },
  { id: "softVignette", label: "Editorial Gallery", desc: "Pure quiet luxury atmosphere" },
];

export const DEPTH_MOTIFS: Array<{
  id: DepthMotifType | "theme";
  label: string;
  desc: string;
}> = [
  { id: "theme", label: "Auto (Theme Signature)", desc: "Each theme's unique 3D shape" },
  { id: "hilalStar3D", label: "3D Hilal & Star", desc: "Spinning crescent moon & 8-pt star" },
  { id: "fanousCluster3D", label: "3D Fanous Trio", desc: "Cascading pierced brass lanterns" },
  { id: "prayerBeads3D", label: "3D Tasbih Arc", desc: "Flowing golden prayer bead orbit" },
  { id: "archColonnade3D", label: "3D Mosque Corridor", desc: "Receding glowing Ramadan arches" },
  { id: "octagram3D", label: "3D Star Prism", desc: "Interlocking Islamic octagram" },
  { id: "astrolabe3D", label: "Brass Astrolabe", desc: "Spinning celestial armillary" },
  { id: "domeWire3D", label: "Ribbed Dome", desc: "Rotating mosque dome lattice" },
  { id: "lanternSwing3D", label: "3D Hanging Fanous", desc: "Swaying geometric lanterns" },
  { id: "crescentOrbit3D", label: "Crescent Orbit", desc: "Tilted starry orbital rings" },
  { id: "muqarnasTunnel3D", label: "Arch Tunnel", desc: "Receding sacred depth portal" },
  { id: "petalsSpiral3D", label: "Golden Helix", desc: "Rising 3D diamond spiral" },
  { id: "none3D", label: "Minimal Flat", desc: "Calm borderless clarity" },
];

export const AYAT_ANIMATIONS: Array<{
  id: AyatAnimation;
  label: string;
  desc: string;
}> = [
  { id: "ramadanGlow", label: "Ramadan Lantern Glow", desc: "Warm golden aura & gentle rise" },
  { id: "hilalReveal", label: "Hilal Crescent Sweep", desc: "Glowing crescent star glide reveal" },
  { id: "celestialReveal", label: "Celestial Reveal", desc: "Glowing aura & smooth scale settle" },
  { id: "wordByWord", label: "Word by Word", desc: "Each Arabic word rises sequentially" },
  { id: "goldenShimmer", label: "Golden Shimmer", desc: "Metallic light sweep over calligraphy" },
  { id: "typewriterNoor", label: "Noor Pen Reveal", desc: "Progressive right-to-left golden cursor" },
  { id: "zoomMajesty", label: "Zoom Majesty", desc: "Cinematic slow depth push with ring" },
  { id: "floatingLight", label: "Floating Halo", desc: "Weightless drift with pulsing halo" },
  { id: "perspectiveRise", label: "3D Perspective Rise", desc: "Tilted 3D lift entrance into view" },
  { id: "fadeSerene", label: "Serene Dissolve", desc: "Tranquil editorial cross-fade" },
];

export interface ArabicFontPreset {
  id: ArabicFontId;
  label: string;
  styleTag: string;
  family: string;
  weight: string;
  lineHeightMult: number;
  sizeScale: number;
}

export const ARABIC_FONTS: ArabicFontPreset[] = [
  {
    id: "amiriQuran",
    label: "Amiri Quran",
    styleTag: "Authentic Madinah Mushaf",
    family: `"Amiri Quran", "Amiri", "Traditional Arabic", serif`,
    weight: "400",
    lineHeightMult: 2.05,
    sizeScale: 0.96,
  },
  {
    id: "amiri",
    label: "Amiri Classic",
    styleTag: "Royal Naskh Calligraphy",
    family: `"Amiri", "Traditional Arabic", serif`,
    weight: "700",
    lineHeightMult: 1.75,
    sizeScale: 1.0,
  },
  {
    id: "scheherazade",
    label: "Scheherazade New",
    styleTag: "Indo-Pak / Classical Naskh",
    family: `"Scheherazade New", "Amiri", serif`,
    weight: "700",
    lineHeightMult: 1.95,
    sizeScale: 1.08,
  },
  {
    id: "notoNaskh",
    label: "Noto Naskh Arabic",
    styleTag: "Crisp Modern Mushaf",
    family: `"Noto Naskh Arabic", "Amiri", serif`,
    weight: "700",
    lineHeightMult: 1.78,
    sizeScale: 0.96,
  },
  {
    id: "lateef",
    label: "Lateef Manuscript",
    styleTag: "Tall Elegant Nastaliq-Naskh",
    family: `"Lateef", "Amiri", serif`,
    weight: "700",
    lineHeightMult: 1.82,
    sizeScale: 1.18,
  },
  {
    id: "harmattan",
    label: "Harmattan Maghrebi",
    styleTag: "Flowing West-African Script",
    family: `"Harmattan", "Amiri", sans-serif`,
    weight: "700",
    lineHeightMult: 1.78,
    sizeScale: 1.08,
  },
  {
    id: "arefRuqaa",
    label: "Aref Ruqaa",
    styleTag: "Artistic Hand-Cut Ruq'ah",
    family: `"Aref Ruqaa", "Amiri", serif`,
    weight: "700",
    lineHeightMult: 1.85,
    sizeScale: 1.02,
  },
  {
    id: "reemKufi",
    label: "Reem Kufi",
    styleTag: "Geometric Architectural Kufic",
    family: `"Reem Kufi", "Noto Kufi Arabic", sans-serif`,
    weight: "700",
    lineHeightMult: 1.68,
    sizeScale: 0.92,
  },
  {
    id: "notoKufi",
    label: "Noto Kufi Arabic",
    styleTag: "Monumental Square Kufic",
    family: `"Noto Kufi Arabic", "Reem Kufi", sans-serif`,
    weight: "700",
    lineHeightMult: 1.72,
    sizeScale: 0.84,
  },
  {
    id: "elMessiri",
    label: "El Messiri",
    styleTag: "Sculpted Royal Display",
    family: `"El Messiri", "Cairo", sans-serif`,
    weight: "700",
    lineHeightMult: 1.68,
    sizeScale: 0.92,
  },
  {
    id: "cairo",
    label: "Cairo Editorial",
    styleTag: "Bold Contemporary Reel",
    family: `"Cairo", "Tajawal", sans-serif`,
    weight: "700",
    lineHeightMult: 1.68,
    sizeScale: 0.9,
  },
  {
    id: "tajawal",
    label: "Tajawal Minimal",
    styleTag: "Soft Clean Modern",
    family: `"Tajawal", "Cairo", sans-serif`,
    weight: "700",
    lineHeightMult: 1.65,
    sizeScale: 0.92,
  },
  {
    id: "readexPro",
    label: "Readex Pro",
    styleTag: "Ultra-Clear Broadcast",
    family: `"Readex Pro", "Cairo", sans-serif`,
    weight: "700",
    lineHeightMult: 1.68,
    sizeScale: 0.86,
  },
  {
    id: "marhey",
    label: "Marhey Brush",
    styleTag: "Expressive Thuluth-Brush",
    family: `"Marhey", "Aref Ruqaa", sans-serif`,
    weight: "700",
    lineHeightMult: 1.75,
    sizeScale: 0.9,
  },
];

export function getArabicFontPreset(id?: ArabicFontId): ArabicFontPreset {
  return ARABIC_FONTS.find((f) => f.id === id) || ARABIC_FONTS[0];
}

export interface WordHighlightPalette {
  id: WordHighlightPaletteId;
  label: string;
  desc: string;
  colors: string[]; // 1 color for solid, multiple for multi-color cycle
}

export const WORD_HIGHLIGHT_PALETTES: WordHighlightPalette[] = [
  {
    id: "rainbowCycle",
    label: "Multi-Color",
    desc: "Each word shines in a new jewel color",
    colors: ["#FFD86B", "#4BE3A4", "#5EC8FF", "#FF8FA3", "#C792FF", "#FFB347", "#38E5D8"],
  },
  {
    id: "royalGold",
    label: "Royal Gold",
    desc: "Warm illuminated gold glow",
    colors: ["#FFE07A"],
  },
  {
    id: "emeraldNoor",
    label: "Emerald Noor",
    desc: "Glowing paradise emerald",
    colors: ["#49E6A6"],
  },
  {
    id: "sapphireSky",
    label: "Sapphire",
    desc: "Celestial night-sky blue",
    colors: ["#64C7FF"],
  },
  {
    id: "roseCoral",
    label: "Rose Gold",
    desc: "Warm blush coral radiance",
    colors: ["#FF8FA8"],
  },
  {
    id: "amethystGlow",
    label: "Amethyst",
    desc: "Mystic Laylatul Qadr violet",
    colors: ["#C896FF"],
  },
  {
    id: "saffronAmber",
    label: "Saffron",
    desc: "Iftar lantern amber spark",
    colors: ["#FFB347"],
  },
  {
    id: "turquoiseJewel",
    label: "Turquoise",
    desc: "Samarkand tile aqua",
    colors: ["#3BE8DC"],
  },
  {
    id: "rubyCrimson",
    label: "Ruby",
    desc: "Rich Damascus crimson",
    colors: ["#FF6B6B"],
  },
  {
    id: "pearlWhite",
    label: "Moon Pearl",
    desc: "Pure silver-white beam",
    colors: ["#FFFFFF"],
  },
  {
    id: "themeAccent",
    label: "Theme Auto",
    desc: "Uses active theme's accent",
    colors: [],
  },
];

export function getWordHighlightPalette(id?: WordHighlightPaletteId): WordHighlightPalette {
  return WORD_HIGHLIGHT_PALETTES.find((p) => p.id === id) || WORD_HIGHLIGHT_PALETTES[0];
}

export const DEFAULT_QARI_SIGNATURE = "۞ قَارِئ مُحَمَّد عِمْرَان رَحِيمِي ۞";

export const DEFAULT_SETTINGS: ProjectSettings = {
  aspectRatio: "9:16",
  visualizer: "bars",
  ayatAnimation: "celestialReveal",
  arabicFont: "amiriQuran",
  wordHighlightEnabled: true,
  wordHighlightPalette: "rainbowCycle",
  wordHighlightStyle: "glow",
  lightRays: true,
  depth3D: true,
  lightEffectOverride: "theme",
  depthMotifOverride: "theme",
  minOneMinute: false,
  showArabic: true,
  showTranslation: true,
  showReference: true,
  arabicFontSize: 54,
  translationFontSize: 25,
  textAlign: "center",
  textVerticalOffset: 0,
  patternOpacityOverride: 105,
  particleIntensity: 72,
  vignetteStrength: 45,
  kenBurns: true,
  backdropPhoto: "alhambra_arches",
  backdropOpacity: 64,
  creatorHandle: DEFAULT_QARI_SIGNATURE,
  showHandle: true,
  ambientPreset: "mosque_pad",
  ambientVolume: 14,
  voiceVolume: 140,
};

export const QURAN_RECITERS: Array<{ id: string; name: string; style: string; featured?: boolean }> = [
  { id: "ar.ahmedajamy", name: "Ahmed ibn Ali Al-Ajmi (Ahmed Al-Azmi)", style: "Emotional & Iconic", featured: true },
  { id: "ar.alafasy", name: "Mishary Rashid Alafasy", style: "Melodic & Clear", featured: true },
  { id: "ar.abdurrahmaansudais", name: "Abdurrahman As-Sudais", style: "Masjid al-Haram", featured: true },
  { id: "ar.saoodshuraym", name: "Saud Al-Shuraim", style: "Crisp Haramain", featured: true },
  { id: "ar.mahermuaiqly", name: "Maher Al-Muaiqly", style: "Serene & Steady", featured: true },
  { id: "ea:Yasser_Ad-Dussary_128kbps", name: "Yasser Al-Dosari", style: "Deep Heartfelt", featured: true },
  { id: "ea:Ghamadi_40kbps", name: "Saad Al-Ghamdi", style: "Smooth & Soothing", featured: true },
  { id: "ea:Nasser_Alqatami_128kbps", name: "Nasser Al-Qatami", style: "Tearful & Moving", featured: true },
  { id: "ea:Fares_Abbad_64kbps", name: "Fares Abbad", style: "Warm Melodious", featured: true },
  { id: "ea:Salah_Al_Budair_128kbps", name: "Salah Al-Budair", style: "Masjid an-Nabawi" },
  { id: "ar.abdulbasitmurattal", name: "Abdul Basit Abdus-Samad (Murattal)", style: "Classic Resonant" },
  { id: "ar.abdulsamad", name: "Abdul Basit (Mujawwad)", style: "Legendary Tajweed" },
  { id: "ar.minshawi", name: "Mohamed Siddiq Al-Minshawi (Murattal)", style: "Deep & Soulful" },
  { id: "ar.minshawimujawwad", name: "Mohamed Siddiq Al-Minshawi (Mujawwad)", style: "Golden Era Classic" },
  { id: "ar.husary", name: "Mahmoud Khalil Al-Husary (Murattal)", style: "Tajweed Precision" },
  { id: "ar.husarymujawwad", name: "Mahmoud Khalil Al-Husary (Mujawwad)", style: "Master Articulation" },
  { id: "ar.shaatree", name: "Abu Bakr Ash-Shatri", style: "Gentle & Pure" },
  { id: "ar.hudhaify", name: "Ali Abdurrahman Al-Hudhaify", style: "Madinah Calm" },
  { id: "ar.muhammadayyoub", name: "Muhammad Ayyub", style: "Hijazi Classic" },
  { id: "ar.muhammadjibreel", name: "Muhammad Jibreel", style: "Powerful Egyptian" },
  { id: "ar.hanirifai", name: "Hani Ar-Rifai", style: "Soft Emotional" },
  { id: "ar.abdullahbasfar", name: "Abdullah Basfar", style: "Clear & Measured" },
];

export const QURAN_TRANSLATIONS = [
  { id: "en.sahih", name: "English (Sahih International)" },
  { id: "ur.jalandhry", name: "Urdu (Fateh Muhammad Jalandhry)" },
  { id: "hi.hindi", name: "Hindi (Suhel Farooq Khan)" },
  { id: "en.pickthall", name: "English (Pickthall)" },
  { id: "id.indonesian", name: "Bahasa Indonesia" },
  { id: "fr.hamidullah", name: "French (Hamidullah)" },
];

export const AI_VOICE_PRESETS = [
  { id: "Charon", name: "Charon", tone: "Deep, calm, reflective narrator" },
  { id: "Fenrir", name: "Fenrir", tone: "Warm, resonant storytelling voice" },
  { id: "Kore", name: "Kore", tone: "Serene, gentle, clear feminine voice" },
  { id: "Zephyr", name: "Zephyr", tone: "Soft, contemplative, airy cadence" },
  { id: "Puck", name: "Puck", tone: "Crisp, steady editorial voice" },
];

export const VOICE_LANGUAGES = [
  { code: "ar-SA", label: "Arabic" },
  { code: "ur-PK", label: "Urdu" },
  { code: "hi-IN", label: "Hindi / Hinglish" },
  { code: "en-IN", label: "English (India)" },
  { code: "en-US", label: "English (Global)" },
];

export const VOICE_STYLES = [
  {
    id: "serene",
    label: "Serene & Spiritual",
    instruction:
      "Calm, gentle, deeply reverent spiritual narration with warm resonance and unhurried pauses",
  },
  {
    id: "story",
    label: "Warm Storytelling",
    instruction: "Expressive, heartfelt, compassionate storyteller with soft natural cadence",
  },
  {
    id: "reminder",
    label: "Quiet Reminder",
    instruction: "Intimate, thoughtful, soothing late-night reflection with measured gentle breath",
  },
  {
    id: "clear",
    label: "Clear Editorial",
    instruction: "Crisp, articulate, balanced documentary narration at a calm steady pace",
  },
];

export const AMBIENT_PRESETS: Array<{
  id: AmbientPresetId;
  label: string;
  desc: string;
}> = [
  { id: "none", label: "No Ambient Sound", desc: "Voice or recitation only" },
  { id: "mosque_pad", label: "Courtyard Reverb", desc: "Soft vocal-free harmonic air" },
  { id: "desert_breeze", label: "Desert Breeze", desc: "Gentle warm evening wind" },
  { id: "soft_rain", label: "Night Rain", desc: "Calm filtered rainfall wash" },
  { id: "night_calm", label: "Tahajjud Stillness", desc: "Deep quiet midnight tone" },
  { id: "warm_hum", label: "Warm Drone", desc: "Subtle grounding fifth chord" },
  { id: "dawn_mist", label: "Fajr Horizon", desc: "Airy bright morning stillness" },
];

export const QUICK_SCRIPT_TOPICS = [
  "Surah Ash-Sharh reflection on ease after hardship",
  "Short morning dua for peace and barakah",
  "Power of Sabr and silent trust in Allah",
  "Reminder on gratitude (Shukr) in small moments",
  "Laylatul Qadr quiet night prayer reflection",
  "Kindness to parents in Islam",
];

// Full 60-second (1:00 min) starter short video projects
export const STARTER_PROJECTS: VideoProject[] = [
  {
    id: "starter-ease",
    title: "Surah Ash-Sharh (1 Min Short)",
    updatedAt: Date.now() - 1000 * 60 * 30,
    themeId: "theme-001",
    masterAudio: null,
    settings: {
      ...DEFAULT_SETTINGS,
      ayatAnimation: "celestialReveal",
      backdropPhoto: "alhambra_arches",
      backdropOpacity: 66,
      ambientPreset: "mosque_pad",
    },
    slides: [
      {
        id: "s1",
        arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "In the name of Allah, the Most Gracious, the Most Merciful.",
        reference: "Opening",
        duration: 8,
      },
      {
        id: "s2",
        arabic: "أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ",
        translation: "Did We not expand for you, your breast?",
        reference: "Surah Ash-Sharh 94:1",
        duration: 8.5,
      },
      {
        id: "s3",
        arabic: "وَوَضَعْنَا عَنكَ وِزْرَكَ",
        translation: "And We removed from you your burden.",
        reference: "Surah Ash-Sharh 94:2",
        duration: 8.5,
      },
      {
        id: "s4",
        arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
        translation: "For indeed, with hardship comes ease.",
        reference: "Surah Ash-Sharh 94:5",
        duration: 9,
      },
      {
        id: "s5",
        arabic: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
        translation: "Indeed, with hardship comes ease.",
        reference: "Surah Ash-Sharh 94:6",
        duration: 9,
      },
      {
        id: "s6",
        arabic: "فَإِذَا فَرَغْتَ فَانصَبْ",
        translation: "So when you have finished, then stand up for worship.",
        reference: "Surah Ash-Sharh 94:7",
        duration: 8.5,
      },
      {
        id: "s7",
        arabic: "وَإِلَىٰ رَبِّكَ فَارْغَب",
        translation: "And to your Lord direct your longing.",
        reference: "Surah Ash-Sharh 94:8",
        duration: 8.5,
      },
    ],
  },
  {
    id: "starter-remembrance",
    title: "Tranquility of Hearts (1 Min)",
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    themeId: "theme-027",
    masterAudio: null,
    settings: {
      ...DEFAULT_SETTINGS,
      ayatAnimation: "wordByWord",
      backdropPhoto: "crescent_nebula",
      backdropOpacity: 68,
      visualizer: "ring",
      ambientPreset: "desert_breeze",
    },
    slides: [
      {
        id: "r1",
        arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "Allah ke naam se jo bada Meherban aur Nihayat Reham wala hai.",
        reference: "Bismillah",
        duration: 8,
      },
      {
        id: "r2",
        arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
        translation: "Unquestionably, by the remembrance of Allah hearts are assured.",
        reference: "Surah Ar-Ra'd 13:28",
        duration: 11,
      },
      {
        id: "r3",
        arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
        translation: "Glory be to Allah and praise Him.",
        reference: "Morning & Evening Dhikr",
        duration: 10,
      },
      {
        id: "r4",
        arabic: "سُبْحَانَ اللَّهِ الْعَظِيمِ",
        translation: "Glory be to Allah, the Supreme.",
        reference: "Prophetic Remembrance",
        duration: 10,
      },
      {
        id: "r5",
        arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ",
        translation: "So remember Me; I will remember you.",
        reference: "Surah Al-Baqarah 2:152",
        duration: 11,
      },
      {
        id: "r6",
        arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
        translation: "All praise is due to Allah, Lord of all worlds.",
        reference: "Surah Al-Fatihah 1:2",
        duration: 10,
      },
    ],
  },
  {
    id: "starter-tawakkul",
    title: "Tawakkul & Dua (1 Min)",
    updatedAt: Date.now() - 1000 * 60 * 60 * 48,
    themeId: "theme-054",
    masterAudio: null,
    settings: {
      ...DEFAULT_SETTINGS,
      ayatAnimation: "goldenShimmer",
      backdropPhoto: "rain_mashrabiya",
      backdropOpacity: 66,
      visualizer: "line",
      ambientPreset: "soft_rain",
    },
    slides: [
      {
        id: "t1",
        arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
        translation: "And whoever relies upon Allah — then He is sufficient for him.",
        reference: "Surah At-Talaq 65:3",
        duration: 12,
      },
      {
        id: "t2",
        arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
        translation: "Sufficient for us is Allah, and the best Disposer of affairs.",
        reference: "Surah Ali 'Imran 3:173",
        duration: 12,
      },
      {
        id: "t3",
        arabic: "لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
        translation: "Do not despair of the mercy of Allah.",
        reference: "Surah Az-Zumar 39:53",
        duration: 12,
      },
      {
        id: "t4",
        arabic: "رَبِّ اشْرَحْ لِي صَدْرِي",
        translation: "My Lord, expand for me my chest with peace.",
        reference: "Surah Taha 20:25",
        duration: 12,
      },
      {
        id: "t5",
        arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً",
        translation: "Our Lord, grant us good in this world and good in the Hereafter.",
        reference: "Surah Al-Baqarah 2:201",
        duration: 12,
      },
    ],
  },
];

export function createNewProject(): VideoProject {
  return {
    id: `proj-${Date.now()}`,
    title: "Islamic Short (1 Min)",
    updatedAt: Date.now(),
    themeId: "theme-001",
    masterAudio: null,
    settings: { ...DEFAULT_SETTINGS },
    slides: [
      {
        id: `slide-${Date.now()}-1`,
        arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "Shuru Allah ke naam se jo bada Meherban hai.",
        reference: "Opening",
        duration: 10,
      },
      {
        id: `slide-${Date.now()}-2`,
        arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
        translation: "Beshak mushkil ke saath aasani hai.",
        reference: "Surah Ash-Sharh 94:5",
        duration: 12,
      },
      {
        id: `slide-${Date.now()}-3`,
        arabic: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
        translation: "For indeed, with every hardship comes ease.",
        reference: "Surah Ash-Sharh 94:6",
        duration: 12,
      },
      {
        id: `slide-${Date.now()}-4`,
        arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
        translation: "Sun lo, Allah ke zikr se hi dilon ko sukoon milta hai.",
        reference: "Surah Ar-Ra'd 13:28",
        duration: 13,
      },
      {
        id: `slide-${Date.now()}-5`,
        arabic: "وَإِلَىٰ رَبِّكَ فَارْغَب",
        translation: "Aur apne Rab hi ki taraf dil lagao.",
        reference: "Surah Ash-Sharh 94:8",
        duration: 13,
      },
    ],
  };
}
