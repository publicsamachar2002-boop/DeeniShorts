import { EchoPresetId } from "../types";

export interface EchoPresetMeta {
  id: EchoPresetId;
  label: string;
  arabic: string;
  desc: string;
  decaySec: number;
  preDelaySec: number;
  damping: number; // high-freq absorption 0..1
  defaultDelaySec: number;
  stereoWidth: number;
}

export const ECHO_PRESETS: EchoPresetMeta[] = [
  {
    id: "makkah_haram",
    label: "Makkah Masjid al-Haram",
    arabic: "المسجد الحرام",
    desc: "Grand marble dome & sweeping Haramain imam echo",
    decaySec: 4.8,
    preDelaySec: 0.045,
    damping: 0.42,
    defaultDelaySec: 0.29,
    stereoWidth: 1.0,
  },
  {
    id: "madinah_nabawi",
    label: "Madinah Masjid an-Nabawi",
    arabic: "المسجد النبوي",
    desc: "Warm golden pillared hall reverberation",
    decaySec: 3.9,
    preDelaySec: 0.035,
    damping: 0.48,
    defaultDelaySec: 0.24,
    stereoWidth: 0.92,
  },
  {
    id: "alaqsa_dome",
    label: "Al-Aqsa Sanctuary",
    arabic: "المسجد الأقصى",
    desc: "Sacred vaulted stone reflection with clarity",
    decaySec: 3.3,
    preDelaySec: 0.03,
    damping: 0.5,
    defaultDelaySec: 0.21,
    stereoWidth: 0.88,
  },
  {
    id: "hagia_sophia",
    label: "Grand Imperial Dome",
    arabic: "القبة الكبرى",
    desc: "Massive soaring cathedral-scale tail (6s)",
    decaySec: 6.2,
    preDelaySec: 0.06,
    damping: 0.36,
    defaultDelaySec: 0.36,
    stereoWidth: 1.0,
  },
  {
    id: "marble_courtyard",
    label: "Marble Open Courtyard",
    arabic: "الصحن الرخامي",
    desc: "Crisp night-air slapback reflection",
    decaySec: 2.8,
    preDelaySec: 0.055,
    damping: 0.32,
    defaultDelaySec: 0.28,
    stereoWidth: 0.95,
  },
  {
    id: "crystal_hall",
    label: "Crystal Recitation Hall",
    arabic: "قاعة التلاوة",
    desc: "Bright polished studio-hall shimmer",
    decaySec: 2.3,
    preDelaySec: 0.02,
    damping: 0.25,
    defaultDelaySec: 0.16,
    stereoWidth: 0.85,
  },
  {
    id: "deep_cave",
    label: "Cave of Hira Echo",
    arabic: "غار حراء",
    desc: "Deep resonant mountain chamber echo",
    decaySec: 5.4,
    preDelaySec: 0.075,
    damping: 0.62,
    defaultDelaySec: 0.42,
    stereoWidth: 0.9,
  },
  {
    id: "warm_studio",
    label: "Warm Broadcast Studio",
    arabic: "استوديو دافئ",
    desc: "Tight intimate room halo for clear narration",
    decaySec: 1.15,
    preDelaySec: 0.012,
    damping: 0.55,
    defaultDelaySec: 0.11,
    stereoWidth: 0.55,
  },
  {
    id: "none",
    label: "Off (Dry Direct)",
    arabic: "بدون صدى",
    desc: "No echo or reverb applied",
    decaySec: 0.1,
    preDelaySec: 0,
    damping: 0.5,
    defaultDelaySec: 0.1,
    stereoWidth: 0,
  },
];

export const VOICE_CHANGER_CATEGORIES = [
  "Haram & Mosque Imams",
  "Deep & Authoritative",
  "Warm & Spiritual",
  "Youth & Child Tones",
  "Elder & Wise Voices",
  "Studio & Broadcast",
  "Crystal & Airy",
  "Epic & Cinematic",
  "Hall & Echo Chambers",
  "Vintage & Analog",
  "Creative & Unique FX",
] as const;

export type VoiceChangerCategory = (typeof VOICE_CHANGER_CATEGORIES)[number];

export interface VoiceChangerPreset {
  id: string;
  name: string;
  category: VoiceChangerCategory;
  desc: string;
  playbackRate: number; // 0.65..1.55 (subtle musical pitch/speed shift)
  lowGain: number; // dB (-10..+12)
  midGain: number; // dB (-8..+8)
  highGain: number; // dB (-10..+10)
  formantFreq: number; // Hz (250..4200)
  formantQ: number; // resonance
  formantGain: number; // dB (-6..+10)
  drive: number; // 0..1 warm saturation
  echoPreset?: EchoPresetId;
  recommendedEcho?: number; // 0..100
  recommendedDelay?: number; // 0..100
}

interface VoiceCategoryBlueprint {
  category: VoiceChangerCategory;
  prefixes: string[]; // 4
  styles: string[]; // 5 -> 4 x 5 = 20 unique per category (11 x 20 = 220 exact!)
  baseRate: number;
  rateStep: number;
  low: number;
  mid: number;
  high: number;
  formantFreq: number;
  formantQ: number;
  formantGain: number;
  drive: number;
  echoPreset: EchoPresetId;
  recEcho: number;
  recDelay: number;
}

