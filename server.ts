import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { ChapterIdSchema, DEFAULT_VIDEO_CONFIG, VIDEO_FPS } from './src/data/configSchema';
import { CHAPTERS } from './src/data/questionBank';
import {
  auditTimeline,
  buildTimeline,
  generateNarrationScriptText,
  generateSrtContent,
} from './src/data/timeline';

const PORT = 3000;
const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function getFileStats(relPath: string) {
  const fullPath = path.join(PUBLIC_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    return { exists: false, sizeBytes: 0, url: `/${relPath}` };
  }
  const stat = fs.statSync(fullPath);
  return { exists: true, sizeBytes: stat.size, url: `/${relPath}` };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Serve static audio, subtitles, stills, and rendered deliverables from public/
  app.use(express.static(PUBLIC_DIR));

  // API: Dynamic SRT subtitle download matching user config
  app.get('/api/subtitles.srt', (req, res) => {
    const countdown = Math.min(12, Math.max(8, Number(req.query.countdown ?? 10) || 10));
    const speed = Math.min(1.3, Math.max(0.75, Number(req.query.speed ?? 1) || 1));
    const parsedScope = ChapterIdSchema.safeParse(req.query.scope ?? 'all');
    const scope = parsedScope.success ? parsedScope.data : 'all';

    const timeline = buildTimeline(
      { countdownSeconds: Math.round(countdown), narrationSpeed: speed },
      scope,
      VIDEO_FPS
    );
    const srt = generateSrtContent(timeline);
    res.setHeader('Content-Type', 'application/x-subrip; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="science-explorer-living-things-${scope}.srt"`
    );
    res.send(srt);
  });

  // API: Full formatted narration script download
  app.get('/api/narration-script.txt', (_req, res) => {
    const text = generateNarrationScriptText();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="science-explorer-narration-script.txt"'
    );
    res.send(text);
  });

  // API: Deliverables & live verification status
  app.get('/api/deliverables', (_req, res) => {
    const audit = auditTimeline(DEFAULT_VIDEO_CONFIG);
    const stillsDir = path.join(PUBLIC_DIR, 'deliverables', 'stills');
    const stills = fs.existsSync(stillsDir)
      ? fs
          .readdirSync(stillsDir)
          .filter((f) => f.endsWith('.png') || f.endsWith('.jpg'))
          .sort()
          .map((f) => ({ name: f, ...getFileStats(`deliverables/stills/${f}`) }))
      : [];

    const chapterVideos = CHAPTERS.map((ch) => ({
      id: ch.id,
      title: `Chapter ${ch.number}: ${ch.title}`,
      compositionId: ch.compositionId,
      ...getFileStats(`deliverables/chapters/${ch.id}.mp4`),
    }));

    res.json({
      audit,
      fullVideo: getFileStats('deliverables/science-explorer-living-things.mp4'),
      thumbnail: getFileStats('deliverables/thumbnail.png'),
      srtFile: getFileStats('subtitles/science-explorer-living-things.srt'),
      narrationScript: getFileStats('deliverables/narration-script.txt'),
      bgmFile: getFileStats('audio/background-music.wav'),
      chapterVideos,
      stills,
    });
  });

  // API: Server-side Gemini TTS preview/synthesis for a specific narration clip
  app.post('/api/tts/synthesize', async (req, res) => {
    const { clipId, text } = req.body as { clipId?: string; text?: string };
    if (!clipId || !text || typeof clipId !== 'string' || typeof text !== 'string') {
      res.status(400).json({ error: 'clipId and text are required.' });
      return;
    }
    const safeId = clipId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) {
      res.status(400).json({ error: 'Invalid clipId.' });
      return;
    }

    const outPath = path.join(PUBLIC_DIR, 'audio', 'narration', `${safeId}.wav`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
      res.json({ ok: true, cached: true, url: `/audio/narration/${safeId}.wav` });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in environment secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style:
                    'Warm, cheerful, gentle female Grade 1 primary school teacher speaking slowly and clearly for six-year-old children',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Gemini TTS returned no audio payload.' });
        return;
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, Buffer.from(base64Audio, 'base64'));
      res.json({ ok: true, cached: false, url: `/audio/narration/${safeId}.wav` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      res.status(500).json({ error: `TTS synthesis failed: ${msg}` });
    }
  });

  // Background batch TTS state
  const ttsBatchState = {
    running: false,
    completed: 0,
    total: 0,
    generated: 0,
    lastError: null as string | null,
  };

  app.get('/api/tts/status', (_req, res) => {
    res.json(ttsBatchState);
  });

  app.post('/api/tts/generate-all', async (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to generate Gemini TTS narration.',
      });
      return;
    }
    if (ttsBatchState.running) {
      res.json({ started: false, alreadyRunning: true, ...ttsBatchState });
      return;
    }

    const { buildAllNarrationItems } = await import('./src/data/audioManifest');
    const items = buildAllNarrationItems();
    ttsBatchState.running = true;
    ttsBatchState.completed = 0;
    ttsBatchState.total = items.length;
    ttsBatchState.generated = 0;
    ttsBatchState.lastError = null;

    res.json({ started: true, total: items.length });

    // Run async batch synthesis server-side
    (async () => {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const narrationDir = path.join(PUBLIC_DIR, 'audio', 'narration');
      fs.mkdirSync(narrationDir, { recursive: true });
      const queue = [...items];

      const workers = Array.from({ length: 3 }, async () => {
        while (queue.length > 0) {
          const item = queue.shift();
          if (!item) break;
          const outPath = path.join(narrationDir, `${item.id}.wav`);
          if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
            ttsBatchState.completed++;
            ttsBatchState.generated++;
            continue;
          }
          try {
            const response = await ai.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: item.text,
                      speechMetadata: {
                        style:
                          'Warm, cheerful, gentle female Grade 1 primary school teacher speaking clearly and slowly for six-year-old children',
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                  },
                },
              },
            });
            const b64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (b64) {
              fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
              ttsBatchState.generated++;
            }
          } catch (err) {
            ttsBatchState.lastError = err instanceof Error ? err.message : String(err);
          }
          ttsBatchState.completed++;
        }
      });

      await Promise.all(workers);
      ttsBatchState.running = false;
    })();
  });

  // Mount Vite dev middleware or production static build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Science Explorer Studio listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
