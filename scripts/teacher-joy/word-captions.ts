import {readFileSync,writeFileSync} from 'node:fs';
import {chapters, fps} from '../../src/teacher-joy/timeline';

const dir='teacher-joy-delivery';
type Aligned = {sha256:string;words:({text:string;start:number;end:number}|null)[]};
const alignment = JSON.parse(readFileSync(dir+'/word-timings.json','utf8')) as Record<string,Aligned>;
const escape = (s:string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function timestamp(ms:number) {
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
    .map(value=>String(value).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0');
}
type Caption = {from:number;to:number;words:{text:string;at?:number}[]};
const master: Caption[]=[];
let chapterFrom=0;
let matched=0;
let expected=0;
let missingClips=0;
function format(caps: Caption[]) {
  const chunks = caps.map(cue=>{
    let previous=cue.from;
    const text=cue.words.map(word=>{
      if(word.at===undefined||word.at<=previous||word.at>=cue.to) return escape(word.text);
      previous=word.at;
      return '<'+timestamp(word.at)+'>'+escape(word.text);
    }).join(' ');
    return timestamp(cue.from)+' --> '+timestamp(cue.to)+'\n'+text+'\n';
  });
  return 'WEBVTT\n\n'+chunks.join('\n');
}
for(const chapter of chapters) {
  const cues: Caption[]=[];
  for(const scene of chapter.scenes) for(const phase of scene.phases) for(const cue of phase.cues) {
    const key = cue.path.split('/').pop()!.replace(/\.wav$/,'');
    const candidate=alignment[key];
    const correct=candidate?.sha256===cue.sha256;
    if(!correct) missingClips++;
    const cueFrame=scene.from+phase.from+cue.from;
    const from=Math.round(cueFrame*1000/fps);
    const to=Math.round((cueFrame+cue.frames)*1000/fps);
    const absoluteFrom=Math.round((chapterFrom+cueFrame)*1000/fps);
    const absoluteTo=Math.round((chapterFrom+cueFrame+cue.frames)*1000/fps);
    const words=cue.text.split(/\s+/).map((text,i)=>{
      const actual=correct?candidate.words[i]:null;
      if(actual) matched++;
      expected++;
      return {text,at:actual?from+Math.round(actual.start*1000):undefined};
    });
    cues.push({from,to,words});
    master.push({
      from:absoluteFrom,to:absoluteTo,
      words:words.map(word=>({...word,at:word.at===undefined?undefined:word.at-from+absoluteFrom})),
    });
  }
  writeFileSync(dir+'/'+chapter.id+'.vtt',format(cues));
  chapterFrom+=chapter.frames;
}
writeFileSync(dir+'/EnglishAdventureMaster.vtt',format(master));
const report={matchedWords:matched,expectedWords:expected,clipUsesWithoutCurrentAlignment:missingClips};
writeFileSync(dir+'/caption-verification.json',JSON.stringify(report,null,2)+'\n');
console.log(report);
