import { Minus, Plus, Type } from "lucide-react";

interface QuranFontSizeControlProps {
  arabicSize: number;
  translationSize: number;
  arabicFontFamily?: string;
  compact?: boolean;
  onChange: (patch: { arabicFontSize?: number; translationFontSize?: number }) => void;
}

const ARABIC_MIN = 32;
const ARABIC_MAX = 110;
const TRANS_MIN = 18;
const TRANS_MAX = 56;

const ARABIC_PRESETS = [
  { label: "Chhota", value: 44 },
  { label: "Normal", value: 62 },
  { label: "Bada", value: 80 },
  { label: "Bohot Bada", value: 96 },
] as const;

const TRANS_PRESETS = [
  { label: "Chhota", value: 22 },
  { label: "Normal", value: 29 },
  { label: "Bada", value: 36 },
  { label: "Bohot Bada", value: 44 },
] as const;

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export function getArabicReaderPx(arabicSize: number, compact?: boolean): number {
  const factor = compact ? 0.36 : 0.48;
  return Math.round(clamp(arabicSize * factor, compact ? 15 : 18, compact ? 38 : 54));
}

export function getTranslationReaderPx(translationSize: number, compact?: boolean): number {
  const factor = compact ? 0.46 : 0.56;
  return Math.round(clamp(translationSize * factor, compact ? 11 : 12, compact ? 24 : 30));
}

export function getUrduReaderPx(translationSize: number, compact?: boolean): number {
  const factor = compact ? 0.56 : 0.68;
  return Math.round(clamp(translationSize * factor, compact ? 13 : 15, compact ? 28 : 36));
}

