import {
  CHAPTERS,
  COMPLETION_NARRATION,
  INTRO_CONTENT,
  MEMORY_MAP_BRANCHES,
  MEMORY_MAP_INTRO,
  QUESTIONS,
  SPECIAL_REVISION_INTRO,
  SPECIAL_REVISION_ITEMS,
} from './questionBank';

export interface AudioClipEntry {
  id: string;
  file: string;
  durationSec: number;
  generated: boolean;
  text: string;
}

/**
 * Estimates clear Grade 1 teacher speaking duration (~2.8 words/sec + natural pauses),
 * targeting ~16–17 minutes across all 8 chapters, 35 questions, revision, and memory map.
 * Replaced with exact measured WAV RIFF durations when `npm run audio:generate` completes.
 */
export function estimateSpeechDurationSec(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const punctuationPauses = (text.match(/[.!?]/g)?.length ?? 0) * 0.16;
  const commaPauses = (text.match(/[,;]/g)?.length ?? 0) * 0.06;
  return Number(Math.max(1.8, words / 3.15 + punctuationPauses + commaPauses).toFixed(2));
}

export function buildAllNarrationItems(): { id: string; text: string }[] {
  const items: { id: string; text: string }[] = [
    { id: 'intro', text: INTRO_CONTENT.narration },
  ];

  for (const ch of CHAPTERS) {
    items.push({ id: `${ch.id}_intro`, text: ch.teachingNarration });
    const chQuestions = QUESTIONS.filter((q) => q.chapterId === ch.id);
    for (const q of chQuestions) {
      items.push({ id: `q${q.id}_prompt`, text: q.questionNarration });
      items.push({ id: `q${q.id}_explain`, text: q.revealNarration });
    }
    if (ch.closingNarration) {
      items.push({ id: `${ch.id}_closing`, text: ch.closingNarration });
    }
  }

  items.push({ id: 'rev_intro', text: SPECIAL_REVISION_INTRO });
  for (const rev of SPECIAL_REVISION_ITEMS) {
    items.push({ id: rev.id, text: rev.narration });
  }

  items.push({ id: 'map_intro', text: MEMORY_MAP_INTRO });
  for (const branch of MEMORY_MAP_BRANCHES) {
    items.push({ id: branch.id, text: branch.narration });
  }
  items.push({ id: 'completion', text: COMPLETION_NARRATION });

  return items;
}

// Populated with measured WAV durations after running scripts/generate-audio.ts
export const GENERATED_AUDIO_DURATIONS: Record<string, number> = {};

export const AUDIO_MANIFEST: Record<string, AudioClipEntry> = Object.fromEntries(
  buildAllNarrationItems().map((item) => {
    const measured = GENERATED_AUDIO_DURATIONS[item.id];
    const generated = typeof measured === 'number' && measured > 0;
    return [
      item.id,
      {
        id: item.id,
        file: `/audio/narration/${item.id}.wav`,
        durationSec: generated ? measured : estimateSpeechDurationSec(item.text),
        generated,
        text: item.text,
      },
    ];
  })
);
