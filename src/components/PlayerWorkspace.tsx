import React, { useMemo } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { Download, Pause, Play, RotateCcw, Subtitles, Volume2, VolumeX } from 'lucide-react';
import {
  ChapterId,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  VideoConfig,
} from '../data/configSchema';
import { CHAPTERS, QUESTIONS } from '../data/questionBank';
import { buildTimeline, formatTimecode } from '../data/timeline';
import { ScienceExplorerVideo } from '../remotion/ScienceExplorerVideo';

interface PlayerWorkspaceProps {
  config: VideoConfig;
  onChangeConfig: (patch: Partial<VideoConfig>) => void;
  playerRef: React.RefObject<PlayerRef | null>;
  currentFrame: number;
  isPlaying: boolean;
  onJumpToFrame: (frame: number, scope?: ChapterId) => void;
}

const COMPOSITION_OPTIONS: { id: ChapterId; label: string }[] = [
  { id: 'all', label: 'Complete Video (All 8 Chapters + Revision + Memory Map)' },
  ...CHAPTERS.map((c) => ({
    id: c.id as ChapterId,
    label: `Chapter ${c.number}: ${c.title}`,
  })),
  { id: 'revision', label: 'Special Revision: 5 Memory Challenges' },
  { id: 'memory-map', label: 'Final Animated Memory Map & Celebration' },
];

