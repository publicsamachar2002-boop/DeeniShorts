import { useRef, useState } from "react";
import { Download, Loader2, Play, Upload, Volume2 } from "lucide-react";
import {
  AI_VOICE_PRESETS,
  QUICK_SCRIPT_TOPICS,
  VOICE_LANGUAGES,
  VOICE_STYLES,
} from "../data/presets";
import { audioEngine } from "../utils/audioEngine";
import { isNativeCapacitorApp } from "../utils/quranClient";
import { AudioTrackAsset, VideoSlide } from "../types";

interface VoiceStudioProps {
  currentAudio: AudioTrackAsset | null;
  onAttachAudio: (asset: AudioTrackAsset) => void;
  onApplySlides: (slides: VideoSlide[], title?: string) => void;
}

export function VoiceStudio({
  currentAudio,
  onAttachAudio,
  onApplySlides,
}: VoiceStudioProps) {
  const [text, setText] = useState(
    "Beshak har mushkil ke saath aasani hai. Apne dil ko sukoon do, Allah par tawakkul rakho, aur yaad rakho ke raat jitni bhi gehri ho, Fajr zaroor aati hai."
  );
  const [voice, setVoice] = useState("Charon");
  const [language, setLanguage] = useState("hi-IN");
  const [styleId, setStyleId] = useState("serene");
  const [scriptTopic, setScriptTopic] = useState("");
  const [generatingVoice, setGeneratingVoice] = useState(false);
  const [generatingScript, setGeneratingScript] = useState(false);
  const [error, setError] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGenerateScript = async (customTopic?: string) => {
    if (isNativeCapacitorApp()) {
      setError(
        "AI Script writer requires the online web studio. In the Android APK, use all 114 Quran Surahs (22 Qaris) or Upload Audio!"
      );
      return;
    }
    const topic = (customTopic || scriptTopic || "Sabr and hope in difficult times").trim();
    setError("");
    setGeneratingScript(true);
    try {
      const langName =
        VOICE_LANGUAGES.find((l) => l.code === language)?.label || "Hinglish";
      const res = await fetch("/api/script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language: langName, slides: 3 }),
      });
      const data = (await res.json()) as {
        title?: string;
        narration?: string;
        reference?: string;
        slides?: Array<{ arabic: string; text: string; duration: number }>;
        error?: string;
      };
      if (!res.ok || data.error) {
        setError(data.error || "Could not write script.");
        return;
      }
      if (data.narration) setText(data.narration);
      if (Array.isArray(data.slides) && data.slides.length > 0) {
        const mapped: VideoSlide[] = data.slides.map((s, i) => ({
          id: `gen-${Date.now()}-${i}`,
          arabic: s.arabic || "",
          translation: s.text || "",
          reference: data.reference || "",
          duration: Math.max(3.5, Math.min(9, Number(s.duration) || 5)),
        }));
        onApplySlides(mapped, data.title);
      }
    } catch {
      setError("Network error while creating script.");
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleGenerateVoice = async () => {
    if (isNativeCapacitorApp()) {
      setError(
        "AI Voiceover runs on the web studio server. In this APK, use the Quran tab (22 famous Qaris work offline/direct!) or Upload your own MP3/WAV."
      );
      return;
    }
    if (!text.trim()) {
      setError("Enter narration text first.");
      return;
    }
    setError("");
    setGeneratingVoice(true);
    try {
      const selectedStyle =
        VOICE_STYLES.find((s) => s.id === styleId)?.instruction ||
        VOICE_STYLES[0].instruction;
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          voice,
          language,
          style: selectedStyle,
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || data.error || !data.audioBase64) {
        setError(data.error || "Voice generation failed.");
        return;
      }
      const mime = data.mimeType || "audio/wav";
      const dataUrl = `data:${mime};base64,${data.audioBase64}`;
      setGeneratedUrl(dataUrl);

      // Decode directly into Web Audio buffer so playback & video export are instant and reliable
      const duration = await audioEngine.probeDuration(dataUrl);

      onAttachAudio({
        id: `tts-${Date.now()}`,
        label: `${voice} Voiceover (${VOICE_LANGUAGES.find((l) => l.code === language)?.label || language})`,
        source: "ai-tts",
        url: dataUrl,
        duration,
        mimeType: mime,
      });
    } catch {
      setError("Network error during voice generation.");
    } finally {
      setGeneratingVoice(false);
    }
  };

  const handleUploadAudio = (file: File) => {
    setError("");
    const reader = new FileReader();
    reader.onload = async () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      if (!url) return;
      const duration = await audioEngine.probeDuration(url);
      if (!duration) {
        setError("Could not decode that audio format. Try standard MP3, WAV, or M4A.");
      }
      onAttachAudio({
        id: `upload-${Date.now()}`,
        label: file.name,
        source: "upload",
        url,
        duration: duration || undefined,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-[#C8A252] mb-1">Original · No-Copyright Narration</p>
        <p className="text-xs text-[#8B958F]">
          Write a script or paste your reflection, dua, or translation to generate a serene voiceover.
        </p>
      </div>

      {/* Quick Script Generator */}
      <div className="space-y-2 pb-4 border-b border-[#1E2623]">
        <label className="block text-[11px] text-[#9BA49E]">Draft Islamic Script & Slides</label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={scriptTopic}
            onChange={(e) => setScriptTopic(e.target.value)}
            placeholder="Topic (e.g. Sabr, Dua, Parents)"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#68726C] focus:border-[#C8A252] focus:outline-none"
          />
          <button
            type="button"
            disabled={generatingScript}
            onClick={() => void handleGenerateScript()}
            className="px-3 py-1.5 text-xs font-medium bg-[#1C2622] border border-[#2F3D37] text-[#EAE8E1] rounded-lg hover:bg-[#25322D] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {generatingScript ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Write"}
          </button>
        </div>
        <div className="flex flex-wrap gap-1 pt-1">
          {QUICK_SCRIPT_TOPICS.slice(0, 3).map((topic) => (
            <button
              key={topic}
              type="button"
              disabled={generatingScript}
              onClick={() => {
                setScriptTopic(topic);
                void handleGenerateScript(topic);
              }}
              className="text-left text-[11px] text-[#8B958F] hover:text-[#C8A252] underline-offset-2 hover:underline truncate max-w-full"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Narration Text */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] text-[#9BA49E]">Voiceover Text</label>
          <span className="text-[10px] font-mono tabular-nums text-[#707A74]">
            {text.length}/1800
          </span>
        </div>
        <textarea
          rows={4}
          maxLength={1800}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type Arabic, Urdu, Hindi, Hinglish, or English narration..."
          className="w-full px-3 py-2 text-xs leading-relaxed bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1] placeholder:text-[#68726C] focus:border-[#C8A252] focus:outline-none resize-none"
        />
      </div>

      {/* Voice Controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] text-[#9BA49E] mb-1">Voice Persona</label>
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
          >
            {AI_VOICE_PRESETS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.tone.split(",")[0]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-[#9BA49E] mb-1">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-[#0E1311] border border-[#242E2A] rounded-lg text-[#EAE8E1]"
          >
            {VOICE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] text-[#9BA49E] mb-1">Delivery Tone</label>
        <div className="grid grid-cols-2 gap-1.5">
          {VOICE_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStyleId(s.id)}
              className={`px-2.5 py-1.5 text-[11px] rounded-md border text-left transition-colors ${
                styleId === s.id
                  ? "bg-[#1C2521] border-[#C8A252] text-[#F4F1E8]"
                  : "bg-[#0E1311] border-[#202925] text-[#8B958F] hover:text-[#EAE8E1]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-[#E58A7E] bg-[#2B1715] rounded-lg p-2.5">{error}</p>
      )}

      <button
        type="button"
        disabled={generatingVoice}
        onClick={() => void handleGenerateVoice()}
        className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold bg-[#C8A252] text-[#110F0A] rounded-lg hover:bg-[#D9B568] disabled:opacity-50 transition-colors"
      >
        {generatingVoice ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Generating Voice...
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5" />
            Generate Voice & Attach
          </>
        )}
      </button>

      {(generatedUrl || currentAudio) && (
        <div className="p-3 bg-[#0E1311] border border-[#222C28] rounded-lg space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#D7D1C0] truncate">
              {currentAudio?.label || "Generated Voiceover"}
            </span>
            {generatedUrl && (
              <a
                href={generatedUrl}
                download={`noorreel-voice-${voice.toLowerCase()}.wav`}
                className="flex items-center gap-1 text-[11px] text-[#C8A252] hover:underline shrink-0"
              >
                <Download className="w-3 h-3" />
                Save WAV
              </a>
            )}
          </div>
          <audio
            controls
            src={currentAudio?.url || generatedUrl || undefined}
            className="w-full h-8"
          />
        </div>
      )}

      <div className="pt-3 border-t border-[#1E2623]">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUploadAudio(f);
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs text-[#B5BEB8] bg-[#141A18] border border-[#242E2A] rounded-lg hover:border-[#4A5952] transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Custom Audio (MP3 / WAV)
        </button>
        {currentAudio && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#7F8983]">
            <Play className="w-3 h-3 text-[#C8A252]" />
            Attached audio syncs during preview & video export.
          </p>
        )}
      </div>
    </div>
  );
}
