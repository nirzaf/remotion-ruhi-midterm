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
export const GENERATED_AUDIO_DURATIONS: Record<string, number> = {
  "intro": 25.85,
  "ch1_intro": 32.41,
  "q1_prompt": 12.25,
  "q1_explain": 13.53,
  "q2_prompt": 10.41,
  "q2_explain": 17.25,
  "q3_prompt": 10.53,
  "q3_explain": 14.73,
  "q4_prompt": 10.41,
  "q4_explain": 13.09,
  "q5_prompt": 13.05,
  "q5_explain": 12.81,
  "ch2_intro": 24.37,
  "q6_prompt": 12.73,
  "q6_explain": 14.13,
  "q7_prompt": 10.53,
  "q7_explain": 10.41,
  "q8_prompt": 6.77,
  "q8_explain": 9.53,
  "q9_prompt": 14.89,
  "q9_explain": 10.97,
  "q10_prompt": 12.21,
  "q10_explain": 14.97,
  "ch3_intro": 23.09,
  "q11_prompt": 9.65,
  "q11_explain": 9.85,
  "q12_prompt": 10.17,
  "q12_explain": 14.73,
  "q13_prompt": 10.69,
  "q13_explain": 13.09,
  "q14_prompt": 13.09,
  "q14_explain": 9.25,
  "q15_prompt": 12.29,
  "q15_explain": 13.25,
  "q16_prompt": 15.13,
  "q16_explain": 13.85,
  "q17_prompt": 7.93,
  "q17_explain": 13.05,
  "q18_prompt": 6.89,
  "q18_explain": 9.73,
  "q19_prompt": 9.77,
  "q19_explain": 11.81,
  "q20_prompt": 9.13,
  "q20_explain": 17.25,
  "ch5_intro": 29.41,
  "q21_prompt": 9.33,
  "q21_explain": 8.93,
  "q22_prompt": 6.81,
  "q22_explain": 11.13,
  "q23_prompt": 13.77,
  "q23_explain": 16.97,
  "q24_prompt": 11.25,
  "q24_explain": 15.17,
  "ch6_intro": 26.25,
  "q25_prompt": 13.25,
  "q25_explain": 12.33,
  "q26_prompt": 11.77,
  "q26_explain": 10.01,
  "q27_prompt": 15.89,
  "q27_explain": 18.45,
  "q28_prompt": 9.49,
  "q28_explain": 12.89,
  "q29_prompt": 11.77,
  "q29_explain": 9.37,
  "ch6_closing": 19.73,
  "ch7_intro": 21.05,
  "q30_prompt": 2.77,
  "q30_explain": 10.45,
  "q31_prompt": 10.81,
  "q31_explain": 12.81,
  "q32_prompt": 14.65,
  "q32_explain": 12.41,
  "q33_prompt": 11.29,
  "q33_explain": 15.73,
  "ch8_intro": 16.17,
  "q34_prompt": 11.85,
  "q34_explain": 10.37,
  "q35_prompt": 12.21,
  "q35_explain": 14.97,
  "rev_intro": 10.85,
  "rev1": 15.33,
  "rev2": 16.53,
  "rev3": 18.85,
  "rev4": 17.93,
  "rev5": 15.53,
  "map_intro": 9.09,
  "mb1": 7.37,
  "mb2": 7.69,
  "mb3": 6.21,
  "mb4": 6.97,
  "mb5": 6.69,
  "mb6": 6.33,
  "mb7": 7.65,
  "mb8": 6.33,
  "mb9": 6.85,
  "completion": 4.81,
  "ch4_intro": 31.57
};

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
