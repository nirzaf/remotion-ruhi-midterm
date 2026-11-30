import {mkdirSync, writeFileSync} from 'node:fs';
import {combined,FPS,units} from '../../src/grade5/content';
import {timelineFor,timelines,total,type Segment} from '../../src/grade5/timeline';

const output = 'grade5-delivery';
for(const folder of ['narration','subtitles']) mkdirSync(`${output}/${folder}`,{recursive:true});
const stamp=(frame:number)=>{
  const ms=Math.round(frame/FPS*1000);
  const fields=[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60];
  return fields.map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');
};
const brief=(frame:number)=>stamp(frame).split(',')[0];
function wrap(text:string, column=67) {
  if(text.length<=column) return text;
  const words=text.split(' ');
  let best=1, distance=Infinity;
  for(let i=1;i<words.length;i++){
    const left=words.slice(0,i).join(' ').length;
    const right=words.slice(i).join(' ').length;
    const cost=Math.abs(left-right)+3*Math.max(left-column,right-column,0);
    if(cost<distance){distance=cost;best=i;}
  }
  return words.slice(0,best).join(' ')+'\n'+words.slice(best).join(' ');
}
function writeTracks(segments:Segment[],file:string,title:string) {
  const cues=segments.filter(s=>!s.quiet);
  writeFileSync(`${output}/subtitles/${file}.srt`, cues.map((s,i)=>
    `${i+1}\n${stamp(s.start)} --> ${stamp(s.start+Math.max(s.speech,s.end-s.start-5))}\n${wrap(s.cue.text)}\n`,
  ).join('\n'));
  const groups=cues.map((s,i)=>[
    i===0||cues[i-1].lesson.id!==s.lesson.id?`\n## ${s.lesson.id} ${s.lesson.title}\n`:'',
    i===0||cues[i-1].cue.heading!==s.cue.heading?`\n### ${s.cue.heading} [${brief(s.start)}]\n\n`:'',
    s.cue.text+' ',
    s.cue.id.endsWith('-pause')?'\n\n[9 seconds of quiet thinking.]\n':'',
  ].join('')).join('');
  writeFileSync(`${output}/narration/${file}.md`,`# ${title}\n${groups.replace(/[ \t]+$/gm, '').trimEnd()}\n`);
}
const storyboard=['# Scene-by-scene storyboard','','Times are relative to each standalone video. Each checkpoint contains the spoken question and instruction, then nine seconds of silence. All art is original SVG.',''];
units.forEach((u,i)=>{
  const segments=timelines[i];
  writeTracks(segments,u.file,u.title);
  storyboard.push(`## Unit ${i+1} — ${u.title}`,'',`Duration ${brief(total(segments))}.`,'');
  for(const lesson of u.lessons){
    const cards=segments.filter((s,j)=>s.lesson===lesson&&!s.quiet&&(j===0||segments[j-1].lesson!==lesson||segments[j-1].cue.heading!==s.cue.heading));
    storyboard.push(`### ${lesson.id} ${lesson.title}`,'','| Start | Scene | On-screen teaching focus |','| --- | --- | --- |');
    for(const s of cards)storyboard.push(`| ${brief(s.start)} | ${s.cue.heading} | ${s.cue.check?'One original question. Instruction and nine seconds of silence.':s.cue.label} |`);
    storyboard.push('');
  }
});
writeTracks(timelineFor(0),combined.file,'Grade 5 Science — First Term');
writeFileSync(`${output}/STORYBOARD.md`,storyboard.join('\n').trimEnd()+'\n');
