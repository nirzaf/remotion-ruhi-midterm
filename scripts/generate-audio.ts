import 'dotenv/config';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { buildAllNarrationItems } from '../src/data/audioManifest';
import { DEFAULT_VIDEO_CONFIG, VIDEO_FPS } from '../src/data/configSchema';

const VERTEX_PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || 'gen-lang-client-0139848869';
const VERTEX_LOCATION = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
const VERTEX_TTS_MODEL = 'gemini-2.5-flash-tts';

const ROOT = process.cwd();
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const NARRATION_DIR = path.join(AUDIO_DIR, 'narration');
const SUBTITLES_DIR = path.join(ROOT, 'public', 'subtitles');
const DELIVERABLES_DIR = path.join(ROOT, 'public', 'deliverables');

for (const dir of [AUDIO_DIR, NARRATION_DIR, SUBTITLES_DIR, DELIVERABLES_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

/**
 * Writes a 16-bit mono PCM Float32 array to a standard RIFF WAV file.
 */
function writeMonoWav(filePath: string, samples: Float32Array, sampleRate = 24000): void {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

/**
 * Generates a gentle, cheerful 16-second loopable instrumental melody (soft marimba + warm pad in C major).
 */
function generateBackgroundMusic(): void {
  const sampleRate = 24000;
  const durationSec = 16;
  const totalSamples = sampleRate * durationSec;
  const samples = new Float32Array(totalSamples);

  // Gentle 8-bar progression (2 seconds per bar): C - Am - F - G - C - F - Dm - G
  const chords = [
    [261.63, 329.63, 392.0],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
    [261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63],
    [146.83, 220.0, 293.66],
    [196.0, 246.94, 392.0],
  ];

  // Cheerful plucked kalimba melody notes (0.5s steps = 32 steps)
  const melody = [
    523.25, 659.25, 587.33, 523.25,
    440.0, 523.25, 659.25, 523.25,
    349.23, 440.0, 523.25, 440.0,
    392.0, 493.88, 587.33, 493.88,
    523.25, 659.25, 783.99, 659.25,
    523.25, 440.0, 523.25, 587.33,
    440.0, 523.25, 587.33, 523.25,
    392.0, 493.88, 587.33, 523.25,
  ];

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const barIdx = Math.min(chords.length - 1, Math.floor(t / 2));
    const barLocal = t - barIdx * 2;
    const padEnv = Math.sin(Math.min(1, barLocal / 0.15) * (Math.PI / 2)) *
      Math.sin(Math.min(1, (2 - barLocal) / 0.25) * (Math.PI / 2));

    let pad = 0;
    for (const freq of chords[barIdx]) {
      pad += Math.sin(2 * Math.PI * freq * t) * 0.045;
    }
    pad *= padEnv;

    const stepIdx = Math.min(melody.length - 1, Math.floor(t / 0.5));
    const stepLocal = t - stepIdx * 0.5;
    const noteFreq = melody[stepIdx];
    const pluckEnv = Math.exp(-stepLocal * 6.5) * Math.min(1, stepLocal / 0.012);
    const kalimba =
      (Math.sin(2 * Math.PI * noteFreq * t) * 0.14 +
        Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.03) *
      pluckEnv;

    // Gentle fade-in/out on loop boundary
    const loopFade =
      t < 0.08 ? t / 0.08 : t > durationSec - 0.08 ? (durationSec - t) / 0.08 : 1;
    samples[i] = (pad + kalimba) * loopFade;
  }

  writeMonoWav(path.join(AUDIO_DIR, 'background-music.wav'), samples, sampleRate);
  console.log('Generated public/audio/background-music.wav (16.0s seamless loop)');
}

/**
 * Generates a gentle, warm two-note wooden bell reveal chime (non-startling for 6-year-olds).
 */
function generateRevealChime(): void {
  const sampleRate = 24000;
  const durationSec = 1.2;
  const totalSamples = Math.round(sampleRate * durationSec);
  const samples = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    // Note 1: C5 (523.25 Hz) at t=0
    const env1 = Math.exp(-t * 5.2) * Math.min(1, t / 0.01);
    const n1 = Math.sin(2 * Math.PI * 523.25 * t) * 0.28 * env1;

    // Note 2: G5 (783.99 Hz) at t=0.18s
    let n2 = 0;
    if (t >= 0.18) {
      const t2 = t - 0.18;
      const env2 = Math.exp(-t2 * 4.5) * Math.min(1, t2 / 0.01);
      n2 = Math.sin(2 * Math.PI * 783.99 * t2) * 0.3 * env2;
    }
    samples[i] = n1 + n2;
  }

  writeMonoWav(path.join(AUDIO_DIR, 'chime-reveal.wav'), samples, sampleRate);
  console.log('Generated public/audio/chime-reveal.wav');
}

/**
 * Reads exact audio duration in seconds from a WAV file RIFF header.
 */
function readWavDurationSec(filePath: string): number {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') {
    return 0;
  }
  const byteRate = buf.readUInt32LE(28);
  // Locate 'data' chunk robustly
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      return Number((chunkSize / Math.max(1, byteRate)).toFixed(2));
    }
    offset += 8 + chunkSize;
  }
  return Number(((buf.length - 44) / Math.max(1, byteRate)).toFixed(2));
}

/**
 * Wraps raw signed 16-bit little-endian mono PCM bytes in a standard 44-byte RIFF WAV header.
 */
function wrapPcmAsWav(pcm: Buffer, sampleRate = 24000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcm.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcm]);
}

/**
 * Ensures audio bytes start with a valid RIFF WAV header, wrapping raw PCM (e.g. audio/L16) if needed.
 */
