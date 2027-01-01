import { AyahEntry, SurahSummary } from "../types";

const SURAH_CACHE_KEY = "noorreel_surahs_cache_v1";

// Verified CORS-enabled (Access-Control-Allow-Origin: *) everyayah.com folders
// for ALL 22 famous Qaris so recitation streams loudly & directly in BOTH
// the standalone Android APK and the web app with ZERO backend dependency.
export const EVERYAYAH_FOLDER_MAP: Record<string, string> = {
  "ar.ahmedajamy": "ahmed_ibn_ali_al_ajamy_128kbps",
  "ar.alafasy": "Alafasy_128kbps",
  "ar.abdurrahmaansudais": "Abdurrahmaan_As-Sudais_192kbps",
  "ar.saoodshuraym": "Saood_ash-Shuraym_128kbps",
  "ar.mahermuaiqly": "MaherAlMuaiqly128kbps",
  "ar.abdulbasitmurattal": "Abdul_Basit_Murattal_192kbps",
  "ar.abdulsamad": "Abdul_Basit_Mujawwad_128kbps",
  "ar.minshawi": "Minshawy_Murattal_128kbps",
  "ar.minshawimujawwad": "Minshawy_Mujawwad_192kbps",
  "ar.husary": "Husary_128kbps",
  "ar.husarymujawwad": "Husary_128kbps_Mujawwad",
  "ar.shaatree": "Abu_Bakr_Ash-Shaatree_128kbps",
  "ar.hudhaify": "Hudhaify_128kbps",
  "ar.muhammadayyoub": "Muhammad_Ayyoub_128kbps",
  "ar.muhammadjibreel": "Muhammad_Jibreel_128kbps",
  "ar.hanirifai": "Hani_Rifai_192kbps",
  "ar.abdullahbasfar": "Abdullah_Basfar_192kbps",
  "ea:Yasser_Ad-Dussary_128kbps": "Yasser_Ad-Dussary_128kbps",
  "ea:Ghamadi_40kbps": "Ghamadi_40kbps",
  "ea:Nasser_Alqatami_128kbps": "Nasser_Alqatami_128kbps",
  "ea:Fares_Abbad_64kbps": "Fares_Abbad_64kbps",
  "ea:Salah_Al_Budair_128kbps": "Salah_Al_Budair_128kbps",
};

export function isNativeCapacitorApp(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  if (window.location.protocol === "capacitor:" || window.location.protocol === "file:") {
    return true;
  }
  // Capacitor Android serves static dist/ at https://localhost (port empty)
  if (
    window.location.hostname === "localhost" &&
    window.location.protocol === "https:" &&
    !window.location.port
  ) {
    return true;
  }
  return false;
}

function pad3(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(3, "0");
}

export function buildEveryAyahUrl(reciterId: string, surah: number, ayahInSurah: number): string {
  const folder = reciterId.startsWith("ea:")
    ? reciterId.slice(3)
    : EVERYAYAH_FOLDER_MAP[reciterId] || EVERYAYAH_FOLDER_MAP["ar.alafasy"];
  return `https://everyayah.com/data/${folder}/${pad3(surah)}${pad3(ayahInSurah)}.mp3`;
}

/**
 * Resolves any stored audio URL (including legacy `/api/quran/audio?url=...` links)
 * to a direct CORS-safe playable URL inside Android APK & offline-safe web clients.
 */
export function resolvePlayableAudioUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("data:") || rawUrl.startsWith("blob:")) return rawUrl;

  if (rawUrl.startsWith("/api/quran/audio")) {
    try {
      const qs = rawUrl.split("?")[1] || "";
      const params = new URLSearchParams(qs);
      const inner = params.get("url");
      if (inner) {
        if (isNativeCapacitorApp() || inner.includes("everyayah.com")) {
          return inner;
        }
        return rawUrl;
      }
    } catch {
      return rawUrl;
    }
  }

  return rawUrl;
}

