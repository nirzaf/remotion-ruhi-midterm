import {z} from 'zod';
import content from './content.json';
import audio from './audio.json';
import presentation from './presentation.json';

export const fps = 30;
const itemSchema = z.object({
  id: z.string(), source: z.enum(['E', 'R', 'O', 'W']),
  prompt: z.string().min(1), skill: z.string(), template: z.enum(['V', 'C', 'J', 'W', 'P']),
  accepted: z.string().min(1), reveal: z.string().min(1),
  options: z.array(z.string()).optional(), pictures: z.array(z.string()).optional(),
  display: z.string().optional(), story: z.string().optional(), evidence: z.array(z.string()).optional(),
});
const clips = z.record(z.string(),z.object({
  path: z.string(), seconds: z.number().positive(), text: z.string(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
})).parse(audio);
export const items = z.record(z.string(), itemSchema).parse(content.items);
export const stories: Record<string, string[]> = content.stories;
export type Item = z.infer<typeof itemSchema>;
export type Cue = typeof clips[string] & {from: number; frames: number; line?: number};
export type Phase = {kind: string; from: number; frames: number; cues: Cue[]};
export type Scene = {id: string; from: number; frames: number; phases: Phase[]; item?: Item; story?: string};
export const frame = (seconds: number) => Math.ceil(seconds * fps);
export const pacedFrames = (seconds: number) => frame(seconds / presentation.playbackRate);
const promptMin = {V:3,C:4,J:4,W:4,P:3};
const answerMin = {V:4,C:5,J:5,W:6,P:3};
const hold = {V:1.5,C:2,J:2,W:2,P:1};
const think = {V:7,C:12,J:14,W:20,P:7};
const narrated = (key: string, min: number, gap = 0.25) => {
  let from = 0;
  const cues: Cue[] = [];
  for (let i = 1; clips[key + '-' + i]; i++) {
    const clip = clips[key + '-' + i];
    const frames = frame(clip.seconds);
    cues.push({...clip, from, frames});
    from += frames + pacedFrames(gap);
  }
  if (!cues.length) throw new Error('Missing narration for ' + key);
  return {frames: Math.max(pacedFrames(min), from - pacedFrames(gap) + pacedFrames(0.4)), cues};
};
const silence = (seconds: number) => ({frames:pacedFrames(seconds),cues:[]});
const duration = (phases: Phase[]) => phases.reduce((sum, phase) => sum + phase.frames, 0);

export const chapters = content.episodes.filter(episode=>clips[episode.order[episode.order.length-1]+'-reveal-1']?.path.includes('/paced/')).map(episode => {
  const scenes: Scene[] = [];
  let from = 0;
  const append = (id: string, build: (add: (kind: string, timing: ReturnType<typeof narrated>) => void) => void, item?: Item, story?: string) => {
    const phases: Phase[] = [];
    build((kind, timing) => phases.push({kind, from:duration(phases),...timing}));
    const frames = duration(phases);
    scenes.push({id, from, frames, phases, item, story});
    from += frames;
  };
  append(episode.id+'-OPEN',add=>add('intro',narrated(episode.id+'-open',8)));
  if (!episode.order[0].startsWith('S')) {
    append(episode.id+'-DEMO',add=>{
      add('demo',narrated(episode.id+'-demo',18));
      add('demo-hold',silence(4));
    });
  }
  let tasks = 0;
  let nextBreak = frame(300);
  episode.order.forEach((id,i) => {
    if (stories[id]) {
      append(id+'-READ',add=>{
        add('read-instruction',narrated(episode.id+'-demo',4));
        if(id === 'S4') {
          add('silent-read',silence(35));
        } else {
          let from = 0;
          const cues = stories[id].flatMap((_,i)=>{
            const speech = narrated(id+'-line-'+(i+1),0,0.5);
            const line = speech.cues.map(cue=>({...cue,from:from+cue.from,line:i}));
            from += speech.frames + pacedFrames(0.1);
            return line;
          });
          add('guided-read',{frames:Math.max(pacedFrames(25),from),cues});
          add('silent-read',silence(8));
        }
      }, undefined, id);
      return;
    }
    const item = items[id];
    const template = item.template;
    append(id,add=>{
      add('setup',silence(0.6));
      add('prompt',narrated(id+'-prompt',promptMin[template]));
      add('response',silence(/^WB-(0[1-6]|27)$/.test(id) ? 25 : think[template]));
      add('bridge',narrated(template==='P' ? 'example' : 'check',1));
      add('reveal',narrated(id+'-reveal',answerMin[template]));
      add('hold',silence(hold[template]));
      add('transition',silence(0.4));
    },item,item.story);
    tasks++;
    if (i === episode.order.length-1) return;
    if (from >= nextBreak) {
      append(episode.id+'-BREAK-'+tasks,add=>add('break',narrated('break',8)));
      nextBreak += frame(300);
    } else if (tasks % 4 === 0) {
      append(episode.id+'-RESET-'+tasks,add=>add('reset',narrated('reset',8)));
    }
  });
  append(episode.id+'-CLOSE',add=>{
    add('close',narrated(episode.id+'-close',8));
    add('close-hold',silence(3));
  });
  return {...episode,scenes,frames:from};
});
export const masterFrames = chapters.reduce((sum, chapter) => sum+chapter.frames,0);
