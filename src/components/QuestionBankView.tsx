import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Play, Search } from 'lucide-react';
import { ChapterId, VIDEO_FPS, VideoConfig } from '../data/configSchema';
import { CHAPTERS, QUESTIONS } from '../data/questionBank';
import { buildTimeline, formatTimecode } from '../data/timeline';

interface QuestionBankViewProps {
  config: VideoConfig;
  onJumpToQuestion: (questionId: number, startFrame: number, chapterId: ChapterId) => void;
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  config,
  onJumpToQuestion,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});

  const fullTimeline = useMemo(
    () =>
      buildTimeline(
        {
          narrationSpeed: config.narrationSpeed,
          countdownSeconds: config.countdownSeconds,
        },
        'all',
        VIDEO_FPS
      ),
    [config.narrationSpeed, config.countdownSeconds]
  );

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return QUESTIONS.filter((q) => {
      if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) return false;
      if (!qLower) return true;
      return (
        q.question.toLowerCase().includes(qLower) ||
        q.correctAnswerDisplay.toLowerCase().includes(qLower) ||
        q.explanationText.toLowerCase().includes(qLower)
      );
    });
  }, [selectedChapter, searchQuery]);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Complete 35-Question Revision Bank</h1>
            <p className="text-sm text-slate-600 mt-1">
              Answers stay hidden by default for independent practice. Click any question to jump straight to its animated video scene.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllAnswers((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {showAllAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAllAnswers ? 'Hide All Answers' : 'Reveal All Answers'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions or science terms (e.g. cotton wool, caterpillar, root)..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedChapter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedChapter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All 35
            </button>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChapter(ch.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedChapter === ch.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ch {ch.number}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="flex flex-col divide-y divide-slate-200 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {filteredQuestions.map((q) => {
          const ch = CHAPTERS.find((c) => c.id === q.chapterId);
          const isOpen = showAllAnswers || Boolean(revealedIds[q.id]);
          const startFrame = fullTimeline.questionStartFrames[q.id] ?? 0;

          return (
            <div key={q.id} className="p-6 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    Question {q.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Chapter {ch?.number}: {ch?.title}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.type === 'multiple-choice' ? 'Multiple choice' : 'Open answer'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">Starts at {formatTimecode(startFrame)}</span>
                  {q.extraReinforcement && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700">Extra Reinforcement</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isOpen ? 'Hide Answer' : 'Reveal Answer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToQuestion(q.id, startFrame, 'all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Watch Scene
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-bold text-slate-900">{q.question}</h3>

              {q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                  {q.options.map((opt) => {
                    const highlight = isOpen && opt.label === q.correctAnswerLabel;
                    return (
                      <div
                        key={opt.label}
                        className={`px-3.5 py-2.5 rounded-xl border text-sm ${
                          highlight
                            ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900'
                            : 'border-slate-200 bg-slate-50/60 text-slate-700'
                        }`}
                      >
                        <span className="font-mono-tabular font-semibold mr-2">{opt.label}.</span>
                        {opt.text}
                      </div>
                    );
                  })}
                </div>
              )}

              {isOpen && (
                <div className="mt-2 pt-3 border-t border-slate-100 text-sm text-slate-700 flex flex-col gap-1">
                  <div>
                    <span className="font-semibold text-emerald-700">
                      ✓ {q.correctAnswerLabel}:
                    </span>{' '}
                    <span className="font-semibold text-slate-900">{q.correctAnswerDisplay}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{q.explanationText}</p>
                </div>
              )}
            </div>
          );
        })}

        {filteredQuestions.length === 0 && (
          <div className="p-12 text-center text-sm text-slate-500">
            No matching questions found. Try clearing the search filter.
          </div>
        )}
      </div>
    </div>
  );
};
