import fs from 'fs';
import path from 'path';
import { DEFAULT_VIDEO_CONFIG, VIDEO_FPS } from '../src/data/configSchema';
import { buildTimeline } from '../src/data/timeline';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const TARGET_SAMPLE_RATE = 24000;

interface ParsedWav {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  samples: Int16Array;
}

/**
 * Parses a standard 16-bit mono PCM RIFF WAV file, locating the fmt and data chunks robustly.
 */
function readMono16Wav(filePath: string): ParsedWav {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`Invalid RIFF/WAVE file: ${filePath}`);
  }

  let offset = 12;
  let audioFormat = 0;
  let numChannels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;

    if (chunkId === 'fmt ') {
      audioFormat = buf.readUInt16LE(bodyStart);
      numChannels = buf.readUInt16LE(bodyStart + 2);
      sampleRate = buf.readUInt32LE(bodyStart + 4);
      bitsPerSample = buf.readUInt16LE(bodyStart + 14);
    } else if (chunkId === 'data') {
      dataOffset = bodyStart;
      dataSize = Math.min(chunkSize, buf.length - bodyStart);
    }

    offset = bodyStart + chunkSize + (chunkSize % 2);
  }

  if (audioFormat !== 1 || numChannels !== 1 || sampleRate !== TARGET_SAMPLE_RATE || bitsPerSample !== 16) {
    throw new Error(
      `Unsupported WAV format in ${filePath}: format=${audioFormat}, ch=${numChannels}, rate=${sampleRate}, bits=${bitsPerSample}`
    );
  }
  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error(`Missing or empty data chunk in ${filePath}`);
  }

  const sampleCount = Math.floor(dataSize / 2);
  const samples = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = buf.readInt16LE(dataOffset + i * 2);
  }

  return { sampleRate, numChannels, bitsPerSample, samples };
}

/**
 * Adds a 16-bit PCM buffer into a Float32 mix buffer starting at startSample, scaled by volume.
 */
function addSamples(mix: Float32Array, src: Int16Array, startSample: number, volume: number): void {
  const limit = Math.min(mix.length, startSample + src.length);
  for (let dstIdx = Math.max(0, startSample); dstIdx < limit; dstIdx++) {
    const srcIdx = dstIdx - startSample;
    mix[dstIdx] += (src[srcIdx] / 32768) * volume;
  }
}

/**
 * Writes a normalized Float32Array as a 16-bit mono PCM RIFF WAV file.
 */
function writeMono16Wav(filePath: string, mix: Float32Array, sampleRate: number): void {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = mix.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < mix.length; i++) {
    const clamped = Math.max(-1, Math.min(1, mix[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function main(): void {
  const timeline = buildTimeline(DEFAULT_VIDEO_CONFIG, 'all', VIDEO_FPS);
  const durationSeconds = timeline.totalFrames / VIDEO_FPS;
  const totalSamples = Math.ceil(durationSeconds * TARGET_SAMPLE_RATE);
  const mix = new Float32Array(totalSamples);

  // 1. Loop background music across the entire timeline at configured musicVolume (0.12)
  const bgmVolume = DEFAULT_VIDEO_CONFIG.musicVolume;
  if (bgmVolume > 0) {
    const bgm = readMono16Wav(path.join(PUBLIC_DIR, 'audio', 'background-music.wav'));
    for (let i = 0; i < totalSamples; i++) {
      mix[i] += (bgm.samples[i % bgm.samples.length] / 32768) * bgmVolume;
    }
  }

  // 2. Mix all generated narration clips at their exact startFrame offsets
  let narrationCount = 0;
  for (const clip of timeline.audioClips) {
    if (!clip.generated) continue;
    const clipPath = path.join(PUBLIC_DIR, clip.file.replace(/^\//, ''));
    const wav = readMono16Wav(clipPath);
    const startSample = Math.round((clip.startFrame / VIDEO_FPS) * TARGET_SAMPLE_RATE);
    addSamples(mix, wav.samples, startSample, 1.0);
    narrationCount++;
  }

  // 3. Mix reveal chimes at each question's revealStartOffset (volume 0.35)
  const chime = readMono16Wav(path.join(PUBLIC_DIR, 'audio', 'chime-reveal.wav'));
  let chimeCount = 0;
  for (const seg of timeline.segments) {
    if (seg.kind === 'question' && seg.questionTiming) {
      const revealFrame = seg.startFrame + (seg.questionTiming.revealStartOffset ?? 0);
      const startSample = Math.round((revealFrame / VIDEO_FPS) * TARGET_SAMPLE_RATE);
      addSamples(mix, chime.samples, startSample, 0.35);
      chimeCount++;
    }
  }

  const outPath = path.join(PUBLIC_DIR, 'audio', 'full-mix.wav');
  writeMono16Wav(outPath, mix, TARGET_SAMPLE_RATE);
  const stat = fs.statSync(outPath);
  console.log(
    `Wrote ${outPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB, ${durationSeconds.toFixed(2)}s, ${narrationCount} narration clips, ${chimeCount} chimes)`
  );
}

main();
