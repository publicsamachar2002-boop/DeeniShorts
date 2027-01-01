import { AmbientPresetId, EchoPresetId } from "../types";
import { ECHO_PRESETS, getVoiceChangerById } from "../data/voiceChangers";
import { resolvePlayableAudioUrl } from "./quranClient";

// 100% copyright-free Web Audio AudioBuffer engine.
// Features:
// - Up to 500% ultra-loud multi-stage studio boost with soft-clipping WaveShaper & limiter
// - Real procedural convolution reverb simulating Masjid al-Haram (Makkah), Madinah & grand domes
// - Stereo slapback echo delay with adjustable feedback
// - 220+ real-time DSP voice changers (pitch/rate, 3-band EQ, formant filter, harmonic drive)
// - Sample-accurate sync to live preview, visualizer, AND exported MediaRecorder videos.

export interface ScheduledAudioSegment {
  url: string;
  startSec: number;
  durationSec?: number;
}

export interface AudioFxSettings {
  echoPreset?: EchoPresetId;
  echoAmount?: number; // 0..100
  echoDelay?: number; // 0..100
  voiceChangerId?: string;
}

function makeSoftClipCurve(amount = 0.08): Float32Array<ArrayBuffer> {
  const n = 2048;
  const buffer = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buffer);
  const k = 1 + amount * 14;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * k) / Math.tanh(k);
  }
  return curve;
}

function buildHallImpulseResponse(
  ctx: AudioContext,
  decaySec: number,
  preDelaySec: number,
  damping: number,
  stereoWidth: number
): AudioBuffer {
  const sr = ctx.sampleRate;
  const preSamples = Math.max(0, Math.floor(preDelaySec * sr));
  const length = Math.max(sr * 0.25, preSamples + Math.floor(decaySec * sr));
  const impulse = ctx.createBuffer(2, Math.floor(length), sr);
  const L = impulse.getChannelData(0);
  const R = impulse.getChannelData(1);

  // Early discrete reflections mimicking huge Masjid marble columns & dome arches
  const reflections = [
    { ms: 18, gain: 0.42, pan: -0.6 },
    { ms: 34, gain: 0.36, pan: 0.65 },
    { ms: 58, gain: 0.3, pan: -0.4 },
    { ms: 92, gain: 0.24, pan: 0.5 },
    { ms: 138, gain: 0.2, pan: -0.75 },
    { ms: 196, gain: 0.16, pan: 0.7 },
    { ms: 265, gain: 0.13, pan: 0.0 },
  ];

  for (const r of reflections) {
    const idx = preSamples + Math.floor((r.ms / 1000) * sr);
    if (idx < L.length) {
      const lGain = r.gain * (1 - Math.max(0, r.pan * stereoWidth * 0.5));
      const rGain = r.gain * (1 + Math.min(0, r.pan * stereoWidth * 0.5));
      L[idx] += lGain;
      R[idx] += rGain;
    }
  }

  // Smooth exponential diffused tail with high-frequency damping
  const lpCoeff = Math.max(0.08, Math.min(0.95, 1 - damping * 0.72));
  let prevL = 0;
  let prevR = 0;
  const tailLen = L.length - preSamples;
  for (let i = preSamples; i < L.length; i++) {
    const t = (i - preSamples) / Math.max(1, tailLen);
    const fadeIn = Math.min(1, (i - preSamples) / Math.max(1, sr * 0.02));
    const env = fadeIn * Math.pow(1 - t, 2.35);
    const nL = (Math.random() * 2 - 1) * env;
    const nR = (Math.random() * 2 - 1) * env;
    prevL = prevL + lpCoeff * (nL - prevL);
    prevR = prevR + lpCoeff * (nR - prevR);
    const mid = (prevL + prevR) * 0.5;
    L[i] += mid * (1 - stereoWidth) + prevL * stereoWidth;
    R[i] += mid * (1 - stereoWidth) + prevR * stereoWidth;
  }

  return impulse;
}

