export type ThemeCollection =
  | "Flowers & Landscapes"
  | "Duas & Tasbeeh"
  | "Ramadan Specials"
  | "Mosque Architecture"
  | "Celestial & Night"
  | "Ramadan & Eid"
  | "Sacred Geometry"
  | "Holy Cities"
  | "Nature & Creation"
  | "Quranic Manuscripts"
  | "Minimal & Modern"
  | "Sunsets & Dawn"
  | "Spiritual Moods";

export type PatternType =
  | "star8"
  | "star12"
  | "arch"
  | "mashrabiya"
  | "zellige"
  | "crescent"
  | "lanterns"
  | "dome"
  | "rosette"
  | "kuficGrid"
  | "arabesqueWave"
  | "minimalFrame"
  | "muqarnas"
  | "octagonStar"
  | "islamicArchDouble"
  | "mihrabGlow"
  | "floralArabesque"
  | "crescentHalo"
  | "geometricMosaic"
  | "sacredMandala"
  | "waterfallCascade"
  | "mountainPeaks"
  | "flowingRiver"
  | "bloomingFlowers"
  | "roseGarden"
  | "lotusPond"
  | "cherryBlossom"
  | "valleySunrise";

export type ParticleType =
  | "stars"
  | "dust"
  | "lanterns"
  | "bokeh"
  | "rain"
  | "crescents"
  | "petals"
  | "shootingStars"
  | "fireflies"
  | "goldSparks"
  | "moonDust"
  | "none";

export type BorderStyle =
  | "doubleGold"
  | "archTop"
  | "cornerOrnament"
  | "manuscript"
  | "minimalLine"
  | "pointedMihrab"
  | "starCorners"
  | "floralBand"
  | "doubleArch"
  | "none";

export type ThemeFontPair = "classic" | "editorial" | "modern" | "kufic";

export type AspectRatioKey = "9:16" | "1:1" | "16:9";

export type VisualizerStyle = "bars" | "ring" | "line" | "none";

export type AmbientPresetId =
  | "none"
  | "desert_breeze"
  | "soft_rain"
  | "mosque_pad"
  | "night_calm"
  | "warm_hum"
  | "dawn_mist";

export type EchoPresetId =
  | "none"
  | "makkah_haram"
  | "madinah_nabawi"
  | "alaqsa_dome"
  | "hagia_sophia"
  | "marble_courtyard"
  | "crystal_hall"
  | "deep_cave"
  | "warm_studio";

export type BaseBackdropPhotoId =
  | "none"
  | "dome_gold_mosaic"
  | "petra_lanterns"
  | "mughal_jharokha"
  | "moroccan_riad"
  | "desert_mirage_moon"
  | "andalusian_cypress"
  | "ramadan_fanous_street"
  | "ramadan_iftar_table"
  | "ramadan_qadr_sky"
  | "ramadan_suhoor_window"
  | "ramadan_taraweeh_hall"
  | "ramadan_eid_crescent"
  | "mosque_courtyard"
  | "desert_crescent"
  | "golden_lanterns"
  | "fajr_dome"
  | "alhambra_arches"
  | "kaaba_night"
  | "blue_mosque"
  | "samarkand_tile"
  | "manuscript_gold"
  | "emerald_garden"
  | "crescent_nebula"
  | "rain_mashrabiya"
  | "madinah_canopy"
  | "sahara_dunes"
  | "brass_incense"
  | "snow_minaret"
  | "olive_grove"
  | "stained_glass"
  | "white_archway"
  | "ocean_twilight";

export type BackdropPhotoId = BaseBackdropPhotoId | `lux-${string}`;

export type LightEffectType =
  | "godRays"
  | "auroraVeil"
  | "horizonDawn"
  | "prismCaustics"
  | "lanternGlow"
  | "crescentBeam"
  | "mirroredWater"
  | "incenseWisps"
  | "starBurst"
  | "sideWindow"
  | "pulseHalo"
  | "ramadanGarland"
  | "qadrBurst"
  | "iftarEmbers"
  | "crescentEclipse"
  | "softVignette";

export type DepthMotifType =
  | "octagram3D"
  | "astrolabe3D"
  | "domeWire3D"
  | "lanternSwing3D"
  | "crescentOrbit3D"
  | "muqarnasTunnel3D"
  | "petalsSpiral3D"
  | "hilalStar3D"
  | "fanousCluster3D"
  | "prayerBeads3D"
  | "archColonnade3D"
  | "none3D";