function readCachedSurahs(): SurahSummary[] | null {
  try {
    const raw = localStorage.getItem(SURAH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SurahSummary[];
    if (Array.isArray(parsed) && parsed.length >= 114) return parsed;
  } catch {
    // ignore corrupted cache
  }
  return null;
}

function writeCachedSurahs(surahs: SurahSummary[]) {
  try {
    localStorage.setItem(SURAH_CACHE_KEY, JSON.stringify(surahs));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Fetches all 114 Surahs directly from api.alquran.cloud (CORS `*`, works in APK & Web)
 * with localStorage cache and optional /api/quran/surahs fallback.
 */
export async function fetchAllSurahs(): Promise<SurahSummary[]> {
  const cached = readCachedSurahs();
  if (cached) return cached;

  // Direct CORS-friendly Quran API first (works inside standalone APK without server.ts!)
  try {
    const directRes = await fetch("https://api.alquran.cloud/v1/surah", {
      signal: AbortSignal.timeout(12000),
    });
    if (directRes.ok) {
      const json = (await directRes.json()) as { data?: SurahSummary[] };
      if (Array.isArray(json.data) && json.data.length > 0) {
        writeCachedSurahs(json.data);
        return json.data;
      }
    }
  } catch {
    // fallback below
  }

  // Fallback to local backend proxy if available
  const proxyRes = await fetch("/api/quran/surahs", {
    signal: AbortSignal.timeout(10000),
  });
  if (!proxyRes.ok) {
    throw new Error("Could not load Surahs. Please check your internet connection.");
  }
  const data = (await proxyRes.json()) as { surahs?: SurahSummary[]; error?: string };
  if (!Array.isArray(data.surahs) || data.surahs.length === 0) {
    throw new Error(data.error || "Surah list unavailable.");
  }
  writeCachedSurahs(data.surahs);
  return data.surahs;
}

interface AlQuranEdition {
  identifier?: string;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType?: string;
  ayahs: Array<{
    number: number;
    numberInSurah: number;
    text: string;
  }>;
}

interface CdnSurahResponse {
  chapter?: Array<{
    chapter: number;
    verse: number;
    text: string;
  }>;
}

const CDN_EDITION_CACHE = new Map<string, Map<number, string>>();

/**
 * Strips scholarly footnote markers like [۱], [12] and cleans stray leading dots/quotes
 * so Urdu, Hindi, and English translations look crisp and clean on video slides.
 */
export function cleanTranslationText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\s*\[[0-9۰-۹٠-٩]+\]\s*/g, " ")
    .replace(/^\s*[-–—]\s*/, "")
    .replace(/^\s*\.(?=[A-Za-z“"])/, "")
    .replace(/,\s*\.(?=[A-Za-z“"])/g, ', "')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Fetches a single Surah translation map (verseNumber -> text) from either:
 *  - `cdn:<edition>` (jsDelivr fawazahmed0/quran-api — hosts Shaikh-ul-Hind Deobandi, Mufti Taqi Usmani, etc., ACAO: *)
 *  - standard `api.alquran.cloud` edition IDs (`en.sahih`, `ur.jalandhry`, `hi.hindi`, `hi.farooq`, etc.)
 */
export async function fetchSurahTranslationMap(
  surah: number,
  editionId: string
): Promise<Map<number, string>> {
  const cleanId = editionId.trim();
  if (!cleanId) return new Map();

  const cacheKey = `${surah}:${cleanId}`;
  const cached = CDN_EDITION_CACHE.get(cacheKey);
  if (cached) return cached;

  const result = new Map<number, string>();

  if (cleanId.startsWith("cdn:")) {
    const slug = cleanId.slice(4);
    if (!/^[a-z0-9-]+$/i.test(slug)) return result;
    const url = `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/${encodeURIComponent(
      slug
    )}/${surah}.json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (res.ok) {
      const json = (await res.json()) as CdnSurahResponse;
      for (const row of json.chapter || []) {
        if (typeof row.verse === "number" && row.text) {
          result.set(row.verse, cleanTranslationText(row.text));
        }
      }
      if (result.size > 0) CDN_EDITION_CACHE.set(cacheKey, result);
    }
    return result;
  }

  // Fallback mapping for non-cdn IDs -> api.alquran.cloud
  if (!/^[a-z0-9._-]+$/i.test(cleanId)) return result;
  const apiUrl = `https://api.alquran.cloud/v1/surah/${surah}/${encodeURIComponent(cleanId)}`;
  const res = await fetch(apiUrl, { signal: AbortSignal.timeout(15000) });
  if (res.ok) {
    const json = (await res.json()) as { data?: AlQuranEdition };
    for (const a of json.data?.ayahs || []) {
      if (typeof a.numberInSurah === "number" && a.text) {
        result.set(a.numberInSurah, cleanTranslationText(a.text));
      }
    }
    if (result.size > 0) CDN_EDITION_CACHE.set(cacheKey, result);
  }
  return result;
}

/**
 * Fetches Arabic Uthmani verses + primary translation + optional authentic Urdu (Ulama-e-Deoband)
 * and Hindi translations in parallel directly from CORS-enabled CDNs (works in BOTH APK and Web).
 */
export async function fetchSurahAyahs(params: {
  surah: number;
  from: number;
  to: number;
  reciter: string;
  translation: string;
  urduEdition?: string;
  hindiEdition?: string;
}): Promise<{ surah: SurahSummary; ayahs: AyahEntry[] }> {
  const { surah, reciter, translation, urduEdition, hindiEdition } = params;
  const isCdnPrimary = translation.startsWith("cdn:");
  const alquranTrans = isCdnPrimary
    ? "en.sahih"
    : /^[a-z0-9._-]+$/i.test(translation)
    ? translation
    : "en.sahih";

  try {
    const apiUrl = `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,${encodeURIComponent(
      alquranTrans
    )}`;

    const [arabicRes, primaryCdnMap, urduMap, hindiMap] = await Promise.all([
      fetch(apiUrl, { signal: AbortSignal.timeout(15000) }),
      isCdnPrimary
        ? fetchSurahTranslationMap(surah, translation).catch(() => new Map<number, string>())
        : Promise.resolve(null),
      urduEdition
        ? fetchSurahTranslationMap(surah, urduEdition).catch(() => new Map<number, string>())
        : Promise.resolve(new Map<number, string>()),
      hindiEdition
        ? fetchSurahTranslationMap(surah, hindiEdition).catch(() => new Map<number, string>())
        : Promise.resolve(new Map<number, string>()),
    ]);

    if (arabicRes.ok) {
      const payload = (await arabicRes.json()) as { data?: AlQuranEdition[] };
      if (Array.isArray(payload.data) && payload.data.length >= 2) {
        const arabicEd = payload.data[0];
        const transEd = payload.data[1];
        const total = arabicEd.numberOfAyahs || arabicEd.ayahs.length;
        const from = Math.max(1, Math.min(params.from, total));
        const to = Math.min(total, Math.max(from, params.to));
        const ayahs: AyahEntry[] = [];
        for (let i = from - 1; i < to; i++) {
          const ar = arabicEd.ayahs[i];
          const tr = transEd.ayahs[i];
          if (!ar) continue;
          const vNum = ar.numberInSurah;
          const primaryText =
            (primaryCdnMap && primaryCdnMap.get(vNum)) ||
            cleanTranslationText(tr?.text || "");
          const urduText = urduMap.get(vNum) || "";
          const hindiText = hindiMap.get(vNum) || "";
          ayahs.push({
            number: ar.number,
            numberInSurah: vNum,
            arabic: ar.text,
            translation: primaryText,
            urduTranslation: urduText || undefined,
            hindiTranslation: hindiText || undefined,
            audioUrl: buildEveryAyahUrl(reciter, surah, vNum),
          });
        }
        return {
          surah: {
            number: surah,
            name: arabicEd.name,
            englishName: arabicEd.englishName,
            englishNameTranslation: arabicEd.englishNameTranslation,
            numberOfAyahs: total,
            revelationType: arabicEd.revelationType || "",
          },
          ayahs,
        };
      }
    }
  } catch {
    // fallback to backend proxy if direct fetch fails
  }

  const qs = new URLSearchParams({
    surah: String(surah),
    from: String(params.from),
    to: String(params.to),
    reciter,
    translation: alquranTrans,
  });
  const proxyRes = await fetch(`/api/quran/ayahs?${qs.toString()}`, {
    signal: AbortSignal.timeout(15000),
  });
  const data = (await proxyRes.json()) as {
    surah?: SurahSummary;
    ayahs?: AyahEntry[];
    error?: string;
  };
  if (!proxyRes.ok || !data.surah || !data.ayahs) {
    throw new Error(data.error || "Failed to load ayahs. Check internet and retry.");
  }
  return {
    surah: data.surah,
    ayahs: data.ayahs.map((a) => ({
      ...a,
      translation: cleanTranslationText(a.translation || ""),
      audioUrl: buildEveryAyahUrl(reciter, surah, a.numberInSurah),
    })),
  };
}
