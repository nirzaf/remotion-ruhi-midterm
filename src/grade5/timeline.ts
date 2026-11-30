import {cuesFor, THINK_FRAMES, units, type Lesson} from './content';
import timingData from './timings.json';

const timings: Record<string, number[]> = timingData;
export const MOTION_STEP = 5;
export const MOTION_STATES = 5;

export type Unit = (typeof units)[number];
type Cue = ReturnType<typeof cuesFor>[number];
export type Segment = {start: number; end: number; speech: number; lesson: Lesson; cue: Cue; unit: number; quiet: boolean};

export function unitTimeline(unit: Unit): Segment[] {
  const number = units.indexOf(unit) + 1;
  let from = 0;
  return unit.lessons.flatMap(lesson => {
    const cues = cuesFor(lesson);
    const segments = cues.map(cue => {
      const [duration, speech] = timings[cue.id];
      const start = from;
      from += duration;
      return {start, end: from, speech, lesson, cue, unit: number, quiet: false};
    });
    segments.push({start: from, end: from + THINK_FRAMES, speech: 0, lesson, cue: cues.at(-1)!, unit: number, quiet: true});
    from += THINK_FRAMES;
    return segments;
  });
}

export const timelines = units.map(unitTimeline);
export const total = (segments: Segment[]) => segments.at(-1)!.end;
export function timelineFor(unit: number) {
  if (unit) return timelines[unit - 1];
  let offset = 0;
  return timelines.flatMap(segments => {
    const shifted = segments.map(s => ({...s, start: s.start + offset, end: s.end + offset}));
    offset += total(segments);
    return shifted;
  });
}

export function animated(segment: Segment) {
  if (segment.cue.check || segment.cue.phase < 0) return false;
  const {lesson, cue} = segment;
  switch (lesson.id) {
    case '1.2': return cue.phase === 2 || cue.phase === 0 && cue.cue > 0;
    case '1.3': return cue.phase === 1 || cue.phase === 2;
    case '1.4': return cue.phase === 2;
    case '1.5': return cue.phase === 2;
    case '2.2': return cue.phase > 0;
    case '2.3': return cue.phase === 2;
    case '2.5': return cue.phase === 0 && cue.cue === 0 || cue.phase === 1 && cue.cue >= 3 && cue.cue < 5;
    case '3.1': return cue.phase === 1;
    case '3.2': return cue.phase === 2 && cue.cue >= 3;
    case '3.5': return cue.phase > 0 && cue.phase < 4;
    case '3.6': return cue.phase < 4 || cue.phase === 5;
    default: return false;
  }
}

export function sampleFrames(segments: Segment[]) {
  return segments.flatMap(segment => {
    const frames = [segment.start];
    if (animated(segment)) {
      for (let i = 1; i < MOTION_STATES; i++) {
        const frame = segment.start + i * MOTION_STEP;
        if (frame < segment.end) frames.push(frame);
      }
    }
    return frames;
  });
}
