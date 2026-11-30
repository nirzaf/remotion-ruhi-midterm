import { AUDIO_MANIFEST } from './audioManifest';
import { ChapterId, VIDEO_FPS, VideoConfig } from './configSchema';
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

export type SegmentKind =
  | 'intro'
  | 'chapter-title'
  | 'teaching'
  | 'question'
  | 'chapter-closing-diagram'
  | 'revision-intro'
  | 'revision-item'
  | 'memory-map'
  | 'completion';

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
}

export interface AudioPlacement {
  id: string;
  audioId: string;
  file: string;
  generated: boolean;
  startFrame: number;
  durationFrames: number;
  playbackRate: number;
}

export interface QuestionTimingBreakdown {
  promptStartOffset: number;
  promptFrames: number;
  thinkingStartOffset: number;
  thinkingFrames: number;
  revealStartOffset: number;
  revealFrames: number;
  celebrationTailFrames: number;
}

export interface TimelineSegment {
  id: string;
  kind: SegmentKind;
  label: string;
  startFrame: number;
  durationFrames: number;
  chapterId?: Exclude<ChapterId, 'all' | 'revision' | 'memory-map'>;
  questionId?: number;
  revisionId?: string;
  questionTiming?: QuestionTimingBreakdown;
  memoryMapBranchOffsets?: { branchId: string; startOffset: number; durationFrames: number }[];
}

export interface BuiltTimeline {
  scope: ChapterId;
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  segments: TimelineSegment[];
  subtitles: SubtitleCue[];
  audioClips: AudioPlacement[];
  questionStartFrames: Record<number, number>;
  chapterStartFrames: Record<string, number>;
}

function getClipFrames(audioId: string, speed: number, fps: number, padSec = 0.5): number {
  const entry = AUDIO_MANIFEST[audioId];
  const rawSec = entry ? entry.durationSec : 4;
  return Math.max(Math.round(fps * 1.5), Math.round((rawSec / speed + padSec) * fps));
}

/**
 * Splits a narration paragraph into short, child-friendly subtitle chunks (<= 72 chars each)
 * distributed proportionally across the clip's exact frame span.
 */
function splitIntoSubtitleCues(
  baseId: string,
  text: string,
  startFrame: number,
  durationFrames: number
): SubtitleCue[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= 76) {
      chunks.push(sentence);
    } else {
      const words = sentence.split(' ');
      let current = '';
      for (const word of words) {
        if ((current + ' ' + word).trim().length > 72 && current.length > 0) {
          chunks.push(current.trim());
          current = word;
        } else {
          current = (current + ' ' + word).trim();
        }
      }
      if (current.trim()) chunks.push(current.trim());
    }
  }

  const totalChars = chunks.reduce((sum, c) => sum + c.length, 0) || 1;
  const cues: SubtitleCue[] = [];
  let cursor = startFrame;

  chunks.forEach((chunk, idx) => {
    const share =
      idx === chunks.length - 1
        ? startFrame + durationFrames - cursor
        : Math.max(24, Math.round((chunk.length / totalChars) * durationFrames));
    cues.push({
      id: `${baseId}_sub_${idx}`,
      startFrame: cursor,
      endFrame: Math.min(startFrame + durationFrames, cursor + share),
      text: chunk,
    });
    cursor += share;
  });

  return cues;
}