export interface IslamicTheme {
  id: string;
  index: number;
  name: string;
  arabicMotif: string;
  collection: ThemeCollection;
  mood: string;
  bgStops: [string, string, string];
  gradientAngle: number;
  radialGlowColor: string;
  radialGlowPos: [number, number];
  accentColor: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  pattern: PatternType;
  patternOpacity: number;
  patternScale: number;
  particles: ParticleType;
  borderStyle: BorderStyle;
  fontPair: ThemeFontPair;
  isLight: boolean;
  suggestedBackdrop: BackdropPhotoId;
  lightEffect: LightEffectType;
  depthMotif: DepthMotifType;
  recommendedAnimation: AyatAnimation;
  ramadanCategory?: string;
  natureCategory?: string;
  duaCategory?: string;
  floralCategory?: string;
  customSeed?: number;
  isGenerated?: boolean;
}

export interface VideoSlide {
  id: string;
  arabic: string;
  translation: string;
  urduTranslation?: string;
  hindiTranslation?: string;
  reference: string;
  duration: number; // seconds
  audioUrl?: string; // optional per-slide Quran audio URL (proxied)
  audioDataUrl?: string; // optional embedded WAV data URL
}

export type AyatAnimation =
  | "celestialReveal"
  | "wordByWord"
  | "goldenShimmer"
  | "typewriterNoor"
  | "zoomMajesty"
  | "floatingLight"
  | "perspectiveRise"
  | "ramadanGlow"
  | "hilalReveal"
  | "fadeSerene";

export type ArabicFontId =
  | "amiri"
  | "amiriQuran"
  | "scheherazade"
  | "notoNaskh"
  | "lateef"
  | "harmattan"
  | "arefRuqaa"
  | "reemKufi"
  | "notoKufi"
  | "elMessiri"
  | "cairo"
  | "tajawal"
  | "readexPro"
  | "marhey";

export type WordHighlightPaletteId =
  | "rainbowCycle"
  | "royalGold"
  | "emeraldNoor"
  | "sapphireSky"
  | "roseCoral"
  | "amethystGlow"
  | "saffronAmber"
  | "turquoiseJewel"
  | "rubyCrimson"
  | "pearlWhite"
  | "themeAccent";

export type WordHighlightStyle = "glow" | "pill" | "underline";

export interface ProjectSettings {
  aspectRatio: AspectRatioKey;
  visualizer: VisualizerStyle;
  ayatAnimation: AyatAnimation;
  arabicFont: ArabicFontId;
  urduFont?: string;
  wordHighlightEnabled: boolean;
  wordHighlightPalette: WordHighlightPaletteId;
  wordHighlightStyle: WordHighlightStyle;
  lightRays: boolean;
  depth3D: boolean;
  lightEffectOverride?: LightEffectType | "theme";
  depthMotifOverride?: DepthMotifType | "theme";
  minOneMinute: boolean;
  showArabic: boolean;
  showTranslation: boolean;
  showUrduTranslation?: boolean;
  showHindiTranslation?: boolean;
  showReference: boolean;
  arabicFontSize: number; // 32..110 base px on 720w reference
  translationFontSize: number; // 18..56 base px
  textAlign: "center" | "right" | "left";
  textVerticalOffset: number; // -150..150
  patternOpacityOverride: number; // 0..100 (% multiplier or direct)
  particleIntensity: number; // 0..100
  vignetteStrength: number; // 0..100
  kenBurns: boolean;
  backdropPhoto: BackdropPhotoId;
  backdropOpacity: number; // 0..100
  creatorHandle: string;
  showHandle: boolean;
  ambientPreset: AmbientPresetId;
  ambientVolume: number; // 0..100
  voiceVolume: number; // 0..500 (100 = normal, up to 500 = ultra Haram speaker boost)
  echoPreset?: EchoPresetId;
  echoAmount?: number; // 0..100
  echoDelay?: number; // 0..100
  voiceChangerId?: string;
  // Custom uploaded photo / video background inside the exported video canvas
  customBgUrl?: string;
  customBgType?: "image" | "video";
  customBgName?: string;
  customBgOpacity?: number; // 0..100
  // Custom channel logo watermark (PNG/JPG/WebP)
  logoDataUrl?: string;
  logoPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  logoSize?: number; // 36..180 base px on 720w reference
  logoOpacity?: number; // 10..100
}

export interface AudioTrackAsset {
  id: string;
  label: string;
  source: "quran" | "ai-tts" | "upload";
  url: string; // data URL or /api/quran/audio?url=... or blob URL
  duration?: number;
  mimeType?: string;
}

export interface VideoProject {
  id: string;
  title: string;
  updatedAt: number;
  themeId: string;
  slides: VideoSlide[];
  settings: ProjectSettings;
  masterAudio: AudioTrackAsset | null;
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface AyahEntry {
  number: number;
  numberInSurah: number;
  arabic: string;
  translation: string;
  urduTranslation?: string;
  hindiTranslation?: string;
  audioUrl: string;
}

export type AppView = "studio" | "themes" | "quran" | "duas" | "shayari" | "projects";
export type StudioTab = "themes" | "quran" | "voice" | "slides" | "style" | "audio";