const BLUEPRINTS: VoiceCategoryBlueprint[] = [
  {
    category: "Haram & Mosque Imams",
    prefixes: ["Makkah", "Madinah", "Haramain", "Grand Dome"],
    styles: ["Imam Lead", "Fajr Echo", "Taraweeh Hall", "Qiyam Deep", "Jumah Clarity"],
    baseRate: 0.94,
    rateStep: 0.02,
    low: 4.5,
    mid: 2.0,
    high: 4.2,
    formantFreq: 2650,
    formantQ: 1.0,
    formantGain: 4.0,
    drive: 0.08,
    echoPreset: "makkah_haram",
    recEcho: 54,
    recDelay: 42,
  },
  {
    category: "Deep & Authoritative",
    prefixes: ["Thunder", "Royal", "Obsidian", "Noble"],
    styles: ["Baritone", "Bass Voice", "Commander", "Narrator", "Bayan Depth"],
    baseRate: 0.80,
    rateStep: 0.022,
    low: 8.5,
    mid: 1.5,
    high: 2.0,
    formantFreq: 950,
    formantQ: 1.2,
    formantGain: 3.5,
    drive: 0.14,
    echoPreset: "madinah_nabawi",
    recEcho: 30,
    recDelay: 22,
  },
  {
    category: "Warm & Spiritual",
    prefixes: ["Velvet", "Saffron", "Peaceful", "Heartfelt"],
    styles: ["Dua Tone", "Whisper Warm", "Evening Zikr", "Soft Soul", "Golden Glow"],
    baseRate: 0.96,
    rateStep: 0.014,
    low: 5.0,
    mid: -1.0,
    high: 2.8,
    formantFreq: 1850,
    formantQ: 0.9,
    formantGain: 2.5,
    drive: 0.1,
    echoPreset: "warm_studio",
    recEcho: 34,
    recDelay: 24,
  },
  {
    category: "Youth & Child Tones",
    prefixes: ["Bright", "Young", "Little", "Sweet"],
    styles: ["Qari Junior", "Morning Bell", "Clear Youth", "Light Voice", "Choir Kid"],
    baseRate: 1.18,
    rateStep: 0.032,
    low: -4.5,
    mid: 1.5,
    high: 4.5,
    formantFreq: 3150,
    formantQ: 1.1,
    formantGain: 3.5,
    drive: 0.02,
    echoPreset: "crystal_hall",
    recEcho: 28,
    recDelay: 20,
  },
  {
    category: "Elder & Wise Voices",
    prefixes: ["Ancient", "Scholar", "Heritage", "Grand"],
    styles: ["Storyteller", "Sheikh Wisdom", "Calm Elder", "Fireside", "Classic Sage"],
    baseRate: 0.87,
    rateStep: 0.015,
    low: 6.0,
    mid: 3.0,
    high: -1.5,
    formantFreq: 1350,
    formantQ: 1.4,
    formantGain: 3.2,
    drive: 0.16,
    echoPreset: "alaqsa_dome",
    recEcho: 32,
    recDelay: 24,
  },
  {
    category: "Studio & Broadcast",
    prefixes: ["Condenser", "Podcast", "Master", "Ultra"],
    styles: ["Vocal Pro", "FM Radio", "News Anchor", "Loudspeaker", "HD Speech"],
    baseRate: 1.0,
    rateStep: 0.008,
    low: 4.0,
    mid: 2.8,
    high: 5.5,
    formantFreq: 2950,
    formantQ: 1.0,
    formantGain: 4.5,
    drive: 0.18,
    echoPreset: "warm_studio",
    recEcho: 16,
    recDelay: 12,
  },
  {
    category: "Crystal & Airy",
    prefixes: ["Diamond", "Silver", "Pure", "Celestial"],
    styles: ["Silk Air", "Dawn Mist", "Glass Tone", "Bright Halo", "Angel Soft"],
    baseRate: 1.04,
    rateStep: 0.018,
    low: -2.0,
    mid: 0.5,
    high: 7.5,
    formantFreq: 3700,
    formantQ: 0.9,
    formantGain: 5.0,
    drive: 0.04,
    echoPreset: "crystal_hall",
    recEcho: 42,
    recDelay: 28,
  },
  {
    category: "Epic & Cinematic",
    prefixes: ["Titan", "Majestic", "Empire", "Immortal"],
    styles: ["Trailer", "Grand Call", "Desert Epic", "Awakening", "Stadium Call"],
    baseRate: 0.85,
    rateStep: 0.02,
    low: 9.0,
    mid: 2.0,
    high: 4.8,
    formantFreq: 2100,
    formantQ: 1.15,
    formantGain: 4.2,
    drive: 0.28,
    echoPreset: "hagia_sophia",
    recEcho: 58,
    recDelay: 46,
  },
  {
    category: "Hall & Echo Chambers",
    prefixes: ["Cathedral", "Courtyard", "Canyon", "Cavern"],
    styles: ["Long Tail", "Twin Bounce", "Stone Vault", "Deep Well", "Night Breeze"],
    baseRate: 0.95,
    rateStep: 0.014,
    low: 3.5,
    mid: 1.2,
    high: 2.4,
    formantFreq: 1900,
    formantQ: 1.2,
    formantGain: 2.8,
    drive: 0.06,
    echoPreset: "deep_cave",
    recEcho: 68,
    recDelay: 60,
  },
  {
    category: "Vintage & Analog",
    prefixes: ["Vinyl", "Cassette", "Tube", "Classic"],
    styles: ["Radio 1960", "Megaphone", "Warm Tape", "Old Mosque", "Analog Horn"],
    baseRate: 0.97,
    rateStep: 0.012,
    low: -3.5,
    mid: 6.5,
    high: -5.5,
    formantFreq: 1550,
    formantQ: 2.4,
    formantGain: 6.0,
    drive: 0.36,
    echoPreset: "marble_courtyard",
    recEcho: 26,
    recDelay: 22,
  },
  {
    category: "Creative & Unique FX",
    prefixes: ["Astral", "Prism", "Cyber", "Mystic"],
    styles: ["Slow Dream", "Fast Chipmunk", "Resonant", "Space Horn", "Chorus Glow"],
    baseRate: 0.72,
    rateStep: 0.04,
    low: 4.0,
    mid: -2.5,
    high: 5.5,
    formantFreq: 2300,
    formantQ: 3.2,
    formantGain: 7.0,
    drive: 0.22,
    echoPreset: "hagia_sophia",
    recEcho: 52,
    recDelay: 55,
  },
];