export function buildTimeline(
  config: Pick<VideoConfig, 'narrationSpeed' | 'countdownSeconds'>,
  scope: ChapterId = 'all',
  fps = VIDEO_FPS
): BuiltTimeline {
  const speed = config.narrationSpeed;
  const countdownFrames = Math.round(config.countdownSeconds * fps);

  const segments: TimelineSegment[] = [];
  const subtitles: SubtitleCue[] = [];
  const audioClips: AudioPlacement[] = [];
  const questionStartFrames: Record<number, number> = {};
  const chapterStartFrames: Record<string, number> = {};

  let cursor = 0;

  const pushAudioAndSubs = (audioId: string, startFrame: number, text: string) => {
    const entry = AUDIO_MANIFEST[audioId];
    const spokenFrames = Math.round(((entry?.durationSec ?? 4) / speed) * fps);
    if (entry) {
      audioClips.push({
        id: `${audioId}_${startFrame}`,
        audioId,
        file: entry.file,
        generated: entry.generated,
        startFrame,
        durationFrames: spokenFrames,
        playbackRate: speed,
      });
    }
    subtitles.push(...splitIntoSubtitleCues(audioId, text, startFrame, spokenFrames));
    return spokenFrames;
  };

  // 1. Animated Intro (full video only)
  if (scope === 'all') {
    const introDur = getClipFrames('intro', speed, fps, 1.2);
    segments.push({
      id: 'intro',
      kind: 'intro',
      label: 'Welcome & Introduction',
      startFrame: cursor,
      durationFrames: introDur,
    });
    pushAudioAndSubs('intro', cursor + Math.round(0.6 * fps), INTRO_CONTENT.narration);
    cursor += introDur;
  }

  // 2. Chapters 1–8
  const targetChapters =
    scope === 'all'
      ? CHAPTERS
      : CHAPTERS.filter((ch) => ch.id === scope);

  for (const ch of targetChapters) {
    chapterStartFrames[ch.id] = cursor;

    // Animated Chapter Title Card (2.8 seconds)
    const titleDur = Math.round(2.8 * fps);
    segments.push({
      id: `${ch.id}_title`,
      kind: 'chapter-title',
      label: `Chapter ${ch.number}: ${ch.title}`,
      startFrame: cursor,
      durationFrames: titleDur,
      chapterId: ch.id,
    });
    cursor += titleDur;

    // Teaching Explanation & Visual Demo
    const teachDur = getClipFrames(`${ch.id}_intro`, speed, fps, 1.0);
    segments.push({
      id: `${ch.id}_teaching`,
      kind: 'teaching',
      label: `${ch.title} — Concept`,
      startFrame: cursor,
      durationFrames: teachDur,
      chapterId: ch.id,
    });
    pushAudioAndSubs(`${ch.id}_intro`, cursor + Math.round(0.35 * fps), ch.teachingNarration);
    cursor += teachDur;

    // Chapter Questions
    const chQuestions = QUESTIONS.filter((q) => q.chapterId === ch.id);
    for (const q of chQuestions) {
      questionStartFrames[q.id] = cursor;

      const promptLeadIn = Math.round(0.3 * fps);
      const promptAudioFrames = Math.round(
        ((AUDIO_MANIFEST[`q${q.id}_prompt`]?.durationSec ?? 5) / speed) * fps
      );
      const promptFrames = promptLeadIn + promptAudioFrames + Math.round(0.35 * fps);

      // Thinking countdown STRICTLY starts AFTER prompt narration finishes
      const thinkingStartOffset = promptFrames;
      const thinkingFrames = countdownFrames;

      // Reveal + Explanation + short celebratory tail
      const revealStartOffset = thinkingStartOffset + thinkingFrames;
      const explainAudioFrames = Math.round(
        ((AUDIO_MANIFEST[`q${q.id}_explain`]?.durationSec ?? 6) / speed) * fps
      );
      const celebrationTailFrames = Math.round(1.4 * fps);
      const revealFrames = Math.round(0.35 * fps) + explainAudioFrames + celebrationTailFrames;

      const totalQFrames = revealStartOffset + revealFrames;

      segments.push({
        id: `q${q.id}`,
        kind: 'question',
        label: `Question ${q.id}`,
        startFrame: cursor,
        durationFrames: totalQFrames,
        chapterId: ch.id,
        questionId: q.id,
        questionTiming: {
          promptStartOffset: 0,
          promptFrames,
          thinkingStartOffset,
          thinkingFrames,
          revealStartOffset,
          revealFrames,
          celebrationTailFrames,
        },
      });

      // Audio & subtitles for prompt
      pushAudioAndSubs(`q${q.id}_prompt`, cursor + promptLeadIn, q.questionNarration);

      // Neutral pause reminder caption during thinking phase (never reveals answer!)
      subtitles.push({
        id: `q${q.id}_think_sub`,
        startFrame: cursor + thinkingStartOffset,
        endFrame: cursor + thinkingStartOffset + thinkingFrames,
        text: 'Thinking time! Pause the video if you need more time.',
      });

      // Audio & subtitles for reveal & explanation
      pushAudioAndSubs(
        `q${q.id}_explain`,
        cursor + revealStartOffset + Math.round(0.35 * fps),
        q.revealNarration
      );

      cursor += totalQFrames;
    }

    // Chapter 6 closing fully labelled bean experiment diagram
    if (ch.closingDiagram && ch.closingNarration) {
      const closeDur = getClipFrames(`${ch.id}_closing`, speed, fps, 1.4);
      segments.push({
        id: `${ch.id}_closing_diagram`,
        kind: 'chapter-closing-diagram',
        label: 'Labelled Bean Experiment Diagram',
        startFrame: cursor,
        durationFrames: closeDur,
        chapterId: ch.id,
      });
      pushAudioAndSubs(`${ch.id}_closing`, cursor + Math.round(0.35 * fps), ch.closingNarration);
      cursor += closeDur;
    }
  }

  // 3. Special Revision Sequence
  if (scope === 'all' || scope === 'revision') {
    chapterStartFrames['revision'] = cursor;
    const revIntroDur = getClipFrames('rev_intro', speed, fps, 0.8);
    segments.push({
      id: 'revision_intro',
      kind: 'revision-intro',
      label: 'Special Memory Challenge',
      startFrame: cursor,
      durationFrames: revIntroDur,
    });
    pushAudioAndSubs('rev_intro', cursor + Math.round(0.3 * fps), SPECIAL_REVISION_INTRO);
    cursor += revIntroDur;

    for (const item of SPECIAL_REVISION_ITEMS) {
      const itemDur = getClipFrames(item.id, speed, fps, 1.0);
      segments.push({
        id: item.id,
        kind: 'revision-item',
        label: `Memory Challenge ${item.number}: ${item.title}`,
        startFrame: cursor,
        durationFrames: itemDur,
        revisionId: item.id,
      });
      pushAudioAndSubs(item.id, cursor + Math.round(0.35 * fps), item.narration);
      cursor += itemDur;
    }
  }

  // 4. Final Animated Memory Map & Completion Celebration
  if (scope === 'all' || scope === 'memory-map') {
    chapterStartFrames['memory-map'] = cursor;

    const mapIntroFrames = getClipFrames('map_intro', speed, fps, 0.4);
    const branchOffsets: { branchId: string; startOffset: number; durationFrames: number }[] = [];
    let mapLocal = mapIntroFrames;

    pushAudioAndSubs('map_intro', cursor + Math.round(0.3 * fps), MEMORY_MAP_INTRO);

    for (const branch of MEMORY_MAP_BRANCHES) {
      const bDur = getClipFrames(branch.id, speed, fps, 0.45);
      branchOffsets.push({
        branchId: branch.id,
        startOffset: mapLocal,
        durationFrames: bDur,
      });
      pushAudioAndSubs(branch.id, cursor + mapLocal + Math.round(0.15 * fps), branch.narration);
      mapLocal += bDur;
    }

    const totalMapDur = mapLocal + Math.round(1.0 * fps);
    segments.push({
      id: 'memory_map',
      kind: 'memory-map',
      label: 'Living Things Memory Map',
      startFrame: cursor,
      durationFrames: totalMapDur,
      memoryMapBranchOffsets: branchOffsets,
    });
    cursor += totalMapDur;

    // Completion Celebration
    const compDur = getClipFrames('completion', speed, fps, 2.2);
    segments.push({
      id: 'completion',
      kind: 'completion',
      label: 'Science Explorer Celebration',
      startFrame: cursor,
      durationFrames: compDur,
    });
    pushAudioAndSubs('completion', cursor + Math.round(0.4 * fps), COMPLETION_NARRATION);
    cursor += compDur;
  }

  return {
    scope,
    fps,
    totalFrames: Math.max(fps, cursor),
    totalSeconds: Number((cursor / fps).toFixed(2)),
    segments,
    subtitles,
    audioClips,
    questionStartFrames,
    chapterStartFrames,
  };
}

