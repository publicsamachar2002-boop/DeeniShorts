// Client-side Web Audio utilities: waveform extraction, start/end trimming, and gentle noise reduction
// Outputs a universal 16-bit PCM WAV data URL that plays everywhere & exports cleanly into MP4.

export interface AudioWaveformData {
  peaks: number[];
  duration: number;
}

function getAudioContextCtor(): typeof AudioContext {
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  );
}

export async function decodeAudioFromUrl(url: string): Promise<AudioBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Unable to read audio data.");
  const arr = await res.arrayBuffer();
  const Ctor = getAudioContextCtor();
  const ctx = new Ctor();
  try {
    return await ctx.decodeAudioData(arr.slice(0));
  } finally {
    await ctx.close().catch(() => {});
  }
}

export async function extractWaveformPeaks(
  url: string,
  bars = 64
): Promise<AudioWaveformData> {
  const buffer = await decodeAudioFromUrl(url);
  const chan = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(chan.length / bars));
  const peaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < bars; i++) {
    const start = i * blockSize;
    const end = Math.min(chan.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const v = Math.abs(chan[j]);
      if (v > peak) peak = v;
    }
    peaks.push(peak);
    if (peak > maxPeak) maxPeak = peak;
  }

  return {
    peaks: peaks.map((p) => Math.max(0.08, Math.min(1, p / maxPeak))),
    duration: buffer.duration,
  };
}

function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels || 1);
  const sampleRate = buffer.sampleRate;
  const numSamples = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numSamples * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([ab], { type: "audio/wav" });
}

export async function trimAndCleanAudio(options: {
  url: string;
  startSec: number;
  endSec: number;
  noiseReduce: boolean;
  normalize?: boolean;
}): Promise<{ dataUrl: string; duration: number }> {
  const source = await decodeAudioFromUrl(options.url);
  const safeStart = Math.max(0, Math.min(source.duration - 0.5, options.startSec));
  const safeEnd = Math.max(safeStart + 0.5, Math.min(source.duration, options.endSec));
  const trimmedDur = safeEnd - safeStart;

  const sampleRate = Math.min(44100, source.sampleRate || 44100);
  const numChannels = Math.min(2, source.numberOfChannels || 1);
  const frameCount = Math.max(1, Math.round(trimmedDur * sampleRate));

  const offline = new OfflineAudioContext(numChannels, frameCount, sampleRate);
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;

  let currentNode: AudioNode = srcNode;

  if (options.noiseReduce) {
    // High-pass removes low mic rumble / fan hum (< 95 Hz)
    const hp = offline.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 95;
    hp.Q.value = 0.7;
    currentNode.connect(hp);
    currentNode = hp;

    // Gentle low-pass tames harsh hiss (> 8.5 kHz) while keeping crisp Qari vocals
    const lp = offline.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 8500;
    lp.Q.value = 0.7;
    currentNode.connect(lp);
    currentNode = lp;

    // Mild dynamics compressor evens soft vs loud recitation
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.18;
    currentNode.connect(comp);
    currentNode = comp;
  }

  // Smooth tiny fade-in/out to prevent clicks at trim boundaries
  const fadeGain = offline.createGain();
  fadeGain.gain.setValueAtTime(0.001, 0);
  fadeGain.gain.linearRampToValueAtTime(1, Math.min(0.06, trimmedDur * 0.1));
  if (trimmedDur > 0.2) {
    fadeGain.gain.setValueAtTime(1, Math.max(0.06, trimmedDur - 0.08));
    fadeGain.gain.linearRampToValueAtTime(0.001, trimmedDur);
  }
  currentNode.connect(fadeGain);
  fadeGain.connect(offline.destination);

  srcNode.start(0, safeStart, trimmedDur);
  const rendered = await offline.startRendering();

  // Optional peak normalization for clean, even loudness
  if (options.normalize) {
    let peak = 0;
    for (let c = 0; c < rendered.numberOfChannels; c++) {
      const ch = rendered.getChannelData(c);
      for (let i = 0; i < ch.length; i++) {
        const a = Math.abs(ch[i]);
        if (a > peak) peak = a;
      }
    }
    if (peak > 0.01 && peak < 0.94) {
      const boost = Math.min(3.5, 0.92 / peak);
      for (let c = 0; c < rendered.numberOfChannels; c++) {
        const ch = rendered.getChannelData(c);
        for (let i = 0; i < ch.length; i++) {
          ch[i] = Math.max(-1, Math.min(1, ch[i] * boost));
        }
      }
    }
  }

  const wavBlob = encodeAudioBufferToWav(rendered);
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not encode trimmed audio."));
    reader.readAsDataURL(wavBlob);
  });

  return { dataUrl, duration: rendered.duration };
}
