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

/**
 * Fetches Arabic Uthmani verses + selected translation directly from api.alquran.cloud
 * and pairs EVERY ayah with a CORS-enabled (`ACAO: *`) everyayah.com MP3 URL so audio
 * works loudly in BOTH Android APK and Web browsers with zero proxy needed.
 */
export async function fetchSurahAyahs(params: {
  surah: number;
  from: number;
  to: number;
  reciter: string;
  translation: string;
}): Promise<{ surah: SurahSummary; ayahs: AyahEntry[] }> {
  const { surah, reciter, translation } = params;
  const safeTranslation = /^[a-z0-9._-]+$/i.test(translation) ? translation : "en.sahih";

  try {
    const apiUrl = `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,${encodeURIComponent(
      safeTranslation
    )}`;
    const res = await fetch(apiUrl, { signal: AbortSignal.timeout(15000) });
    if (res.ok) {
      const payload = (await res.json()) as { data?: AlQuranEdition[] };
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
          ayahs.push({
            number: ar.number,
            numberInSurah: ar.numberInSurah,
            arabic: ar.text,
            translation: tr?.text || "",
            audioUrl: buildEveryAyahUrl(reciter, surah, ar.numberInSurah),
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
    translation: safeTranslation,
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
      audioUrl: buildEveryAyahUrl(reciter, surah, a.numberInSurah),
    })),
  };
}
