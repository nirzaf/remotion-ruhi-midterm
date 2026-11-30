import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
import { Play } from 'lucide-react';
import { ChapterId, DEFAULT_VIDEO_CONFIG, VideoConfig } from './data/configSchema';
import { ChaptersView } from './components/ChaptersView';
import { DeliverablesView } from './components/DeliverablesView';
import { PlayerWorkspace } from './components/PlayerWorkspace';
import { QuestionBankView } from './components/QuestionBankView';

type ActiveTab = 'player' | 'chapters' | 'questions' | 'deliverables';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('player');
  const [config, setConfig] = useState<VideoConfig>(DEFAULT_VIDEO_CONFIG);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<PlayerRef | null>(null);

  const handleChangeConfig = useCallback((patch: Partial<VideoConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  // Poll Remotion Player frame & play state cleanly via ref listener
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate = () => {
      setCurrentFrame(player.getCurrentFrame());
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, [activeTab, config.selectedChapter]);

  const handleJumpToFrame = useCallback((frame: number, scope?: ChapterId) => {
    if (scope) {
      setConfig((prev) => ({ ...prev, selectedChapter: scope }));
    }
    setActiveTab('player');
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.seekTo(frame);
        setCurrentFrame(frame);
      }
    }, 60);
  }, []);

  const handleSelectChapter = useCallback((scope: ChapterId) => {
    setConfig((prev) => ({ ...prev, selectedChapter: scope }));
    setActiveTab('player');
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.seekTo(0);
        setCurrentFrame(0);
        playerRef.current.play();
      }
    }, 80);
  }, []);

  const handlePlayFullLesson = () => {
    setConfig((prev) => ({ ...prev, selectedChapter: 'all' }));
    setActiveTab('player');
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.play();
      }
    }, 80);
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'player', label: 'Player' },
    { id: 'chapters', label: 'Chapters' },
    { id: 'questions', label: 'Question Bank' },
    { id: 'deliverables', label: 'Deliverables' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('player')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Science Explorer
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav className="flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-emerald-600 text-emerald-700 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePlayFullLesson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Play Full Lesson
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (1440px Baseline) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8">
        {activeTab === 'player' && (
          <PlayerWorkspace
            config={config}
            onChangeConfig={handleChangeConfig}
            playerRef={playerRef}
            currentFrame={currentFrame}
            isPlaying={isPlaying}
            onJumpToFrame={handleJumpToFrame}
          />
        )}

        {activeTab === 'chapters' && (
          <ChaptersView config={config} onSelectChapter={handleSelectChapter} />
        )}

        {activeTab === 'questions' && (
          <QuestionBankView
            config={config}
            onJumpToQuestion={(_qId, startFrame, chapterId) =>
              handleJumpToFrame(startFrame, chapterId)
            }
          />
        )}

        {activeTab === 'deliverables' && <DeliverablesView />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Science Explorer — The Wonderful World of Living Things · Grade 1 Science</span>
          <span>Remotion 1920×1080 · 30 FPS · Unit 1 Exam Revision</span>
        </div>
      </footer>
    </div>
  );
}