export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private boostStageGain: GainNode | null = null;
  private lowShelf: BiquadFilterNode | null = null;
  private midPeak: BiquadFilterNode | null = null;
  private highShelf: BiquadFilterNode | null = null;
  private formantFilter: BiquadFilterNode | null = null;
  private driveNode: WaveShaperNode | null = null;
  private dryGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private reverbWetGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWetGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private irCache = new Map<EchoPresetId, AudioBuffer>();
  private activeVoiceSources: AudioBufferSourceNode[] = [];
  private ambientCleanup: (() => void) | null = null;
  private currentAmbient: AmbientPresetId = "none";
  private currentEchoPreset: EchoPresetId = "makkah_haram";
  private currentPlaybackRate = 1.0;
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
      this.ambientGain.gain.value = 0.14;

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 2.1;

      this.boostStageGain = this.ctx.createGain();
      this.boostStageGain.gain.value = 1.25;

      // Rumble cleanup highpass
      const voiceHighpass = this.ctx.createBiquadFilter();
      voiceHighpass.type = "highpass";
      voiceHighpass.frequency.value = 62;

      // Voice changer 3-band EQ + resonant formant filter + harmonic drive
      this.lowShelf = this.ctx.createBiquadFilter();
      this.lowShelf.type = "lowshelf";
      this.lowShelf.frequency.value = 185;
      this.lowShelf.gain.value = 2.2;

      this.midPeak = this.ctx.createBiquadFilter();
      this.midPeak.type = "peaking";
      this.midPeak.frequency.value = 1150;
      this.midPeak.Q.value = 0.85;
      this.midPeak.gain.value = 1.2;

      this.highShelf = this.ctx.createBiquadFilter();
      this.highShelf.type = "highshelf";
      this.highShelf.frequency.value = 4200;
      this.highShelf.gain.value = 3.2;

      this.formantFilter = this.ctx.createBiquadFilter();
      this.formantFilter.type = "peaking";
      this.formantFilter.frequency.value = 2600;
      this.formantFilter.Q.value = 0.9;
      this.formantFilter.gain.value = 2.8;

      this.driveNode = this.ctx.createWaveShaper();
      this.driveNode.curve = makeSoftClipCurve(0.06);
      this.driveNode.oversample = "2x";

      // Parallel Dry + Makkah Convolution Reverb + Feedback Echo Delay bus
      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 1.0;

      this.convolver = this.ctx.createConvolver();
      this.reverbWetGain = this.ctx.createGain();
      this.reverbWetGain.gain.value = 0.36;

      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.value = 0.29;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 3200;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      this.delayWetGain = this.ctx.createGain();
      this.delayWetGain.gain.value = 0.18;

      // Soft broadcast clipper + brickwall limiter so even 500% boost is super loud & clean
      const softClip = this.ctx.createWaveShaper();
      softClip.curve = makeSoftClipCurve(0.24);
      softClip.oversample = "2x";

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -1.5;
      limiter.knee.value = 4;
      limiter.ratio.value = 16;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.08;

      const outputTrim = this.ctx.createGain();
      outputTrim.gain.value = 1.15;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.spectrumData = new Uint8Array(this.analyser.frequencyBinCount);

      this.streamDest = this.ctx.createMediaStreamDestination();

      // Wire voice DSP chain
      this.voiceGain.connect(this.boostStageGain);
      this.boostStageGain.connect(voiceHighpass);
      voiceHighpass.connect(this.lowShelf);
      this.lowShelf.connect(this.midPeak);
      this.midPeak.connect(this.highShelf);
      this.highShelf.connect(this.formantFilter);
      this.formantFilter.connect(this.driveNode);

      // Dry path
      this.driveNode.connect(this.dryGain);
      this.dryGain.connect(this.masterGain);

      // Reverb (Makkah / Dome) path
      this.driveNode.connect(this.convolver);
      this.convolver.connect(this.reverbWetGain);
      this.reverbWetGain.connect(this.masterGain);

      // Slapback Echo Delay path
      this.driveNode.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.delayWetGain);
      this.delayWetGain.connect(this.masterGain);

      // Ambient -> Master -> SoftClip -> Limiter -> Output & Recorder Stream
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(softClip);
      softClip.connect(limiter);
      limiter.connect(outputTrim);
      outputTrim.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      outputTrim.connect(this.streamDest);

      // Prime default Masjid al-Haram impulse response
      this.applyEchoImpulse("makkah_haram");
    }
    return this.ctx;
  }

  private applyEchoImpulse(presetId: EchoPresetId) {
    if (!this.ctx || !this.convolver) return;
    if (presetId === "none") {
      this.currentEchoPreset = "none";
      return;
    }
    let ir = this.irCache.get(presetId);
    if (!ir) {
      const meta = ECHO_PRESETS.find((e) => e.id === presetId) || ECHO_PRESETS[0];
      ir = buildHallImpulseResponse(
        this.ctx,
        meta.decaySec,
        meta.preDelaySec,
        meta.damping,
        meta.stereoWidth
      );
      this.irCache.set(presetId, ir);
    }
    this.convolver.buffer = ir;
    this.currentEchoPreset = presetId;
  }

  applyFx(fx?: AudioFxSettings) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const vc = getVoiceChangerById(fx?.voiceChangerId);

    this.currentPlaybackRate = vc.playbackRate;
    for (const src of this.activeVoiceSources) {
      try {
        src.playbackRate.setTargetAtTime(vc.playbackRate, now, 0.04);
      } catch {
        // ignore
      }
    }

    this.lowShelf?.gain.setTargetAtTime(vc.lowGain, now, 0.04);
    this.midPeak?.gain.setTargetAtTime(vc.midGain, now, 0.04);
    this.highShelf?.gain.setTargetAtTime(vc.highGain, now, 0.04);
    this.formantFilter?.frequency.setTargetAtTime(vc.formantFreq, now, 0.04);
    this.formantFilter?.Q.setTargetAtTime(vc.formantQ, now, 0.04);
    this.formantFilter?.gain.setTargetAtTime(vc.formantGain, now, 0.04);
    if (this.driveNode) {
      this.driveNode.curve = makeSoftClipCurve(vc.drive);
    }

    const echoPreset: EchoPresetId = fx?.echoPreset ?? vc.echoPreset ?? "makkah_haram";
    const echoAmt = Math.max(0, Math.min(100, fx?.echoAmount ?? vc.recommendedEcho ?? 38)) / 100;
    const echoDelayAmt = Math.max(0, Math.min(100, fx?.echoDelay ?? vc.recommendedDelay ?? 30)) / 100;

    if (echoPreset !== this.currentEchoPreset) {
      this.applyEchoImpulse(echoPreset);
    }

    const meta = ECHO_PRESETS.find((e) => e.id === echoPreset) || ECHO_PRESETS[0];
    if (echoPreset === "none" || echoAmt <= 0.005) {
      this.reverbWetGain?.gain.setTargetAtTime(0, now, 0.05);
      this.delayWetGain?.gain.setTargetAtTime(0, now, 0.05);
      this.delayFeedback?.gain.setTargetAtTime(0, now, 0.05);
      this.dryGain?.gain.setTargetAtTime(1.0, now, 0.05);
    } else {
      // Balanced dry + rich Haram convolution + subtle slapback echo tail
      this.dryGain?.gain.setTargetAtTime(Math.max(0.68, 1 - echoAmt * 0.25), now, 0.05);
      this.reverbWetGain?.gain.setTargetAtTime(echoAmt * 0.92, now, 0.05);
      this.delayNode?.delayTime.setTargetAtTime(
        Math.max(0.08, Math.min(0.65, meta.defaultDelaySec * (0.75 + echoDelayAmt * 0.7))),
        now,
        0.05
      );
      this.delayFeedback?.gain.setTargetAtTime(Math.min(0.62, echoDelayAmt * 0.56), now, 0.05);
      this.delayWetGain?.gain.setTargetAtTime(echoAmt * echoDelayAmt * 0.45, now, 0.05);
    }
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
    if (this.voiceGain && this.boostStageGain && this.ctx) {
      // 0..500% ultra-loud range: smooth dual-stage boost with limiter protection
      const clamped = Math.max(0, Math.min(500, voicePercent));
      const linear = clamped / 100;
      const vGain = linear === 0 ? 0 : Math.min(3.5, linear * 1.15);
      const extraStage = linear <= 1.2 ? 1.15 : 1.15 + (linear - 1.2) * 0.55;
      this.voiceGain.gain.setTargetAtTime(vGain, this.ctx.currentTime, 0.03);
      this.boostStageGain.gain.setTargetAtTime(extraStage, this.ctx.currentTime, 0.03);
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

  async playPreview(
    rawUrl: string,
    voiceVolumePercent = 200,
    onEnded?: () => void,
    fx?: AudioFxSettings
  ): Promise<void> {
    const ctx = await this.resumeContext();
    this.stopVoice();
    const myGen = this.previewGeneration;
    this.setVolumes(voiceVolumePercent, 0);
    if (fx) this.applyFx(fx);

    const buffer = await this.decodeUrlToBuffer(rawUrl);
    if (this.previewGeneration !== myGen || !this.voiceGain) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = this.currentPlaybackRate;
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

  async playSequence(options: {
    segments: ScheduledAudioSegment[];
    offsetSec: number;
    voiceVolume: number;
    ambientPreset: AmbientPresetId;
    ambientVolume: number;
    fx?: AudioFxSettings;
  }): Promise<{ startedCount: number; errors: string[] }> {
    const ctx = await this.resumeContext();
    this.stopVoice();
    this.setVolumes(options.voiceVolume, options.ambientVolume);
    this.applyFx(options.fx);

    if (options.ambientPreset !== "none") {
      this.startAmbient(options.ambientPreset, options.ambientVolume);
    } else {
      this.stopAmbient();
    }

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
      const effectiveDur = buffer.duration / Math.max(0.5, this.currentPlaybackRate);
      const segEnd = seg.startSec + (seg.durationSec ?? effectiveDur);

      if (segEnd <= options.offsetSec) continue;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = this.currentPlaybackRate;
      source.connect(this.voiceGain);

      const whenOffset = seg.startSec - options.offsetSec;
      const playAt = whenOffset >= 0 ? now + whenOffset : now;
      const bufOffset =
        whenOffset >= 0
          ? 0
          : Math.min(buffer.duration, Math.abs(whenOffset) * this.currentPlaybackRate);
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

  enableExportKeepAlive() {
    const ctx = this.ensureContext();
    if (!this.streamDest || this.keepAliveOsc) return;
    const osc = ctx.createOscillator();
    const tinyGain = ctx.createGain();
    osc.frequency.value = 440;
    tinyGain.gain.value = 0.00001;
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
