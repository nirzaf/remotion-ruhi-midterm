import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileAudio, FileText, Film, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { THUMBNAIL_IMAGE_PATH } from '../data/configSchema';
import type { TimelineAuditResult } from '../data/timeline';

interface FileStatus {
  exists: boolean;
  sizeBytes: number;
  url: string;
}

interface DeliverablesResponse {
  audit: TimelineAuditResult;
  fullVideo: FileStatus;
  thumbnail: FileStatus;
  srtFile: FileStatus;
  narrationScript: FileStatus;
  bgmFile: FileStatus;
  chapterVideos: (FileStatus & { id: string; title: string; compositionId: string })[];
  stills: (FileStatus & { name: string })[];
}

function formatBytes(bytes: number): string {
  if (!bytes) return 'Not rendered yet';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DeliverablesView: React.FC = () => {
  const [data, setData] = useState<DeliverablesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ttsGenerating, setTtsGenerating] = useState(false);
  const [ttsMessage, setTtsMessage] = useState<string | null>(null);

  const loadDeliverables = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/deliverables');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DeliverablesResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load deliverables status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeliverables();
  }, []);

  if (loading && !data) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
        Loading deliverables and verification audit...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 flex items-center justify-between">
        <div className="text-sm text-rose-700">Failed to load deliverables: {error}</div>
        <button
          type="button"
          onClick={loadDeliverables}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const handleGenerateAllTts = async () => {
    setTtsGenerating(true);
    setTtsMessage('Starting Gemini TTS synthesis (Kore female teacher voice)...');
    try {
      const res = await fetch('/api/tts/generate-all', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        setTtsMessage(json.error ?? 'Failed to start TTS generation.');
        setTtsGenerating(false);
        return;
      }
      setTtsMessage(`Synthesizing ${json.total ?? 97} narration WAV clips on the server...`);
      const poll = setInterval(async () => {
        try {
          const sRes = await fetch('/api/tts/status');
          const status = await sRes.json();
          setTtsMessage(
            status.running
              ? `Synthesizing teacher narration: ${status.completed} / ${status.total} clips...`
              : `Completed ${status.generated} / ${status.total} Gemini TTS WAV clips.${status.lastError ? ` (${status.lastError})` : ''}`
          );
          if (!status.running) {
            clearInterval(poll);
            setTtsGenerating(false);
            loadDeliverables();
          }
        } catch {
          clearInterval(poll);
          setTtsGenerating(false);
        }
      }, 2500);
    } catch (err) {
      setTtsMessage(err instanceof Error ? err.message : 'Unable to start TTS synthesis.');
      setTtsGenerating(false);
    }
  };

  const { audit } = data;

  return (
    <div className="flex flex-col gap-8">
      {/* Programmatic Verification Audit Summary */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Production Deliverables &amp; Verification</h1>
            <p className="text-sm text-slate-600 mt-1">
              Real-time inspection of audio narration clips, SRT captions, stills, and rendered Remotion MP4 outputs.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={ttsGenerating}
              onClick={handleGenerateAllTts}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileAudio className="w-4 h-4" />
              {ttsGenerating ? 'Generating Voice Clips...' : 'Generate Gemini TTS Clips'}
            </button>
            <button
              type="button"
              onClick={loadDeliverables}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Status
            </button>
          </div>
        </div>

        {ttsMessage && (
          <div className="text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            {ttsMessage}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Practice Questions Verified</div>
            <div className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">
              {audit.totalQuestions} / 35
            </div>
            <div className="text-xs text-emerald-700 mt-1 font-medium">
              {audit.missingQuestionIds.length === 0 && audit.duplicateQuestionIds.length === 0
                ? '✓ Exact 1-to-35 match'
                : 'Needs check'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Full Video Runtime</div>
            <div className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">
              {audit.durationMinutes} min
            </div>
            <div className="text-xs text-slate-500 font-mono-tabular mt-1">
              {audit.totalFrames.toLocaleString()} frames @ 30 fps
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Gemini TTS Audio Clips</div>
            <div className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">
              {audit.generatedAudioCount} / {audit.totalAudioClips}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Teacher voice WAV · 24 kHz
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Pedagogical Timing Checks</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-6 h-6" />
              {audit.passed ? 'Passed' : 'Review'}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Countdown after narration · Answers hidden
            </div>
          </div>
        </div>
      </section>

      {/* Primary Downloadable Deliverables */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Film className="w-4 h-4 text-emerald-600" />
              Full Educational Video (MP4)
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-mono-tabular">
              science-explorer-living-things.mp4 · {formatBytes(data.fullVideo.sizeBytes)}
            </p>
          </div>
          {data.fullVideo.exists ? (
            <a
              href={data.fullVideo.url}
              download
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Full MP4
            </a>
          ) : (
            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono-tabular">
              npm run render:full
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="w-4 h-4 text-emerald-600" />
              English Subtitles (SRT)
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-mono-tabular">
              {audit.subtitleCount} synchronized cues · {formatBytes(data.srtFile.sizeBytes)}
            </p>
          </div>
          <a
            href="/api/subtitles.srt"
            download
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download SRT File
          </a>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileAudio className="w-4 h-4 text-emerald-600" />
              Complete Narration Script
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Full teacher read-out for intro, 8 chapters, 35 questions, revision &amp; memory map
            </p>
          </div>
          <a
            href="/api/narration-script.txt"
            download
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Script (.txt)
          </a>
        </div>
      </section>

      {/* Individual Chapter MP4s */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Individual Chapter MP4 Videos</h2>
          <span className="text-xs text-slate-500 font-mono-tabular">
            npx tsx scripts/verify-and-render.ts chapters
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {data.chapterVideos.map((cv) => (
            <div key={cv.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">{cv.title}</div>
                <div className="text-xs text-slate-500 font-mono-tabular">
                  {cv.compositionId} · {formatBytes(cv.sizeBytes)}
                </div>
              </div>
              {cv.exists ? (
                <a
                  href={cv.url}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-semibold hover:bg-emerald-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download MP4
                </a>
              ) : (
                <span className="text-xs text-slate-400">Ready to render via CLI</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Video Thumbnail & Verification Stills */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Video Thumbnail &amp; Rendered Verification Stills
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            <img
              src={data.thumbnail.exists ? data.thumbnail.url : THUMBNAIL_IMAGE_PATH}
              alt="Science Explorer video thumbnail"
              referrerPolicy="no-referrer"
              className="aspect-video w-full object-cover"
            />
            <div className="p-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">Branded Thumbnail (1920×1080)</span>
              <a
                href={data.thumbnail.exists ? data.thumbnail.url : THUMBNAIL_IMAGE_PATH}
                download="science-explorer-thumbnail.png"
                className="text-emerald-700 font-semibold hover:underline"
              >
                Download
              </a>
            </div>
          </div>

          {data.stills.map((still) => (
            <div key={still.name} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <img
                src={still.url}
                alt={still.name}
                referrerPolicy="no-referrer"
                className="aspect-video w-full object-cover"
              />
              <div className="p-3 flex items-center justify-between text-xs">
                <span className="font-mono-tabular text-slate-700 truncate">{still.name}</span>
                <span className="text-slate-400 font-mono-tabular">{formatBytes(still.sizeBytes)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
