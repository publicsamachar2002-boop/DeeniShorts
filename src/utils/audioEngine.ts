import { AmbientPresetId } from "../types";
import { resolvePlayableAudioUrl } from "./quranClient";

// 100% copyright-free Web Audio AudioBuffer engine.
// Decodes AI TTS WAV, uploaded MP3/WAV, and proxied Quran recitation MP3 into
// sample-accurate AudioBuffers so voice ALWAYS connects reliably to live preview,
// the audio-reactive visualizer, AND exported MediaRecorder video files.

export interface ScheduledAudioSegment {
  url: string;
  startSec: number; // timeline start time in seconds
  durationSec?: number; // optional clip trim
}

export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private activeVoiceSources: AudioBufferSourceNode[] = [];
  private ambientCleanup: (() => void) | null = null;
  private currentAmbient: AmbientPresetId = "none";
  private spectrumData: Uint8Array = new Uint8Array(64);
  private keepAliveOsc: OscillatorNode | null = null;
  private previewGeneration = 0;

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.16;

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.65;

      // Studio vocal chain so Qari recitation sounds loud, crisp & warm on Android speakers
      const voiceHighpass = this.ctx.createBiquadFilter();
      voiceHighpass.type = "highpass";
      voiceHighpass.frequency.value = 65;

      const voicePresence = this.ctx.createBiquadFilter();
      voicePresence.type = "peaking";
      voicePresence.frequency.value = 2600;
      voicePresence.Q.value = 0.9;
      voicePresence.gain.value = 3.5;

      const voiceWarmth = this.ctx.createBiquadFilter();
      voiceWarmth.type = "lowshelf";
      voiceWarmth.frequency.value = 180;
      voiceWarmth.gain.value = 1.8;

      // Clean makeup limiter prevents clipping even at 200% voice boost
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -2.5;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.09;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.spectrumData = new Uint8Array(this.analyser.frequencyBinCount);

      this.streamDest = this.ctx.createMediaStreamDestination();

      this.ambientGain.connect(this.masterGain);
      this.voiceGain.connect(voiceHighpass);
      voiceHighpass.connect(voiceWarmth);
      voiceWarmth.connect(voicePresence);
      voicePresence.connect(this.masterGain);
      this.masterGain.connect(limiter);
      limiter.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      limiter.connect(this.streamDest);
    }
    return this.ctx;
  }

  async resumeContext(): Promise<AudioContext> {
    const ctx = this.ensureContext();
    if (ctx.state === "suspended" || (ctx.state as string) === "interrupted") {
      try {
        await ctx.resume();
      } catch {
        // user gesture may still be required
      }
    }
    return ctx;
  }

  setVolumes(voicePercent: number, ambientPercent: number) {
    if (this.voiceGain && this.ctx) {
      // Scale with clean +1.35x studio presence baseline so mobile speakers sound loud & clear
      const normalized = Math.max(0, Math.min(2.0, voicePercent / 100));
      const target = normalized === 0 ? 0 : normalized * 1.35;
      this.voiceGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
    if (this.ambientGain && this.ctx) {
      const target = Math.max(0, Math.min(1, ambientPercent / 100)) * 0.36;
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  async decodeUrlToBuffer(rawUrl: string): Promise<AudioBuffer> {
    const url = resolvePlayableAudioUrl(rawUrl);
    if (!url) throw new Error("Empty audio URL");
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const ctx = this.ensureContext();
    let arrayBuffer: ArrayBuffer;

    if (url.startsWith("data:")) {
      const commaIdx = url.indexOf(",");
      if (commaIdx === -1) throw new Error("Invalid data audio URL");
      const base64 = url.slice(commaIdx + 1);
      const binaryStr = atob(base64);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      arrayBuffer = bytes.buffer;
    } else {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Could not fetch audio (${response.status})`);
      }
      arrayBuffer = await response.arrayBuffer();
    }

    // Clone buffer because decodeAudioData detaches the underlying ArrayBuffer
    const copy = arrayBuffer.slice(0);
    const decoded = await ctx.decodeAudioData(copy);
    this.bufferCache.set(url, decoded);
    return decoded;
  }

  async probeDuration(url: string): Promise<number> {
    try {
      const buf = await this.decodeUrlToBuffer(url);
      return buf.duration || 0;
    } catch {
      return 0;
    }
  }

  stopVoice() {
    this.previewGeneration += 1;
    for (const src of this.activeVoiceSources) {
      try {
        src.stop();
      } catch {
        // already ended
      }
      try {
        src.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeVoiceSources = [];
  }

  /**
   * Plays a single recitation preview through the boosted studio EQ + limiter chain
   * so Quran Studio previews sound just as loud and clear on Android speakers as exports.
   */
  async playPreview(
    rawUrl: string,
    voiceVolumePercent = 140,
    onEnded?: () => void
  ): Promise<void> {
    const ctx = await this.resumeContext();
    this.stopVoice();
    const myGen = this.previewGeneration;
    this.setVolumes(voiceVolumePercent, 0);

    const buffer = await this.decodeUrlToBuffer(rawUrl);
    if (this.previewGeneration !== myGen || !this.voiceGain) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.voiceGain);
    source.onended = () => {
      this.activeVoiceSources = this.activeVoiceSources.filter((s) => s !== source);
      if (this.previewGeneration === myGen) {
        onEnded?.();
      }
    };
    this.activeVoiceSources.push(source);
    source.start(0);
  }

  /**
   * Decode and schedule one or multiple audio segments cleanly against AudioContext.currentTime.
   * Returns total audio errors (if any) so UI can notify the user honestly.
   */
  async playSequence(options: {
    segments: ScheduledAudioSegment[];
    offsetSec: number;
    voiceVolume: number;
    ambientPreset: AmbientPresetId;
    ambientVolume: number;
  }): Promise<{ startedCount: number; errors: string[] }> {
    const ctx = await this.resumeContext();
    this.stopVoice();
    this.setVolumes(options.voiceVolume, options.ambientVolume);

    if (options.ambientPreset !== "none") {
      this.startAmbient(options.ambientPreset, options.ambientVolume);
    } else {
      this.stopAmbient();
    }

    // Decode all needed segments up front in parallel
    const errors: string[] = [];
    const decodedEntries = await Promise.all(
      options.segments.map(async (seg) => {
        try {
          const buffer = await this.decodeUrlToBuffer(seg.url);
          return { seg, buffer };
        } catch (err) {
          errors.push(err instanceof Error ? err.message : "Failed to decode audio segment");
          return null;
        }
      })
    );

    const now = ctx.currentTime + 0.04;
    let startedCount = 0;

    for (const entry of decodedEntries) {
      if (!entry || !this.voiceGain) continue;
      const { seg, buffer } = entry;
      const segEnd = seg.startSec + (seg.durationSec ?? buffer.duration);

      // Skip segments that finished completely before the current playhead offset
      if (segEnd <= options.offsetSec) continue;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.voiceGain);

      const whenOffset = seg.startSec - options.offsetSec;
      const playAt = whenOffset >= 0 ? now + whenOffset : now;
      const bufOffset = whenOffset >= 0 ? 0 : Math.min(buffer.duration, Math.abs(whenOffset));
      const remaining = Math.max(0.01, buffer.duration - bufOffset);

      if (remaining <= 0.02) continue;

      try {
        source.start(playAt, bufOffset, remaining);
        this.activeVoiceSources.push(source);
        startedCount += 1;
        source.onended = () => {
          this.activeVoiceSources = this.activeVoiceSources.filter((s) => s !== source);
        };
      } catch {
        errors.push("Unable to schedule audio playback.");
      }
    }

    return { startedCount, errors };
  }

  /**
   * Ensures MediaStreamDestination emits continuous audio frames even during brief pauses
   * (prevents MediaRecorder from dropping or desyncing the audio track in MP4/WebM files).
   */
  enableExportKeepAlive() {
    const ctx = this.ensureContext();
    if (!this.streamDest || this.keepAliveOsc) return;
    const osc = ctx.createOscillator();
    const tinyGain = ctx.createGain();
    osc.frequency.value = 440;
    tinyGain.gain.value = 0.00001; // inaudible keep-alive signal
    osc.connect(tinyGain);
    tinyGain.connect(this.streamDest);
    osc.start();
    this.keepAliveOsc = osc;
  }

  disableExportKeepAlive() {
    if (this.keepAliveOsc) {
      try {
        this.keepAliveOsc.stop();
        this.keepAliveOsc.disconnect();
      } catch {
        // ignore
      }
      this.keepAliveOsc = null;
    }
  }

  startAmbient(preset: AmbientPresetId, ambientPercent: number) {
    if (preset === this.currentAmbient && this.ambientCleanup) {
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(
          Math.max(0, Math.min(1, ambientPercent / 100)) * 0.36,
          this.ctx.currentTime,
          0.08
        );
      }
      return;
    }
    this.stopAmbient();
    if (preset === "none") {
      this.currentAmbient = "none";
      return;
    }

    const ctx = this.ensureContext();
    if (!this.ambientGain) return;
    this.ambientGain.gain.setTargetAtTime(
      Math.max(0, Math.min(1, ambientPercent / 100)) * 0.36,
      ctx.currentTime,
      0.1
    );
    this.currentAmbient = preset;

    const nodesToStop: Array<{ stop?: () => void; disconnect: () => void }> = [];

    const createNoiseBuffer = () => {
      const length = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
      return buffer;
    };

    const addPad = (freqs: number[], gainLevel: number, cutoff: number) => {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cutoff;
      filter.Q.value = 0.7;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.0001;
      subGain.gain.linearRampToValueAtTime(gainLevel, ctx.currentTime + 0.7);

      filter.connect(subGain);
      subGain.connect(this.ambientGain!);
      nodesToStop.push(filter, subGain);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.08 + idx * 0.03;
        lfoGain.gain.value = 0.8;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        const oscGain = ctx.createGain();
        oscGain.gain.value = idx === 0 ? 0.4 : 0.2;
        osc.connect(oscGain);
        oscGain.connect(filter);

        osc.start();
        lfo.start();
        nodesToStop.push(osc, lfo, lfoGain, oscGain);
      });
    };

    const addFilteredNoise = (
      type: BiquadFilterType,
      freq: number,
      q: number,
      gainVal: number,
      lfoFreq?: number
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer();
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;

      const gain = ctx.createGain();
      gain.gain.value = 0.001;
      gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + 0.5);

      if (lfoFreq) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = lfoFreq;
        lfoGain.gain.value = freq * 0.35;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        nodesToStop.push(lfo, lfoGain);
      }

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain!);
      src.start();
      nodesToStop.push(src, filter, gain);
    };

    if (preset === "mosque_pad") {
      addPad([146.83, 220.0, 293.66], 0.22, 420);
      addFilteredNoise("lowpass", 360, 0.5, 0.14);
    } else if (preset === "desert_breeze") {
      addFilteredNoise("bandpass", 420, 1.8, 0.72, 0.11);
      addPad([110, 164.81], 0.08, 280);
    } else if (preset === "soft_rain") {
      addFilteredNoise("highpass", 650, 0.4, 0.34);
      addFilteredNoise("lowpass", 2200, 0.5, 0.42);
    } else if (preset === "night_calm") {
      addPad([130.81, 196.0, 246.94], 0.14, 300);
      addFilteredNoise("bandpass", 320, 1.2, 0.2, 0.07);
    } else if (preset === "warm_hum") {
      addPad([98.0, 146.83, 196.0], 0.24, 360);
    } else if (preset === "dawn_mist") {
      addPad([174.61, 261.63, 329.63], 0.16, 540);
      addFilteredNoise("bandpass", 900, 0.8, 0.2, 0.09);
    }

    this.ambientCleanup = () => {
      nodesToStop.forEach((n) => {
        try {
          if (typeof n.stop === "function") n.stop();
        } catch {
          // ignore
        }
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      });
    };
  }

  stopAmbient() {
    if (this.ambientCleanup) {
      this.ambientCleanup();
      this.ambientCleanup = null;
    }
    this.currentAmbient = "none";
  }

  stopAll() {
    this.stopVoice();
    this.stopAmbient();
    this.disableExportKeepAlive();
  }

  getAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest?.stream || null;
  }

  getFrequencyLevels(count = 24): number[] {
    if (!this.analyser) return Array(count).fill(0.08);
    this.analyser.getByteFrequencyData(this.spectrumData as Uint8Array<ArrayBuffer>);
    const step = Math.max(1, Math.floor((this.spectrumData.length * 0.65) / count));
    const levels: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.min(this.spectrumData.length - 1, i * step);
      levels.push(this.spectrumData[idx] / 255);
    }
    return levels;
  }
}

export const audioEngine = new StudioAudioEngine();