export function QuranFontSizeControl({
  arabicSize,
  translationSize,
  arabicFontFamily,
  compact,
  onChange,
}: QuranFontSizeControlProps) {
  const previewArabicPx = getArabicReaderPx(arabicSize, true);
  const previewTransPx = getTranslationReaderPx(translationSize, true);
  const previewUrduPx = getUrduReaderPx(translationSize, true);

  return (
    <div className="p-3 sm:p-3.5 rounded-xl bg-[#0D1614] border border-[#C8A252]/40 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#C8A252]/15 border border-[#C8A252]/50 flex items-center justify-center shrink-0">
            <Type className="w-4 h-4 text-[#FFC847]" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#FFF4D1] leading-tight">
              Harf &amp; Tarjuma Size Control
            </h3>
            <p className="text-[10.5px] text-[#9EB2AA] leading-tight">
              Badi Ayat ke liye yahan se size badhayein ya chhota karein
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-[#12261F] border border-[#34D399]/40 text-[#86F7C7] whitespace-nowrap">
          Auto-Fit ON
        </span>
      </div>

      {/* Arabic Size Row */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#F5E7C1]">
            Arabic Harf Size
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#1D1609] border border-[#FFC847]/60 text-xs font-mono font-extrabold tabular-nums text-[#FFD76B]">
            {arabicSize} px
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease Arabic font size"
            onClick={() =>
              onChange({ arabicFontSize: clamp(arabicSize - 4, ARABIC_MIN, ARABIC_MAX) })
            }
            className="w-8 h-8 rounded-lg bg-[#16211D] border border-[#30423B] text-[#F4F1E8] hover:border-[#FFC847] flex items-center justify-center shrink-0 active:scale-95"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={ARABIC_MIN}
            max={ARABIC_MAX}
            step={2}
            value={arabicSize}
            onChange={(e) => onChange({ arabicFontSize: Number(e.target.value) })}
            className="flex-1 studio-slider min-w-0"
          />
          <button
            type="button"
            aria-label="Increase Arabic font size"
            onClick={() =>
              onChange({ arabicFontSize: clamp(arabicSize + 4, ARABIC_MIN, ARABIC_MAX) })
            }
            className="w-8 h-8 rounded-lg bg-[#16211D] border border-[#30423B] text-[#F4F1E8] hover:border-[#FFC847] flex items-center justify-center shrink-0 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {ARABIC_PRESETS.map((p) => {
            const active = Math.abs(arabicSize - p.value) <= 2;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => onChange({ arabicFontSize: p.value })}
                className={`py-1 px-1 rounded-md text-[10px] font-bold border transition-all truncate ${
                  active
                    ? "bg-[#C8A252] text-[#141008] border-[#FFE08A]"
                    : "bg-[#111A17] text-[#C5D1CC] border-[#263630] hover:border-[#C8A252]/70"
                }`}
              >
                {p.value} · {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Translation Size Row */}
      <div className="space-y-1.5 pt-2 border-t border-[#1D2B25]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#D8F0E4]">
            Tarjuma Size (Urdu / Hindi / English)
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#0B1F18] border border-[#34D399]/60 text-xs font-mono font-extrabold tabular-nums text-[#86F7C7]">
            {translationSize} px
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease translation font size"
            onClick={() =>
              onChange({
                translationFontSize: clamp(translationSize - 2, TRANS_MIN, TRANS_MAX),
              })
            }
            className="w-8 h-8 rounded-lg bg-[#16211D] border border-[#30423B] text-[#F4F1E8] hover:border-[#34D399] flex items-center justify-center shrink-0 active:scale-95"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={TRANS_MIN}
            max={TRANS_MAX}
            step={1}
            value={translationSize}
            onChange={(e) => onChange({ translationFontSize: Number(e.target.value) })}
            className="flex-1 studio-slider min-w-0"
          />
          <button
            type="button"
            aria-label="Increase translation font size"
            onClick={() =>
              onChange({
                translationFontSize: clamp(translationSize + 2, TRANS_MIN, TRANS_MAX),
              })
            }
            className="w-8 h-8 rounded-lg bg-[#16211D] border border-[#30423B] text-[#F4F1E8] hover:border-[#34D399] flex items-center justify-center shrink-0 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {TRANS_PRESETS.map((p) => {
            const active = Math.abs(translationSize - p.value) <= 1;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => onChange({ translationFontSize: p.value })}
                className={`py-1 px-1 rounded-md text-[10px] font-bold border transition-all truncate ${
                  active
                    ? "bg-[#10B981] text-[#051811] border-[#A7F3D0]"
                    : "bg-[#111A17] text-[#C5D1CC] border-[#263630] hover:border-[#34D399]/70"
                }`}
              >
                {p.value} · {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Sample Word Preview showing exact size per number */}
      <div className="p-2.5 rounded-lg bg-[#080F0D] border border-[#22342C] text-center space-y-1.5 overflow-hidden">
        <div className="flex items-center justify-between text-[10px] text-[#8FA39A] font-mono">
          <span>Live Sample Preview</span>
          <span>
            Arabic {arabicSize} · Tarjuma {translationSize}
          </span>
        </div>
        <p
          dir="rtl"
          className="font-bold text-[#FFF9EA] leading-[1.7] transition-all"
          style={{
            fontFamily: arabicFontFamily || "var(--font-arabic)",
            fontSize: `${compact ? Math.min(previewArabicPx, 30) : previewArabicPx}px`,
          }}
        >
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>
        <p
          dir="rtl"
          className="font-bold text-[#F7ECCE] leading-[1.6] transition-all"
          style={{
            fontFamily: '"Noto Nastaliq Urdu", "Amiri", serif',
            fontSize: `${compact ? Math.min(previewUrduPx, 20) : previewUrduPx}px`,
          }}
        >
          شروع اللہ کے نام سے جو بڑا مہربان ہے
        </p>
        <p
          className="font-semibold text-[#D6E5DE] leading-snug transition-all"
          style={{
            fontSize: `${compact ? Math.min(previewTransPx, 17) : previewTransPx}px`,
          }}
        >
          In the name of Allah, the Most Merciful
        </p>
      </div>
    </div>
  );
}
