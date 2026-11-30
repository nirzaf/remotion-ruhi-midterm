import React, { useMemo } from 'react';
import { Play } from 'lucide-react';
import { ChapterId, THUMBNAIL_IMAGE_PATH, VIDEO_FPS, VideoConfig } from '../data/configSchema';
import { CHAPTERS, MEMORY_MAP_BRANCHES, QUESTIONS, SPECIAL_REVISION_ITEMS } from '../data/questionBank';
import { buildTimeline, formatTimecode } from '../data/timeline';

interface ChaptersViewProps {
  config: VideoConfig;
  onSelectChapter: (scope: ChapterId) => void;
}

export const ChaptersView: React.FC<ChaptersViewProps> = ({ config, onSelectChapter }) => {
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

  return (
    <div className="flex flex-col gap-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-8 flex flex-col justify-center gap-4">
          <div className="text-xs font-medium text-emerald-700">
            Grade 1 Science · Unit 1 · 1920×1080 Full HD · 30 FPS
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            The Wonderful World of Living Things
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-xl">
            Eight animated chapters, thirty-five guided revision questions with independent thinking countdowns, five side-by-side memory challenges, and an interconnected nine-branch memory map.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectChapter('all')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Watch Full Lesson ({formatTimecode(fullTimeline.totalFrames)})
            </button>
            <span className="text-sm text-slate-500 font-mono-tabular">
              35 Questions · 10 Renderable Compositions
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 bg-emerald-50 min-h-[260px]">
          <img
            src={THUMBNAIL_IMAGE_PATH}
            alt="Sara and Pip the Robot in the Science Explorer garden with a sprouting bean jar, sheep, sunflower, and butterfly"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Chapters 1–8 Grid */}
      <section className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Lesson Chapters</h2>
          <span className="text-sm text-slate-500">
            Each chapter renders independently as its own Remotion composition
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHAPTERS.map((ch) => {
            const qList = QUESTIONS.filter((q) => q.chapterId === ch.id);
            const chTl = buildTimeline(
              { narrationSpeed: config.narrationSpeed, countdownSeconds: config.countdownSeconds },
              ch.id,
              VIDEO_FPS
            );
            return (
              <article
                key={ch.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-emerald-700">Chapter {ch.number}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      Q{qList[0]?.id}–Q{qList[qList.length - 1]?.id} ({qList.length} questions)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{formatTimecode(chTl.totalFrames)}</span>
                    {ch.priority && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-amber-700">Priority Revision</span>
                      </>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">{ch.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{ch.subtitle}</p>

                  <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
                    {ch.keyPoints.map((pt, idx) => (
                      <li key={idx} className="leading-snug">
                        {idx + 1}. {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {ch.compositionId}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectChapter(ch.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Preview Chapter
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Special Revision & Final Memory Map */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs text-slate-500 mb-2">
              <span className="font-semibold text-emerald-700">Special Revision</span> ·{' '}
              {SPECIAL_REVISION_ITEMS.length} Side-by-Side Comparisons
            </div>
            <h3 className="text-xl font-bold text-slate-900">5-Topic Animated Memory Challenge</h3>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {SPECIAL_REVISION_ITEMS.map((item) => (
                <li key={item.id}>
                  {item.number}. {item.title}
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="font-mono-tabular text-xs text-slate-400">SpecialRevision</span>
            <button
              type="button"
              onClick={() => onSelectChapter('revision')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Preview Revision
            </button>
          </div>
        </article>

        <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs text-slate-500 mb-2">
              <span className="font-semibold text-emerald-700">Grand Finale</span> ·{' '}
              {MEMORY_MAP_BRANCHES.length} Interconnected Branches
            </div>
            <h3 className="text-xl font-bold text-slate-900">Final Animated Memory Map</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Radiates nine individually narrated visual branches from &ldquo;Living Things&rdquo; at the center, concluding with the Science Explorer completion celebration.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="font-mono-tabular text-xs text-slate-400">MemoryMapFinale</span>
            <button
              type="button"
              onClick={() => onSelectChapter('memory-map')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 hover:border-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Preview Memory Map
            </button>
          </div>
        </article>
      </section>
    </div>
  );
};