export const VOICE_CHANGERS: VoiceChangerPreset[] = (() => {
  const list: VoiceChangerPreset[] = [
    {
      id: "vc-normal",
      name: "Natural Studio Voice",
      category: "Studio & Broadcast",
      desc: "Original pure voice with crisp HD clarity",
      playbackRate: 1.0,
      lowGain: 2.0,
      midGain: 1.0,
      highGain: 3.2,
      formantFreq: 2600,
      formantQ: 0.9,
      formantGain: 2.5,
      drive: 0.04,
      echoPreset: "makkah_haram",
      recommendedEcho: 38,
      recommendedDelay: 30,
    },
  ];

  let count = 1;
  BLUEPRINTS.forEach((bp, catIdx) => {
    bp.prefixes.forEach((prefix, pIdx) => {
      bp.styles.forEach((style, sIdx) => {
        const local = pIdx * bp.styles.length + sIdx;
        const rateOffset = ((local % 7) - 2) * bp.rateStep;
        const playbackRate = Number(
          Math.max(0.68, Math.min(1.48, bp.baseRate + rateOffset)).toFixed(3)
        );
        const lowGain = Number(
          Math.max(-8, Math.min(11, bp.low + ((pIdx - 1.5) * 1.1) + ((sIdx % 3) - 1) * 0.8)).toFixed(1)
        );
        const midGain = Number(
          Math.max(-6, Math.min(8, bp.mid + ((sIdx - 2) * 0.7))).toFixed(1)
        );
        const highGain = Number(
          Math.max(-8, Math.min(10, bp.high + ((pIdx % 3) - 1) * 1.2 + (sIdx % 2 === 0 ? 0.6 : -0.4))).toFixed(1)
        );
        const formantFreq = Math.round(bp.formantFreq + ((local * 97 + catIdx * 41) % 520) - 240);
        const formantQ = Number(Math.max(0.6, Math.min(4.2, bp.formantQ + (sIdx % 3) * 0.25)).toFixed(2));
        const formantGain = Number(Math.max(-4, Math.min(9, bp.formantGain + (pIdx % 2 === 0 ? 0.6 : -0.5))).toFixed(1));
        const drive = Number(Math.max(0, Math.min(0.65, bp.drive + (pIdx % 3) * 0.03)).toFixed(2));

        list.push({
          id: `vc-${String(count).padStart(3, "0")}`,
          name: `${prefix} ${style}`,
          category: bp.category,
          desc: `${playbackRate > 1.03 ? "Higher" : playbackRate < 0.96 ? "Deeper" : "Balanced"} · ${
            lowGain >= 4 ? "Warm Bass" : highGain >= 4 ? "Bright Air" : "Rich Tone"
          }`,
          playbackRate,
          lowGain,
          midGain,
          highGain,
          formantFreq,
          formantQ,
          formantGain,
          drive,
          echoPreset: bp.echoPreset,
          recommendedEcho: Math.max(12, Math.min(82, bp.recEcho + ((local % 5) - 2) * 4)),
          recommendedDelay: Math.max(10, Math.min(80, bp.recDelay + ((local % 5) - 2) * 4)),
        });
        count += 1;
      });
    });
  });

  return list;
})();

const VC_MAP = new Map<string, VoiceChangerPreset>();
for (const vc of VOICE_CHANGERS) {
  VC_MAP.set(vc.id, vc);
}

export function getVoiceChangerById(id?: string): VoiceChangerPreset {
  if (!id) return VOICE_CHANGERS[0];
  return VC_MAP.get(id) || VOICE_CHANGERS[0];
}
