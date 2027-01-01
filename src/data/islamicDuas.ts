import { COLLECTION2_DUAS_RAW } from "./duasCollection2";
import { BUKHARI_MUSLIM_DUAS_RAW } from "./duasBukhariMuslim";
import { MASNOON_DUAS_RAW } from "./duasMasnoon";
import { QURANIC_DUAS_RAW, type RawDuaTuple } from "./duasQuranic";

export type DuaSource =
  | "Quran Majeed"
  | "Sahih Bukhari"
  | "Sahih Muslim"
  | "Sunnah / Masnoon";

export type DuaCategory =
  | "Quranic Rabbana"
  | "Prophets' Duas"
  | "Quranic Prayers"
  | "Sahih Bukhari"
  | "Sahih Muslim"
  | "Morning & Evening"
  | "Sleep & Wake"
  | "Masjid & Wudu"
  | "Food & Home"
  | "Travel & Nature"
  | "Distress & Grief"
  | "Shifa & Health"
  | "Istighfar & Tawbah"
  | "Parents & Family"
  | "Rizq & Barakah"
  | "Salah & Qiyam"
  | "Protection & Refuge"
  | "Ramadan & Jummah";

export interface DuaEntry {
  id: string;
  category: DuaCategory;
  source: DuaSource;
  reference: string;
  title: string;
  arabic: string;
  urdu: string;
  hindi: string;
  english: string;
  suggestedThemeId: string;
}

export const DUA_SOURCES: DuaSource[] = [
  "Quran Majeed",
  "Sahih Bukhari",
  "Sahih Muslim",
  "Sunnah / Masnoon",
];

export const DUA_CATEGORIES: DuaCategory[] = [
  "Quranic Rabbana",
  "Prophets' Duas",
  "Quranic Prayers",
  "Sahih Bukhari",
  "Sahih Muslim",
  "Morning & Evening",
  "Sleep & Wake",
  "Masjid & Wudu",
  "Food & Home",
  "Travel & Nature",
  "Distress & Grief",
  "Shifa & Health",
  "Istighfar & Tawbah",
  "Parents & Family",
  "Rizq & Barakah",
  "Salah & Qiyam",
  "Protection & Refuge",
  "Ramadan & Jummah",
];

const ALL_RAW: RawDuaTuple[] = [
  ...QURANIC_DUAS_RAW,
  ...BUKHARI_MUSLIM_DUAS_RAW,
  ...MASNOON_DUAS_RAW,
  ...COLLECTION2_DUAS_RAW,
];

export const ISLAMIC_DUAS: DuaEntry[] = ALL_RAW.map((row, idx) => {
  const [category, source, reference, title, arabic, urdu, hindi, english, bucket] = row;
  const safeBucket = Math.min(10, Math.max(1, bucket));
  const themeSeq = ((idx * 7) % 155) + 1;
  return {
    id: `dua-entry-${String(idx + 1).padStart(3, "0")}`,
    category,
    source,
    reference,
    title,
    arabic,
    urdu,
    hindi,
    english,
    suggestedThemeId: `dua-${String(safeBucket).padStart(2, "0")}-${String(themeSeq).padStart(3, "0")}`,
  };
});