export function formatSrtTime(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(Math.min(999, ms), 3)}`;
}

export function formatTimecode(frame: number, fps = VIDEO_FPS): string {
  const totalSec = Math.max(0, Math.floor(frame / fps));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function generateSrtContent(timeline: BuiltTimeline): string {
  return timeline.subtitles
    .map((cue, index) => {
      const start = formatSrtTime(cue.startFrame / timeline.fps);
      const end = formatSrtTime(cue.endFrame / timeline.fps);
      return `${index + 1}\n${start} --> ${end}\n${cue.text}\n`;
    })
    .join('\n');
}

export function generateNarrationScriptText(): string {
  const lines: string[] = [
    'SCIENCE EXPLORER — THE WONDERFUL WORLD OF LIVING THINGS',
    'Grade 1 Science · Unit 1 Complete Narration Script',
    '====================================================================',
    '',
    '[INTRO]',
    INTRO_CONTENT.narration,
    '',
  ];

  for (const ch of CHAPTERS) {
    lines.push(`====================================================================`);
    lines.push(`[CHAPTER ${ch.number}: ${ch.title.toUpperCase()}]`);
    lines.push(ch.teachingNarration);
    lines.push('');

    const qs = QUESTIONS.filter((q) => q.chapterId === ch.id);
    for (const q of qs) {
      lines.push(`--- Question ${q.id} (${q.type === 'multiple-choice' ? 'Multiple Choice' : 'Open Answer'}) ---`);
      lines.push(`Prompt: ${q.questionNarration}`);
      lines.push(`[Thinking Countdown: 8–12 seconds — Answer hidden]`);
      lines.push(`Reveal & Explanation: ${q.revealNarration}`);
      lines.push('');
    }

    if (ch.closingNarration) {
      lines.push(`[Chapter ${ch.number} Labelled Diagram Review]`);
      lines.push(ch.closingNarration);
      lines.push('');
    }
  }

  lines.push('====================================================================');
  lines.push('[SPECIAL REVISION — MEMORY CHALLENGE]');
  lines.push(SPECIAL_REVISION_INTRO);
  lines.push('');
  for (const item of SPECIAL_REVISION_ITEMS) {
    lines.push(`${item.number}. ${item.title}`);
    lines.push(item.narration);
    lines.push('');
  }

  lines.push('====================================================================');
  lines.push('[FINAL ANIMATED MEMORY MAP]');
  lines.push(MEMORY_MAP_INTRO);
  lines.push('');
  for (const b of MEMORY_MAP_BRANCHES) {
    lines.push(`Branch ${b.index} (${b.label}): ${b.narration}`);
  }
  lines.push('');
  lines.push('[COMPLETION]');
  lines.push(COMPLETION_NARRATION);

  return lines.join('\n');
}

export interface TimelineAuditResult {
  passed: boolean;
  totalQuestions: number;
  uniqueQuestionIds: number[];
  missingQuestionIds: number[];
  duplicateQuestionIds: number[];
  countdownStartsAfterPrompt: boolean;
  answerHiddenDuringThinking: boolean;
  durationMinutes: number;
  totalFrames: number;
  subtitleCount: number;
  generatedAudioCount: number;
  totalAudioClips: number;
}

export function auditTimeline(config: VideoConfig): TimelineAuditResult {
  const tl = buildTimeline(config, 'all', VIDEO_FPS);
  const qSegments = tl.segments.filter((s) => s.kind === 'question');
  const seen = new Map<number, number>();
  let countdownStartsAfterPrompt = true;
  let answerHiddenDuringThinking = true;

  for (const seg of qSegments) {
    if (seg.questionId != null) {
      seen.set(seg.questionId, (seen.get(seg.questionId) ?? 0) + 1);
    }
    const qt = seg.questionTiming;
    if (!qt || qt.thinkingStartOffset < qt.promptFrames) {
      countdownStartsAfterPrompt = false;
    }
    if (!qt || qt.revealStartOffset < qt.thinkingStartOffset + qt.thinkingFrames) {
      answerHiddenDuringThinking = false;
    }
  }

  const missingQuestionIds: number[] = [];
  const duplicateQuestionIds: number[] = [];
  for (let i = 1; i <= 35; i++) {
    const count = seen.get(i) ?? 0;
    if (count === 0) missingQuestionIds.push(i);
    if (count > 1) duplicateQuestionIds.push(i);
  }

  const generatedAudioCount = tl.audioClips.filter((a) => a.generated).length;

  return {
    passed:
      missingQuestionIds.length === 0 &&
      duplicateQuestionIds.length === 0 &&
      countdownStartsAfterPrompt &&
      answerHiddenDuringThinking,
    totalQuestions: qSegments.length,
    uniqueQuestionIds: Array.from(seen.keys()).sort((a, b) => a - b),
    missingQuestionIds,
    duplicateQuestionIds,
    countdownStartsAfterPrompt,
    answerHiddenDuringThinking,
    durationMinutes: Number((tl.totalSeconds / 60).toFixed(2)),
    totalFrames: tl.totalFrames,
    subtitleCount: tl.subtitles.length,
    generatedAudioCount,
    totalAudioClips: tl.audioClips.length,
  };
}
