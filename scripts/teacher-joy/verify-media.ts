import {mkdirSync,readFileSync,writeFileSync,existsSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {chapters, fps, masterFrames} from '../../src/teacher-joy/timeline';

const dir=resolve('teacher-joy-delivery');
const qa=resolve(dir,'qa');
const ffmpeg=process.env.TEACHER_JOY_FFMPEG || 'ffmpeg';
mkdirSync(qa,{recursive:true});
function run(file:string,args:string[]) {
  const result=spawnSync(ffmpeg,args,{encoding:'utf8'});
  writeFileSync(resolve(qa,file),result.stderr || result.error?.message || '');
  if(result.status!==0) throw new Error('FFmpeg check failed: '+file);
  return result.stderr;
}
const selected = new Set('Q01 Q09 Q18 Q44 Q47 Q53 Q88 Q91 Q92 Q93 Q94 WB-27 T-05 T-08 T-14'.split(' '));
const images:string[]=[];
const files=chapters.map(ch=>({id:ch.id,frames:ch.frames}));
if(chapters.length===14) files.push({id:'EnglishAdventureMaster',frames:masterFrames});
const report:string[]=['# Teacher Joy verification','','The media checks below reflect the generated files inspected by this command.'];
for(const {id,frames} of files) {
  const media=resolve(dir,id+'.mp4');
  if(!existsSync(media)) continue;
  const checkpoint=resolve(dir,'work',id,'verified.json');
  if(id!=='EnglishAdventureMaster' && (!existsSync(checkpoint) ||
    JSON.parse(readFileSync(checkpoint,'utf8')).renderRevision!==3)) continue;
  const stamp=resolve(qa,id+'-check.json');
  const stat=statSync(media);
  const chapter=chapters.find(ch=>ch.id===id);
  const snapshots=chapter?.scenes.filter(s=>selected.has(s.id)||/^S[1-3]-Q/.test(s.id))??[];
  let summary:string[];
  const cached=existsSync(stamp)?JSON.parse(readFileSync(stamp,'utf8')):undefined;
  if(cached?.bytes===stat.size && cached?.modified===stat.mtimeMs) {
    summary=cached.summary;
  } else {
    const log = run(id+'-decode-and-loudness.log',['-hide_banner','-nostats','-threads','2','-i',media,
      '-vf','blackdetect=d=0.03:pix_th=0.02','-af','ebur128=peak=true:framelog=verbose','-f','null','-']);
    if(/black_start:/.test(log)) throw new Error('Unexpected dark frames in '+id);
    const summaries = log.split(/Summary:/);
    summary = summaries[summaries.length-1].trim().split('\n');
    for(let i=0;i<snapshots.length;i++) {
      const scene=snapshots[i];
      const reveal=scene.phases.find(phase=>phase.kind==='reveal')!;
      const from=scene.from+reveal.from-1;
      const suffix=String(i+1).padStart(2,'0');
      run(id+'-gate-'+suffix+'.log',['-hide_banner','-loglevel','error','-y',
        '-ss',(from/fps).toFixed(6),'-i',media,'-vf','scale=960:540',
        '-frames:v','2','-fps_mode','passthrough','-start_number',String(2*i+1),
        resolve(qa,id+'-gate-%02d.png')]);
    }
    writeFileSync(stamp,JSON.stringify({bytes:stat.size,modified:stat.mtimeMs,summary}));
    console.log(id,'decoded and measured');
  }
  report.push('','## '+id,'', '- Frames: '+frames,'- Duration from frame count: '+(frames/fps).toFixed(6)+' s',
    '- Bytes: '+stat.size,'- Decode and black-frame checks passed.',
    ...summary.filter(line=>/\b(I|Peak):/.test(line)).map(line=>'- '+line.trim()));
  images.push(...snapshots.map((scene,i)=>'- '+scene.id+' pairs '+id+'-gate-'+String(2*i+1).padStart(2,'0')+'.png and '+id+'-gate-'+String(2*i+2).padStart(2,'0')+'.png'));

}
report.push('','## Reveals immediately before and at the gate','',...images,'');
writeFileSync(resolve(dir,'qa-report.md'),report.join('\n'));
