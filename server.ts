import "dotenv/config";
import express from "express";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

// Shared Gemini client for text/script generation
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

const ALLOWED_AUDIO_HOSTS = new Set([
  "cdn.islamic.network",
  "everyayah.com",
  "www.everyayah.com",
  "verses.quran.com",
  "audio.qurancdn.com",
  "download.quranicaudio.com",
]);

const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);

interface CachedSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

let cachedSurahs: CachedSurah[] | null = null;
const surahDetailCache = new Map<string, { expiresAt: number; data: unknown }>();

function getErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; error?: { message?: string; code?: number } };
  const rawMessage =
    anyErr?.error?.message || anyErr?.message || "Unexpected server error occurred.";
  const statusCandidate = Number(anyErr?.status || anyErr?.error?.code || 500);
  const status = statusCandidate >= 400 && statusCandidate < 600 ? statusCandidate : 500;

  if (rawMessage.includes("API_KEY_INVALID") || status === 403 || status === 401) {
    return {
      status,
      message: "Please verify your GEMINI_API_KEY in the Settings > Secrets panel.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || status === 429) {
    return {
      status: 429,
      message: "Rate limit or quota reached. Please pause briefly and try again.",
    };
  }
  return { status, message: rawMessage };
}

function isSafeAudioUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (!ALLOWED_AUDIO_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Health endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Fetch all 114 Surahs (cached in memory)
  app.get("/api/quran/surahs", async (_req, res) => {
    try {
      if (cachedSurahs) {
        res.json({ surahs: cachedSurahs });
        return;
      }
      const response = await fetch("https://api.alquran.cloud/v1/surah", {
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        res.status(502).json({ error: "Unable to load Surah list from Quran source." });
        return;
      }
      const json = (await response.json()) as { data?: CachedSurah[] };
      if (!Array.isArray(json.data) || json.data.length === 0) {
        res.status(502).json({ error: "Invalid response from Quran source." });
        return;
      }
      cachedSurahs = json.data;
      res.json({ surahs: cachedSurahs });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Fetch Ayahs (Arabic Uthmani + reciter audio + translation)
  app.get("/api/quran/ayahs", async (req, res) => {
    try {
      const surah = Number(req.query.surah || 1);
      if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
        res.status(400).json({ error: "Surah number must be between 1 and 114." });
        return;
      }

      const rawReciter = String(req.query.reciter || "ar.alafasy").trim();
      const rawTranslation = String(req.query.translation || "en.sahih").trim();
      const safeReciter = /^(?:ea:[a-z0-9._-]+|[a-z0-9._-]+)$/i.test(rawReciter)
        ? rawReciter
        : "ar.alafasy";
      const safeTranslation = /^[a-z0-9._-]+$/i.test(rawTranslation)
        ? rawTranslation
        : "en.sahih";

      const isEveryAyah = safeReciter.startsWith("ea:");
      const everyAyahFolder = isEveryAyah ? safeReciter.slice(3) : "";

      const cacheKey = `${surah}:${safeReciter}:${safeTranslation}`;
      const cached = surahDetailCache.get(cacheKey);
      let editionsData: Array<{
        edition: { identifier: string; language: string; englishName: string };
        name: string;
        englishName: string;
        englishNameTranslation: string;
        numberOfAyahs: number;
        ayahs: Array<{
          number: number;
          numberInSurah: number;
          text: string;
          audio?: string;
        }>;
      }>;

      if (cached && cached.expiresAt > Date.now()) {
        editionsData = cached.data as typeof editionsData;
      } else {
        const apiUrl = isEveryAyah
          ? `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,${encodeURIComponent(
              safeTranslation
            )}`
          : `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,${encodeURIComponent(
              safeReciter
            )},${encodeURIComponent(safeTranslation)}`;
        const response = await fetch(apiUrl, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) {
          res.status(502).json({
            error: "Could not retrieve ayahs for this reciter/translation combination.",
          });
          return;
        }
        const payload = (await response.json()) as { data?: typeof editionsData };
        const minLen = isEveryAyah ? 2 : 3;
        if (!Array.isArray(payload.data) || payload.data.length < minLen) {
          res.status(502).json({ error: "Incomplete ayah data received." });
          return;
        }
        editionsData = payload.data;
        surahDetailCache.set(cacheKey, {
          expiresAt: Date.now() + 1000 * 60 * 60,
          data: editionsData,
        });
      }

      const arabicEd = editionsData[0];
      const audioEd = isEveryAyah ? null : editionsData[1];
      const transEd = isEveryAyah ? editionsData[1] : editionsData[2];
      const from = Math.max(1, Number(req.query.from || 1));
      const total = arabicEd.numberOfAyahs || arabicEd.ayahs.length;
      const to = Math.min(total, Math.max(from, Number(req.query.to || Math.min(total, from + 6))));

      const pad3 = (n: number) => String(n).padStart(3, "0");
      const ayahs = [];
      for (let i = from - 1; i < to; i++) {
        const ar = arabicEd.ayahs[i];
        const au = audioEd?.ayahs[i];
        const tr = transEd.ayahs[i];
        if (!ar) continue;
        const audioUrl = isEveryAyah
          ? `https://everyayah.com/data/${everyAyahFolder}/${pad3(surah)}${pad3(ar.numberInSurah)}.mp3`
          : au?.audio || "";
        ayahs.push({
          number: ar.number,
          numberInSurah: ar.numberInSurah,
          arabic: ar.text,
          translation: tr?.text || "",
          audioUrl,
        });
      }

      res.json({
        surah: {
          number: surah,
          name: arabicEd.name,
          englishName: arabicEd.englishName,
          englishNameTranslation: arabicEd.englishNameTranslation,
          numberOfAyahs: total,
        },
        reciter: safeReciter,
        translation: safeTranslation,
        ayahs,
      });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Safe allowlisted audio proxy for CORS-free Web Audio & MediaRecorder video export
  app.get("/api/quran/audio", async (req, res) => {
    const rawUrl = String(req.query.url || "");
    const safeUrl = isSafeAudioUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: "Invalid or disallowed audio source URL." });
      return;
    }

    try {
      const upstream = await fetch(safeUrl.toString(), {
        signal: AbortSignal.timeout(20000),
      });
      if (!upstream.ok) {
        res.status(502).json({ error: "Audio stream unavailable from Quran CDN." });
        return;
      }

      const contentType = upstream.headers.get("content-type") || "audio/mpeg";
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("Access-Control-Allow-Origin", "*");

      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.send(buffer);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Royalty-free AI Voice Generator (Gemini 3.8 Flash Lite TTS)
  app.post("/api/tts", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "Voice generation requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const text = String(req.body?.text || "").trim();
      const rawVoice = String(req.body?.voice || "Charon").trim();
      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : "Charon";
      const language = String(req.body?.language || "en-US").trim().slice(0, 16);
      const style = String(
        req.body?.style || "Calm, warm, reverent, clear spiritual narration with unhurried pacing"
      )
        .trim()
        .slice(0, 220);

      if (!text) {
        res.status(400).json({ error: "Please enter text to synthesize." });
        return;
      }
      if (text.length > 1800) {
        res.status(400).json({ error: "Please keep each narration under 1,800 characters." });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: "No audio returned from the voice generator. Please adjust text and retry.",
        });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
        voice,
        language,
      });
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. Short Islamic video script & caption writer (Gemini Helium)
  app.post("/api/script", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "Script generation requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const topic = String(req.body?.topic || "Patience and gratitude (Sabr & Shukr)").trim();
      const language = String(req.body?.language || "Hinglish").trim();
      const slidesCount = Math.min(6, Math.max(2, Number(req.body?.slides || 4)));

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You write deeply respectful, authentic, serene short-form Islamic video scripts (for Reels/Shorts). Avoid sectarian polemics. Ensure any Arabic phrase is short, accurate, and properly vowelled. Keep each slide concise so it fits beautifully inside a vertical 9:16 video frame. Never fabricate Quran verse numbers — only cite well-known verified references or mark them clearly as general reflections/duas.",
        input: `Write a heartfelt ${slidesCount}-slide Islamic short video script about "${topic}" in ${language}. Return JSON strictly matching the requested schema.`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              narration: {
                type: "string",
                description:
                  "Complete smooth voiceover script ready for text-to-speech, matching the slides.",
              },
              reference: {
                type: "string",
                description: "Short footer reference like 'Surah Ash-Sharh 94:5' or 'Daily Dua'",
              },
              slides: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    arabic: {
                      type: "string",
                      description: "Short relevant Arabic verse, dhikr, or dua phrase (optional).",
                    },
                    text: {
                      type: "string",
                      description: "Short main caption text for this slide (max 18 words).",
                    },
                    duration: {
                      type: "number",
                      description: "Suggested slide duration in seconds (3 to 8).",
                    },
                  },
                  required: ["arabic", "text", "duration"],
                },
              },
            },
            required: ["title", "narration", "reference", "slides"],
          },
        },
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: "No script returned. Please try again." });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const { status, message } = getErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 5b. AI Audio-to-Quran Ayah Auto-Sync (multimodal audio timestamps via Gemini Helium)
  app.post(
    "/api/quran/align-audio",
    express.json({ limit: "25mb" }),
    async (req, res) => {
      try {
        if (!process.env.GEMINI_API_KEY) {
          res.status(500).json({
            error: "AI Auto-Sync requires GEMINI_API_KEY in Settings > Secrets.",
          });
          return;
        }

        const audioBase64 = String(req.body?.audioBase64 || "").trim();
        const mimeType = String(req.body?.mimeType || "audio/mp3").trim().toLowerCase();
        const totalDuration = Math.max(1, Number(req.body?.totalDuration || 60));
        const ayahs = Array.isArray(req.body?.ayahs)
          ? (req.body.ayahs as Array<{ numberInSurah?: number; arabic?: string; translation?: string }>)
          : [];

        if (!audioBase64 || ayahs.length === 0) {
          res.status(400).json({ error: "Please provide audio data and at least one Ayah." });
          return;
        }

        const cleanBase64 = audioBase64.includes(",")
          ? audioBase64.slice(audioBase64.indexOf(",") + 1)
          : audioBase64;
        const allowedMime = /^audio\/[a-z0-9.+-]+$/i.test(mimeType) ? mimeType : "audio/mpeg";
        const ayahListText = ayahs
          .slice(0, 60)
          .map((a, idx) => `${idx + 1}. [Ayah ${a.numberInSurah ?? idx + 1}] ${String(a.arabic || "").slice(0, 260)}`)
          .join("\n");

        const interaction = await ai.interactions.create({
          model: "gemini-helium",
          system_instruction:
            "You are an expert Quranic recitation audio aligner. Listen carefully to the uploaded Arabic Quran recitation audio (which may include Ta'awwudh/Bismillah at the start or brief pauses between ayahs) and estimate the exact startSec and endSec timestamps for each listed Ayah in sequential order. Timestamps must be strictly non-overlapping, increasing, inside 0..totalDuration, and cover the full audio cleanly. Return strictly valid JSON matching the schema.",
          input: [
            {
              type: "audio",
              mime_type: allowedMime,
              data: cleanBase64,
            },
            {
              type: "text",
              text: `Total audio duration: ${totalDuration.toFixed(2)} seconds.\nFind the start and end time (in seconds) where each of these ${ayahs.length} Ayahs is recited:\n${ayahListText}`,
            },
          ],
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                segments: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      index: { type: "integer" },
                      startSec: { type: "number" },
                      endSec: { type: "number" },
                    },
                    required: ["index", "startSec", "endSec"],
                  },
                },
                note: { type: "string" },
              },
              required: ["segments"],
            },
          },
          generation_config: { thinking_level: "low" },
          store: false,
        });

        const rawJson = interaction.output_text?.trim();
        if (!rawJson) {
          res.status(502).json({ error: "AI could not extract timestamps from this audio." });
          return;
        }
        const parsed = JSON.parse(rawJson) as {
          segments?: Array<{ index: number; startSec: number; endSec: number }>;
          note?: string;
        };

        const rawSegs = Array.isArray(parsed.segments) ? parsed.segments : [];
        const durations: number[] = [];
        let prevEnd = 0;
        for (let i = 0; i < ayahs.length; i++) {
          const seg = rawSegs.find((s) => s.index === i + 1) || rawSegs[i];
          const s = seg ? Math.max(prevEnd, Math.min(totalDuration - 0.5, Number(seg.startSec) || prevEnd)) : prevEnd;
          const e = seg
            ? Math.max(s + 1, Math.min(totalDuration, Number(seg.endSec) || s + totalDuration / ayahs.length))
            : Math.min(totalDuration, prevEnd + totalDuration / ayahs.length);
          const nextStart =
            i < ayahs.length - 1
              ? Number((rawSegs.find((x) => x.index === i + 2) || rawSegs[i + 1])?.startSec || e)
              : totalDuration;
          const span = Math.max(1.2, (i === ayahs.length - 1 ? totalDuration : Math.max(e, nextStart)) - prevEnd);
          durations.push(Number(span.toFixed(1)));
          prevEnd = prevEnd + span;
        }

        res.json({
          durations,
          segments: rawSegs,
          note: parsed.note || "Synced with AI audio analysis.",
        });
      } catch (err) {
        const { status, message } = getErrorStatusAndMessage(err);
        res.status(status).json({ error: message });
      }
    }
  );

  // 6. Finalize exported video into universal H.264/AAC MP4 with exact duration & +faststart
  // Fixes 0:00 / broken seeking / erratic timing in Android Gallery, iOS Photos, WhatsApp, and Reels.
  app.post("/api/video/finalize", async (req, res) => {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (
      contentType &&
      !contentType.startsWith("video/") &&
      !contentType.startsWith("application/octet-stream")
    ) {
      res.status(400).json({ error: "Expected raw video upload." });
      return;
    }

    const rawDuration = Number(req.query.duration || 0);
    const expectedDuration =
      Number.isFinite(rawDuration) && rawDuration >= 1 && rawDuration <= 7200
        ? rawDuration
        : 0;
    const inputExt = contentType.includes("mp4") ? "mp4" : "webm";
    const id = crypto.randomUUID();
    const tmpDir = os.tmpdir();
    const inputPath = path.join(tmpDir, `noorreel-in-${id}.${inputExt}`);
    const outputPath = path.join(tmpDir, `noorreel-out-${id}.mp4`);
    const maxBytes = 250 * 1024 * 1024; // 250 MB safety cap

    const cleanup = () => {
      try {
        if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
      } catch {
        // ignore cleanup error
      }
      try {
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
      } catch {
        // ignore cleanup error
      }
    };

    try {
      // Stream incoming raw video directly to temp file with size cap
      await new Promise<void>((resolve, reject) => {
        let received = 0;
        const out = fs.createWriteStream(inputPath);
        const fail = (err: Error) => {
          out.destroy();
          reject(err);
        };
        req.on("data", (chunk: Buffer) => {
          received += chunk.length;
          if (received > maxBytes) {
            req.destroy();
            fail(new Error("Uploaded video exceeds 250 MB limit."));
          }
        });
        req.on("error", fail);
        out.on("error", fail);
        out.on("finish", () => {
          if (received === 0) {
            reject(new Error("Empty video upload received."));
          } else {
            resolve();
          }
        });
        req.pipe(out);
      });

      const runProc = (cmd: string, args: string[], timeoutMs: number): Promise<string> =>
        new Promise((resolve, reject) => {
          const proc = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
          let stdout = "";
          let stderr = "";
          const timer = setTimeout(() => {
            proc.kill("SIGKILL");
            reject(new Error(`${cmd} timed out.`));
          }, timeoutMs);
          proc.stdout.on("data", (d: Buffer) => {
            stdout += d.toString();
          });
          proc.stderr.on("data", (d: Buffer) => {
            stderr += d.toString();
          });
          proc.on("error", (err) => {
            clearTimeout(timer);
            reject(err);
          });
          proc.on("close", (code) => {
            clearTimeout(timer);
            if (code === 0) resolve(stdout);
            else reject(new Error(stderr.slice(-400) || `${cmd} exited with code ${code}`));
          });
        });

      const args: string[] = [
        "-y",
        "-fflags",
        "+genpts",
        "-i",
        inputPath,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-c:v",
        "libx264",
        "-preset",
        "superfast",
        "-crf",
        "22",
        "-profile:v",
        "main",
        "-level",
        "4.0",
        "-pix_fmt",
        "yuv420p",
        "-r",
        "30",
        "-vsync",
        "cfr",
        "-g",
        "60",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-af",
        "aresample=async=1:first_pts=0",
      ];

      if (expectedDuration > 0) {
        args.push("-t", expectedDuration.toFixed(2));
      }

      args.push("-movflags", "+faststart", "-f", "mp4", outputPath);

      await runProc("ffmpeg", args, 180_000);

      let verifiedDuration = expectedDuration;
      try {
        const probeOut = await runProc(
          "ffprobe",
          [
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            outputPath,
          ],
          15_000
        );
        const parsedDur = Number(probeOut.trim());
        if (Number.isFinite(parsedDur) && parsedDur > 0) {
          verifiedDuration = parsedDur;
        }
      } catch {
        // fallback to expectedDuration if ffprobe missing
      }

      const stat = fs.statSync(outputPath);
      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Length", String(stat.size));
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("X-Video-Duration", verifiedDuration.toFixed(2));
      res.setHeader("Cache-Control", "no-store");

      const stream = fs.createReadStream(outputPath);
      stream.on("close", cleanup);
      stream.on("error", () => {
        cleanup();
        if (!res.headersSent) res.status(500).end();
      });
      stream.pipe(res);
    } catch (err) {
      cleanup();
      const message = err instanceof Error ? err.message : "Failed to finalize MP4 video.";
      if (!res.headersSent) {
        res.status(500).json({ error: message });
      }
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NoorReel server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start NoorReel server:", err);
  process.exit(1);
});