function ensureWavBuffer(raw: Buffer, mimeType?: string): Buffer {
  if (raw.length >= 4 && raw.subarray(0, 4).toString('ascii') === 'RIFF') {
    return raw;
  }
  const rateMatch = mimeType?.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  return wrapPcmAsWav(raw, Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 24000);
}

function getGcloudAccessToken(): string | null {
  try {
    const token = execSync('gcloud auth print-access-token', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    return token || null;
  } catch {
    return null;
  }
}

async function synthesizeClipWithRetry(
  tokenRef: { value: string },
  id: string,
  text: string,
  outPath: string,
  attempt = 1
): Promise<boolean> {
  const endpoint = `https://${VERTEX_LOCATION}-aiplatform.googleapis.com/v1beta1/projects/${VERTEX_PROJECT_ID}/locations/${VERTEX_LOCATION}/publishers/google/models/${VERTEX_TTS_MODEL}:generateContent`;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenRef.value}`,
        'x-goog-user-project': VERTEX_PROJECT_ID,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text }],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      if (res.status === 401 && attempt < 5) {
        const refreshed = getGcloudAccessToken();
        if (refreshed) {
          tokenRef.value = refreshed;
        }
      }
      const retryable = res.status === 401 || res.status === 429 || res.status >= 500;
      if (retryable && attempt < 5) {
        const waitMs = 1500 * Math.pow(2, attempt - 1);
        console.warn(`Retry ${attempt}/5 for ${id} after ${waitMs}ms (HTTP ${res.status})`);
        await new Promise((r) => setTimeout(r, waitMs));
        return synthesizeClipWithRetry(tokenRef, id, text, outPath, attempt + 1);
      }
      throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 300)}`);
    }

    const response = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { data?: string; mimeType?: string };
          }>;
        };
      }>;
    };

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;
    if (!base64Audio) {
      throw new Error(`No audio returned for ${id}`);
    }
    const rawBuffer = Buffer.from(base64Audio, 'base64');
    const wavBuffer = ensureWavBuffer(rawBuffer, inlineData?.mimeType);
    fs.writeFileSync(outPath, wavBuffer);
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (attempt < 5 && !msg.startsWith('HTTP 400') && !msg.startsWith('HTTP 403') && !msg.startsWith('HTTP 404')) {
      const waitMs = 1500 * Math.pow(2, attempt - 1);
      console.warn(`Retry ${attempt}/5 for ${id} after ${waitMs}ms (${msg})`);
      await new Promise((r) => setTimeout(r, waitMs));
      return synthesizeClipWithRetry(tokenRef, id, text, outPath, attempt + 1);
    }
    console.error(`Failed to synthesize ${id}: ${msg}`);
    return false;
  }
}

function writeUpdatedAudioManifest(durations: Record<string, number>): void {
  const manifestPath = path.join(ROOT, 'src', 'data', 'audioManifest.ts');
  const current = fs.readFileSync(manifestPath, 'utf8');
  const serialized = JSON.stringify(durations, null, 2);
  const replaced = current.replace(
    /export const GENERATED_AUDIO_DURATIONS: Record<string, number> = \{[\s\S]*?\};/,
    `export const GENERATED_AUDIO_DURATIONS: Record<string, number> = ${serialized};`
  );
  fs.writeFileSync(manifestPath, replaced, 'utf8');
}

async function main() {
  generateBackgroundMusic();
  generateRevealChime();

  const items = buildAllNarrationItems();
  const durations: Record<string, number> = {};

  const accessToken = getGcloudAccessToken();
  if (!accessToken) {
    console.warn('gcloud access token unavailable; skipping remote TTS clip synthesis.');
  } else {
    console.log(
      `Synthesizing ${items.length} narration clips via Vertex AI (${VERTEX_PROJECT_ID}, ${VERTEX_LOCATION}, ${VERTEX_TTS_MODEL})...`
    );
    const tokenRef = { value: accessToken };
    const concurrency = 3;
    let completed = 0;
    const queue = [...items];

    const workers = Array.from({ length: concurrency }, async () => {
      while (queue.length > 0) {
        const item = queue.shift();
        if (!item) break;
        const outPath = path.join(NARRATION_DIR, `${item.id}.wav`);
        if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
          durations[item.id] = readWavDurationSec(outPath);
          completed++;
          continue;
        }
        const ok = await synthesizeClipWithRetry(tokenRef, item.id, item.text, outPath);
        if (ok && fs.existsSync(outPath)) {
          durations[item.id] = readWavDurationSec(outPath);
        }
        completed++;
        if (completed % 10 === 0 || completed === items.length) {
          console.log(`Narration progress: ${completed}/${items.length} clips`);
        }
      }
    });

    await Promise.all(workers);
  }

  // Also scan any pre-existing WAV clips on disk
  for (const item of items) {
    const outPath = path.join(NARRATION_DIR, `${item.id}.wav`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
      durations[item.id] = readWavDurationSec(outPath);
    }
  }

  writeUpdatedAudioManifest(durations);

  // Dynamically import timeline after updating manifest so SRT uses exact durations!
  const { buildTimeline, generateNarrationScriptText, generateSrtContent } = await import(
    '../src/data/timeline'
  );
  const timeline = buildTimeline(DEFAULT_VIDEO_CONFIG, 'all', VIDEO_FPS);
  const srt = generateSrtContent(timeline);
  const script = generateNarrationScriptText();

  fs.writeFileSync(
    path.join(SUBTITLES_DIR, 'science-explorer-living-things.srt'),
    srt,
    'utf8'
  );
  fs.writeFileSync(path.join(DELIVERABLES_DIR, 'narration-script.txt'), script, 'utf8');

  console.log(
    `Done! ${Object.keys(durations).length}/${items.length} narration WAV clips ready. Total duration: ${(timeline.totalSeconds / 60).toFixed(2)} min (${timeline.subtitles.length} SRT cues).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