export const PlayerWorkspace: React.FC<PlayerWorkspaceProps> = ({
  config,
  onChangeConfig,
  playerRef,
  currentFrame,
  isPlaying,
  onJumpToFrame,
}) => {
  const scope = config.selectedChapter;

  const timeline = useMemo(
    () =>
      buildTimeline(
        {
          narrationSpeed: config.narrationSpeed,
          countdownSeconds: config.countdownSeconds,
        },
        scope,
        VIDEO_FPS
      ),
    [config.narrationSpeed, config.countdownSeconds, scope]
  );

  const activeSegment = useMemo(
    () =>
      timeline.segments.find(
        (seg) => currentFrame >= seg.startFrame && currentFrame < seg.startFrame + seg.durationFrames
      ) ?? timeline.segments[0],
    [timeline.segments, currentFrame]
  );

  const activeQuestion = activeSegment?.questionId
    ? QUESTIONS.find((q) => q.id === activeSegment.questionId)
    : undefined;

  const chapterQuestions = useMemo(() => {
    if (scope === 'all') {
      const chId = activeSegment?.chapterId ?? 'ch1';
      return QUESTIONS.filter((q) => q.chapterId === chId);
    }
    return QUESTIONS.filter((q) => q.chapterId === scope);
  }, [scope, activeSegment]);

  const activeAudioClip = useMemo(
    () =>
      timeline.audioClips.find(
        (clip) =>
          currentFrame >= clip.startFrame &&
          currentFrame < clip.startFrame + clip.durationFrames
      ),
    [timeline.audioClips, currentFrame]
  );

  // If WAV clip isn't pre-rendered yet, speak gently via Web Speech API during live browser playback
  const lastSpokenClipRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (!isPlaying || !config.enableAudio) {
      window.speechSynthesis.cancel();
      lastSpokenClipRef.current = null;
      return;
    }

    if (!activeAudioClip || activeAudioClip.generated) {
      return;
    }

    if (lastSpokenClipRef.current === activeAudioClip.id) return;
    lastSpokenClipRef.current = activeAudioClip.id;

    const cueText = timeline.subtitles
      .filter(
        (s) =>
          s.startFrame >= activeAudioClip.startFrame - 5 &&
          s.endFrame <= activeAudioClip.startFrame + activeAudioClip.durationFrames + 5
      )
      .map((s) => s.text)
      .join(' ');

    if (!cueText) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cueText);
    utter.lang = 'en-US';
    utter.rate = Math.max(0.75, Math.min(1.25, config.narrationSpeed * 0.92));
    utter.pitch = 1.06;
    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find((v) =>
      /female|samantha|karen|victoria|google us english|zira/i.test(v.name)
    );
    if (femaleVoice) utter.voice = femaleVoice;
    window.speechSynthesis.speak(utter);
  }, [isPlaying, config.enableAudio, config.narrationSpeed, activeAudioClip, timeline.subtitles]);

  const handleTogglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pause();
    } else {
      playerRef.current.play();
    }
  };

  const handleReset = () => {
    if (!playerRef.current) return;
    playerRef.current.pause();
    playerRef.current.seekTo(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Zone (68%): Live 1920x1080 Remotion Stage */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="aspect-video w-full bg-slate-900">
            <Player
              ref={playerRef}
              component={ScienceExplorerVideo}
              inputProps={{ ...config, scope }}
              durationInFrames={timeline.totalFrames}
              compositionWidth={VIDEO_WIDTH}
              compositionHeight={VIDEO_HEIGHT}
              fps={VIDEO_FPS}
              controls
              style={{ width: '100%', height: '100%' }}
              clickToPlay
              acknowledgeRemotionLicense
            />
          </div>

          {/* Stage Footer: Playback Actions & Timecode Readout */}
          <div className="px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-white">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span className="font-medium text-slate-900 truncate max-w-[260px]">
                {activeSegment?.label ?? 'Welcome'}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono-tabular text-xs text-slate-500">
                {formatTimecode(currentFrame)} / {formatTimecode(timeline.totalFrames)}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono-tabular text-xs text-slate-500">1920×1080 · 30 fps</span>
            </div>
          </div>
        </div>

        {/* Chapter Jump Bar (when viewing full video) */}
        {scope === 'all' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">Jump to Chapter</h2>
              <span className="text-xs text-slate-500 font-mono-tabular">
                {Math.floor(timeline.totalSeconds / 60)}m {Math.round(timeline.totalSeconds % 60)}s total
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onJumpToFrame(0, 'all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSegment?.kind === 'intro'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Intro
              </button>
              {CHAPTERS.map((ch) => {
                const start = timeline.chapterStartFrames[ch.id] ?? 0;
                const isActive = activeSegment?.chapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onJumpToFrame(start, 'all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Ch {ch.number}: {ch.title.split(' ').slice(0, 2).join(' ')}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onJumpToFrame(timeline.chapterStartFrames['revision'] ?? 0, 'all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSegment?.kind === 'revision-intro' || activeSegment?.kind === 'revision-item'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Revision
              </button>
              <button
                type="button"
                onClick={() => onJumpToFrame(timeline.chapterStartFrames['memory-map'] ?? 0, 'all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSegment?.kind === 'memory-map' || activeSegment?.kind === 'completion'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Memory Map
              </button>
            </div>
          </div>
        )}

        {/* Quick Question Jump Strip for Current Chapter */}
        {chapterQuestions.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Questions in This Section
              </h2>
              <span className="text-xs text-slate-500">
                Click any question to jump directly to its start frame
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {chapterQuestions.map((q) => {
                const start = timeline.questionStartFrames[q.id];
                const isCurrent = activeQuestion?.id === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      if (typeof start === 'number') onJumpToFrame(start, scope);
                    }}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-emerald-600 bg-emerald-50/70 text-slate-900'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="text-xs text-slate-500 mb-0.5 font-mono-tabular">
                      Q{q.id} · {q.type === 'multiple-choice' ? 'Multiple choice' : 'Open answer'}
                    </div>
                    <div className="text-sm font-medium text-slate-900 line-clamp-1">
                      {q.question}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Zone (32%): Configuration & Concept Deck */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Lesson Controls</h2>
          <p className="text-sm text-slate-500 mt-1">
            Adjust pacing, countdown duration, audio, and captions in real time.
          </p>
        </div>

        {/* Composition / Chapter Selector */}
        <div className="flex flex-col gap-2">
          <label htmlFor="composition-select" className="text-sm font-medium text-slate-700">
            Active Composition
          </label>
          <select
            id="composition-select"
            value={config.selectedChapter}
            onChange={(e) => {
              const nextScope = e.target.value as ChapterId;
              onChangeConfig({ selectedChapter: nextScope });
              if (playerRef.current) {
                playerRef.current.pause();
                playerRef.current.seekTo(0);
              }
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {COMPOSITION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Countdown Duration Slider (8–12s) */}
        <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="countdown-slider" className="font-medium text-slate-700">
              Thinking Countdown
            </label>
            <span className="font-mono-tabular font-semibold text-emerald-700">
              {config.countdownSeconds} seconds
            </span>
          </div>
          <input
            id="countdown-slider"
            type="range"
            min={8}
            max={12}
            step={1}
            value={config.countdownSeconds}
            onChange={(e) => onChangeConfig({ countdownSeconds: Number(e.target.value) })}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-400 font-mono-tabular">
            <span>8s</span>
            <span>10s</span>
            <span>12s</span>
          </div>
        </div>

        {/* Narration Speed Segmented Control */}
        <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">Narration Speed</span>
            <span className="font-mono-tabular text-slate-600">{config.narrationSpeed.toFixed(2)}×</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {[
              { value: 0.85, label: 'Slow 0.85×' },
              { value: 1.0, label: 'Normal 1.0×' },
              { value: 1.15, label: 'Brisk 1.15×' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeConfig({ narrationSpeed: opt.value })}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  Math.abs(config.narrationSpeed - opt.value) < 0.01
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Background Music Volume */}
        <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="bgm-slider" className="font-medium text-slate-700">
              Background Music Volume
            </label>
            <span className="font-mono-tabular text-slate-600">
              {Math.round(config.musicVolume * 100)}%
            </span>
          </div>
          <input
            id="bgm-slider"
            type="range"
            min={0}
            max={35}
            step={1}
            value={Math.round(config.musicVolume * 100)}
            onChange={(e) => onChangeConfig({ musicVolume: Number(e.target.value) / 100 })}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Subtitles & Audio Toggles */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onChangeConfig({ showSubtitles: !config.showSubtitles })}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              config.showSubtitles
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Subtitles className="w-4 h-4" />
            Subtitles: {config.showSubtitles ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() => onChangeConfig({ enableAudio: !config.enableAudio })}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              config.enableAudio
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {config.enableAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Audio: {config.enableAudio ? 'On' : 'Muted'}
          </button>
        </div>

        {/* Synced SRT Export matching live config */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
          <a
            href={`/api/subtitles.srt?countdown=${config.countdownSeconds}&speed=${config.narrationSpeed}&scope=${scope}`}
            download
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download Synced SRT ({timeline.subtitles.length} cues)
          </a>
          <p className="text-xs text-slate-500 leading-relaxed">
            Subtitles regenerate automatically to match your chosen countdown length and narration pace.
          </p>
        </div>
      </aside>
    </div>
  );
};
