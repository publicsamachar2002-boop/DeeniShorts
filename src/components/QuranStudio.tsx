import { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, Plus, Search } from "lucide-react";
import { QURAN_RECITERS, QURAN_TRANSLATIONS } from "../data/presets";
import { audioEngine } from "../utils/audioEngine";
import { fetchAllSurahs, fetchSurahAyahs, resolvePlayableAudioUrl } from "../utils/quranClient";
import { AudioTrackAsset, AyahEntry, SurahSummary, VideoSlide } from "../types";

interface QuranStudioProps {
  compact?: boolean;
  arabicFontFamily?: string;
  onApplyToVideo: (payload: {
    title: string;
    slides: VideoSlide[];
    masterAudio: AudioTrackAsset | null;
  }) => void;
}

export function QuranStudio({ compact, arabicFontFamily, onApplyToVideo }: QuranStudioProps) {
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [surahSearch, setSurahSearch] = useState("");
  const [selectedSurah, setSelectedSurah] = useState<number>(94); // Surah Ash-Sharh
  const [reciter, setReciter] = useState<string>("ar.ahmedajamy");
  const [translation, setTranslation] = useState<string>("en.sahih");
  const [fromAyah, setFromAyah] = useState<number>(1);
  const [toAyah, setToAyah] = useState<number>(6);
  const [ayahs, setAyahs] = useState<AyahEntry[]>([]);
  const [surahMeta, setSurahMeta] = useState<SurahSummary | null>(null);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [loadingAyahs, setLoadingAyahs] = useState(false);
  const [syncProgress, setSyncProgress] = useState("");
  const [error, setError] = useState("");
  const [playingAyahNum, setPlayingAyahNum] = useState<number | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const loadSurahDirectory = async () => {
    setLoadingSurahs(true);
    setError("");
    try {
      const list = await fetchAllSurahs();
      setSurahs(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load Surahs. Please check internet connection."
      );
    } finally {
      setLoadingSurahs(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoadingSurahs(true);
    fetchAllSurahs()
      .then((list) => {
        if (!active) return;
        setSurahs(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load Surahs. Please check internet connection."
        );
      })
      .finally(() => {
        if (active) setLoadingSurahs(false);
      });
    return () => {
      active = false;
      previewAudioRef.current?.pause();
      audioEngine.stopVoice();
    };
  }, []);

  const loadAyahs = async (sNum: number, from: number, to: number, rec: string, tr: string) => {
    setLoadingAyahs(true);
    setError("");
    try {
      const data = await fetchSurahAyahs({
        surah: sNum,
        from,
        to,
        reciter: rec,
        translation: tr,
      });
      setSurahMeta(data.surah);
      setAyahs(data.ayahs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the Quran service. Please retry."
      );
      setAyahs([]);
    } finally {
      setLoadingAyahs(false);
    }
  };

  useEffect(() => {
    const info = surahs.find((s) => s.number === selectedSurah);
    const maxAyah = info?.numberOfAyahs || 8;
    const clampedFrom = Math.min(Math.max(1, fromAyah), maxAyah);
    const clampedTo = Math.min(maxAyah, Math.max(clampedFrom, toAyah));
    void loadAyahs(selectedSurah, clampedFrom, clampedTo, reciter, translation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurah, reciter, translation]);

  const handleSurahPick = (s: SurahSummary) => {
    setSelectedSurah(s.number);
    setFromAyah(1);
    setToAyah(Math.min(s.numberOfAyahs, 6));
    previewAudioRef.current?.pause();
    setPlayingAyahNum(null);
  };

  const applyRangePreset = (from: number, to: number) => {
    const maxAyah = surahMeta?.numberOfAyahs || surahs.find((s) => s.number === selectedSurah)?.numberOfAyahs || 286;
    const f = Math.max(1, Math.min(from, maxAyah));
    const t = Math.max(f, Math.min(to, maxAyah));
    setFromAyah(f);
    setToAyah(t);
    void loadAyahs(selectedSurah, f, t, reciter, translation);
  };

  const handlePreviewAyah = (ayah: AyahEntry) => {
    if (!ayah.audioUrl) return;
    if (playingAyahNum === ayah.numberInSurah) {
      previewAudioRef.current?.pause();
      audioEngine.stopVoice();
      setPlayingAyahNum(null);
      return;
    }

    previewAudioRef.current?.pause();
    setError("");
    const directUrl = resolvePlayableAudioUrl(ayah.audioUrl);
    setPlayingAyahNum(ayah.numberInSurah);

    void audioEngine
      .playPreview(directUrl, 145, () => {
        setPlayingAyahNum(null);
      })
      .catch(() => {
        // Fallback to native HTMLAudioElement if decodeAudioData fails on device
        if (!previewAudioRef.current) {
          previewAudioRef.current = new Audio();
          previewAudioRef.current.preload = "auto";
          previewAudioRef.current.volume = 1.0;
          previewAudioRef.current.addEventListener("ended", () => setPlayingAyahNum(null));
          previewAudioRef.current.addEventListener("error", () => {
            setPlayingAyahNum(null);
            setError("Audio could not play. Please check internet or try another Qari.");
          });
        }
        previewAudioRef.current.volume = 1.0;
        previewAudioRef.current.src = directUrl;
        previewAudioRef.current.load();
        void previewAudioRef.current.play().catch(() => {
          setPlayingAyahNum(null);
          setError("Tap play again or check phone media volume.");
        });
      });
  };

  const handleUseAll = async () => {
    if (ayahs.length === 0 || !surahMeta) return;
    previewAudioRef.current?.pause();
    setPlayingAyahNum(null);
    setLoadingAyahs(true);
    setSyncProgress(`Syncing audio timing 0 / ${ayahs.length}...`);
    const reciterLabel =
      QURAN_RECITERS.find((r) => r.id === reciter)?.name || "Quran Recitation";

    try {
      const slides: VideoSlide[] = new Array(ayahs.length);
      const batchSize = 5;
      for (let i = 0; i < ayahs.length; i += batchSize) {
        const chunk = ayahs.slice(i, i + batchSize);
        const built = await Promise.all(
          chunk.map(async (a) => {
            const directAudio = a.audioUrl ? resolvePlayableAudioUrl(a.audioUrl) : undefined;
            const realDur = directAudio ? await audioEngine.probeDuration(directAudio) : 0;
            const fallbackDur = Math.max(4.5, Math.round(a.arabic.length / 9));
            return {
              id: `quran-${surahMeta.number}-${a.numberInSurah}-${Date.now()}`,
              arabic: a.arabic,
              translation: a.translation,
              reference: `Surah ${surahMeta.englishName} ${surahMeta.number}:${a.numberInSurah}`,
              duration: realDur > 1 ? Number((realDur + 0.35).toFixed(1)) : fallbackDur,
              audioUrl: directAudio,
            };
          })
        );
        built.forEach((sl, j) => {
          slides[i + j] = sl;
        });
        setSyncProgress(
          `Syncing audio timing ${Math.min(i + batchSize, ayahs.length)} / ${ayahs.length}...`
        );
      }

      const firstAudio = slides[0]?.audioUrl
        ? {
            id: `audio-q-${surahMeta.number}-${Date.now()}`,
            label: `${surahMeta.englishName} · ${reciterLabel}`,
            source: "quran" as const,
            url: slides[0].audioUrl,
            duration: slides[0].duration,
            mimeType: "audio/mpeg",
          }
        : null;

      onApplyToVideo({
        title: `Surah ${surahMeta.englishName} (${fromAyah}-${toAyah})`,
        slides,
        masterAudio: slides.length === 1 ? firstAudio : null,
      });
    } finally {
      setLoadingAyahs(false);
      setSyncProgress("");
    }
  };

  const handleUseSingleAyah = async (a: AyahEntry) => {
    if (!surahMeta) return;
    previewAudioRef.current?.pause();
    setPlayingAyahNum(null);
    setLoadingAyahs(true);
    const reciterLabel =
      QURAN_RECITERS.find((r) => r.id === reciter)?.name || "Quran Recitation";
    const directAudio = a.audioUrl ? resolvePlayableAudioUrl(a.audioUrl) : "";
    try {
      const realDur = directAudio ? await audioEngine.probeDuration(directAudio) : 0;
      const duration =
        realDur > 1
          ? Number((realDur + 0.35).toFixed(1))
          : Math.max(5.5, Math.round(a.arabic.length / 8));
      onApplyToVideo({
        title: `${surahMeta.englishName} ${surahMeta.number}:${a.numberInSurah}`,
        slides: [
          {
            id: `quran-${surahMeta.number}-${a.numberInSurah}-${Date.now()}`,
            arabic: a.arabic,
            translation: a.translation,
            reference: `Surah ${surahMeta.englishName} ${surahMeta.number}:${a.numberInSurah}`,
            duration,
            audioUrl: directAudio || undefined,
          },
        ],
        masterAudio: directAudio
          ? {
              id: `audio-q-${a.number}-${Date.now()}`,
              label: `${surahMeta.englishName} ${a.numberInSurah} · ${reciterLabel}`,
              source: "quran",
              url: directAudio,
              duration,
              mimeType: "audio/mpeg",
            }
          : null,
      });
    } finally {
      setLoadingAyahs(false);
    }
  };

  const filteredSurahs = surahs.filter((s) => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.englishName.toLowerCase().includes(q) ||
      s.englishNameTranslation.toLowerCase().includes(q) ||
      String(s.number).includes(q)
    );
  });

  if (compact) {
    return (
      <div className="space-y-4">
        <div>
          <p className="text-xs text-[#C8A252] mb-1">Authentic · Free Recitation Audio</p>
          <p className="text-xs text-[#8B958F]">
            Select any Surah and reciter to import synced Arabic verses, translation, and audio.
          </p>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] text-[#9BA49E] mb-1">Surah</label>
            <select
              value={selectedSurah}
              onChange={(e) => {
                const n = Number(e.target.value);
                const info = surahs.find((s) => s.number === n);
                setSelectedSurah(n);
                setFromAyah(1);
                setToAyah(Math.min(info?.numberOfAyahs || 5, 5));
              }}
              className="w-full px-2.5 py-2 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
            >
              {surahs.length === 0 ? (
                <option value={94}>94. Ash-Sharh</option>
              ) : (
                surahs.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.englishName} ({s.numberOfAyahs})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] text-[#9BA49E]">Reciter Voice (Qari)</label>
              <span className="text-[10px] font-mono tabular-nums text-[#C8A252]">
                {QURAN_RECITERS.length} Qaris
              </span>
            </div>
            <select
              value={reciter}
              onChange={(e) => setReciter(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
            >
              <optgroup label="Featured & Haramain Qaris">
                {QURAN_RECITERS.filter((r) => r.featured).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.style}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Classic Legends & Global Qaris">
                {QURAN_RECITERS.filter((r) => !r.featured).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.style}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#9BA49E] mb-1">Translation</label>
            <select
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
            >
              {QURAN_TRANSLATIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2 items-end">
              <div>
                <label className="block text-[11px] text-[#9BA49E] mb-1">From Ayah</label>
                <input
                  type="number"
                  min={1}
                  max={surahMeta?.numberOfAyahs || 286}
                  value={fromAyah}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 1);
                    setFromAyah(v);
                    if (v > toAyah) setToAyah(v);
                  }}
                  className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#9BA49E] mb-1">To Ayah</label>
                <input
                  type="number"
                  min={fromAyah}
                  max={surahMeta?.numberOfAyahs || 286}
                  value={toAyah}
                  onChange={(e) =>
                    setToAyah(Math.max(fromAyah, Number(e.target.value) || fromAyah))
                  }
                  className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  void loadAyahs(selectedSurah, fromAyah, toAyah, reciter, translation)
                }
                className="py-1.5 text-xs font-medium bg-[#1E2724] text-[#EAE8E1] border border-[#2D3934] rounded-lg hover:bg-[#27332F]"
              >
                Load
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {[
                { label: "1–5", f: 1, t: 5 },
                { label: "1–10", f: 1, t: 10 },
                { label: "1–20", f: 1, t: 20 },
                {
                  label: `Full (${surahMeta?.numberOfAyahs || "All"})`,
                  f: 1,
                  t: surahMeta?.numberOfAyahs || 286,
                },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyRangePreset(p.f, p.t)}
                  className="px-2 py-1 text-[10px] font-mono tabular-nums rounded-md border border-[#26312C] text-[#A9B3AD] hover:border-[#C8A252] hover:text-[#DFBF73] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#E58A7E] bg-[#2B1715] rounded-lg p-2.5">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                void loadSurahDirectory();
                void loadAyahs(selectedSurah, fromAyah, toAyah, reciter, translation);
              }}
              className="px-2 py-1 text-[10px] font-medium bg-[#3D221F] text-[#FFD8D2] rounded shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={loadingAyahs || ayahs.length === 0}
          onClick={handleUseAll}
          className="w-full py-2 text-xs font-semibold studio-3d-btn-gold rounded-lg disabled:opacity-50"
        >
          {syncProgress ||
            `Add Ayat ${fromAyah}–${Math.min(toAyah, surahMeta?.numberOfAyahs || toAyah)} (${ayahs.length}) · Unlimited`}
        </button>

        {loadingAyahs ? (
          <div className="py-8 flex flex-col items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#C8A252]" />
            {syncProgress && (
              <span className="text-[11px] text-[#A0AAA4] tabular-nums">{syncProgress}</span>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {ayahs.map((a) => (
              <div
                key={a.number}
                className="p-3 bg-[#0E1311] border border-[#202925] rounded-lg space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono tabular-nums text-[#C8A252]">
                    {surahMeta?.number}:{a.numberInSurah}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePreviewAyah(a)}
                      aria-label="Preview ayah audio"
                      className="p-1 text-[#A0AAA4] hover:text-[#EAE8E1] rounded"
                    >
                      {playingAyahNum === a.numberInSurah ? (
                        <Pause className="w-3.5 h-3.5 text-[#C8A252]" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUseSingleAyah(a)}
                      className="px-2 py-0.5 text-[11px] text-[#EAE8E1] bg-[#1D2622] rounded hover:bg-[#2A3631]"
                    >
                      Use
                    </button>
                  </div>
                </div>
                <p
                  dir="rtl"
                  className="text-base leading-loose text-[#F5F2EA]"
                  style={{ fontFamily: arabicFontFamily || "var(--font-arabic)" }}
                >
                  {a.arabic}
                </p>
                <p className="text-[11px] leading-relaxed text-[#9DA7A1]">{a.translation}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Full-page Quran Browser view
  return (
    <div className="h-full flex overflow-hidden">
      {/* Left Surah Directory */}
      <aside className="w-72 shrink-0 border-r border-[#1E2623] bg-[#0E1210] flex flex-col">
        <div className="p-4 border-b border-[#1E2623]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7D8781] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder="Find Surah..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#141A18] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#6E7872] focus:border-[#C8A252] focus:outline-none"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingSurahs ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-[#C8A252]" />
            </div>
          ) : (
            filteredSurahs.map((s) => (
              <button
                key={s.number}
                type="button"
                onClick={() => handleSurahPick(s)}
                className={`w-full px-4 py-3 flex items-center justify-between text-left border-b border-[#161C1A] transition-colors ${
                  s.number === selectedSurah
                    ? "bg-[#1A221F] text-[#F4F1E8]"
                    : "text-[#A0AAA4] hover:bg-[#131917]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono tabular-nums text-[#C8A252] w-6 shrink-0">
                    {s.number}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{s.englishName}</div>
                    <div className="text-[11px] text-[#7F8983] truncate">
                      {s.englishNameTranslation} · {s.numberOfAyahs} ayahs
                    </div>
                  </div>
                </div>
                <span
                  className="text-base text-[#D9D2C0] shrink-0"
                  style={{ fontFamily: "var(--font-arabic)" }}
                >
                  {s.name.replace("سُورَةُ ", "")}
                </span>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Main Ayah Workspace */}
      <div className="flex-1 overflow-y-auto px-8 py-7">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1E2623]">
            <div>
              <p className="text-xs text-[#C8A252] mb-1.5">
                Al-Quran Al-Kareem · Free Authentic Recitation Audio
              </p>
              <h1
                className="text-3xl font-semibold text-[#F4F1E8]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {surahMeta ? `Surah ${surahMeta.englishName}` : "Loading Surah..."}
              </h1>
              {surahMeta && (
                <p className="mt-1 text-xs text-[#8B958F]">
                  {surahMeta.englishNameTranslation} · {surahMeta.numberOfAyahs} verses
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={ayahs.length === 0 || loadingAyahs}
              onClick={handleUseAll}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold studio-3d-btn-gold rounded-lg disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {syncProgress ||
                `Add Ayat ${fromAyah}–${Math.min(toAyah, surahMeta?.numberOfAyahs || toAyah)} (${ayahs.length} slides)`}
            </button>
          </div>

          <div className="py-5 grid grid-cols-1 md:grid-cols-4 gap-3 border-b border-[#18201D]">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] text-[#8B958F]">Reciter (Qari)</label>
                <span className="text-[10px] font-mono tabular-nums text-[#C8A252]">
                  {QURAN_RECITERS.length} famous
                </span>
              </div>
              <select
                value={reciter}
                onChange={(e) => setReciter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#121715] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
              >
                <optgroup label="Featured & Haramain Qaris">
                  {QURAN_RECITERS.filter((r) => r.featured).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.style}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Classic Legends & Global Qaris">
                  {QURAN_RECITERS.filter((r) => !r.featured).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.style}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#8B958F] mb-1.5">Translation</label>
              <select
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#121715] border border-[#242E2A] rounded-lg text-[#EAE8E1] focus:border-[#C8A252] focus:outline-none"
              >
                {QURAN_TRANSLATIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-[#8B958F] mb-1.5">From Ayah</label>
                <input
                  type="number"
                  min={1}
                  max={surahMeta?.numberOfAyahs || 286}
                  value={fromAyah}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 1);
                    setFromAyah(v);
                    if (v > toAyah) setToAyah(v);
                  }}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#121715] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#8B958F] mb-1.5">To Ayah</label>
                <input
                  type="number"
                  min={fromAyah}
                  max={surahMeta?.numberOfAyahs || 286}
                  value={toAyah}
                  onChange={(e) =>
                    setToAyah(Math.max(fromAyah, Number(e.target.value) || fromAyah))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#121715] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
                />
              </div>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => void loadAyahs(selectedSurah, fromAyah, toAyah, reciter, translation)}
                className="w-full py-2 text-xs font-medium bg-[#1C2421] text-[#EAE8E1] border border-[#2D3934] rounded-lg hover:bg-[#25302C]"
              >
                Load Ayah Range
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-3 border-b border-[#161E1B]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#8B958F] mr-1">Quick range:</span>
              {[
                { label: "Ayat 1–5", f: 1, t: 5 },
                { label: "Ayat 1–10", f: 1, t: 10 },
                { label: "Ayat 1–20", f: 1, t: 20 },
                { label: "Ayat 1–50", f: 1, t: 50 },
                {
                  label: `Full Surah (1–${surahMeta?.numberOfAyahs || "All"})`,
                  f: 1,
                  t: surahMeta?.numberOfAyahs || 286,
                },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyRangePreset(p.f, p.t)}
                  className="px-2.5 py-1 text-[11px] font-mono tabular-nums rounded-md border border-[#26312C] bg-[#101513] text-[#B8C2BC] hover:border-[#C8A252] hover:text-[#DFBF73] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-[#C8A252] tabular-nums">
              Unlimited video timing
            </span>
          </div>

          {error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E58A7E] bg-[#2B1715] border border-[#522B27] rounded-lg p-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  if (surahs.length === 0) {
                    void loadSurahDirectory();
                  } else {
                    void loadAyahs(selectedSurah, fromAyah, toAyah, reciter, translation);
                  }
                }}
                className="px-2.5 py-1 text-[11px] font-medium bg-[#3F201D] border border-[#723832] rounded text-[#FFD4CE] hover:bg-[#4F2824] shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {loadingAyahs ? (
            <div className="py-24 flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#C8A252]" />
              {syncProgress && (
                <span className="text-xs text-[#A0AAA4] tabular-nums">{syncProgress}</span>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#1A221F] mt-4 pb-16">
              {ayahs.map((a) => (
                <div key={a.number} className="py-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono tabular-nums text-[#C8A252]">
                      Ayah {surahMeta?.number}:{a.numberInSurah}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePreviewAyah(a)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#141A18] border border-[#242E2A] rounded-lg text-[#EAE8E1] hover:border-[#4A5952]"
                      >
                        {playingAyahNum === a.numberInSurah ? (
                          <>
                            <Pause className="w-3.5 h-3.5 text-[#C8A252]" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 text-[#C8A252]" /> Listen
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUseSingleAyah(a)}
                        className="px-3 py-1.5 text-xs font-medium bg-[#1E2724] text-[#EAE8E1] rounded-lg hover:bg-[#2A3732]"
                      >
                        Use in Video
                      </button>
                    </div>
                  </div>
                  <p
                    dir="rtl"
                    className="text-2xl lg:text-3xl leading-[2.1] text-[#F5F2EA]"
                    style={{ fontFamily: arabicFontFamily || "var(--font-arabic)" }}
                  >
                    {a.arabic}
                  </p>
                  <p className="text-sm leading-relaxed text-[#B2BBB5] max-w-3xl">
                    {a.translation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
