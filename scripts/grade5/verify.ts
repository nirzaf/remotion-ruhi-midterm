import {execFileSync, spawn} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {combined, FPS, THINK_FRAMES, units} from '../../src/grade5/content';
import {timelineFor, total, type Segment} from '../../src/grade5/timeline';
import {deliveryFolder, exportFolder, videoName} from './export-paths';

const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
const ffprobe = process.env.FFPROBE ?? 'ffprobe';
const exportId = process.env.GRADE5_EXPORT_ID;
const folder = exportFolder(exportId);
const files = [...units,combined];
const indices = process.argv[2] ? process.argv.slice(2).map(n=>Number(n)-1) : [0,1,2,3];

function pcmForUnit(unit:number, timeline:Segment[]) {
  const pcm = readFileSync(path.resolve(`public/grade5/narration/unit${unit}.wav`));
  const rate = pcm.readUInt32LE(24);
  if (pcm.toString('ascii',36,40) !== 'data' || pcm.length-44 !== total(timeline)*rate/FPS*2) throw new Error('Source WAV length mismatch');
  let count=0, clipped=0;
  let energy=0, samples=0;
  for(const s of timeline) {
    const start=44+s.start*rate/FPS*2;
    const end=44+s.end*rate/FPS*2;
    if(s.quiet) {
      if(s.end-s.start!==THINK_FRAMES || pcm.subarray(start,end).some(x=>x!==0)) throw new Error(`Thinking interval is invalid at ${s.lesson.id}`);
      count++;
    } else {
      let peak=0;
      for(let i=start;i<end;i+=2) {
        const amp=Math.abs(pcm.readInt16LE(i));
        if(amp>=32767)clipped++;
        if(amp>peak)peak=amp;
        energy+=amp**2;
        samples++;
      }
      if(peak===0)throw new Error(`Missing narration at ${s.cue.id}`);
    }
  }
  const wpm= timeline.filter(s=>!s.quiet).reduce((n,s)=>n+(s.cue.text.match(/[\p{L}\p{N}’'-]+/gu)?.length??0),0)*1800/timeline.reduce((n,s)=>n+s.speech,0);
  if(wpm<105||wpm>120)throw new Error(`Unit ${unit} narration rate: ${wpm}`);
  return {checks:count,wpm:Number(wpm.toFixed(1)),clippedSamples:clipped,spokenRmsDbfs:Number((20*Math.log10(Math.sqrt(energy/samples)/32768)).toFixed(1))};
}
async function validate(index:number) {
  const base=files[index].file;
  const filename=videoName(base, exportId);
  const file=path.join(folder,filename);
  const timeline=timelineFor(index===3?0:index+1);
  const expected=total(timeline);
  const data=JSON.parse(execFileSync(ffprobe,['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
  const [video,audio]=data.streams;
  if(video.codec_name!=='h264'||video.width!==1920||video.height!==1080||video.avg_frame_rate!=='30/1'||Number(video.nb_frames)!==expected||
     audio.codec_name!=='aac'||Math.abs(Number(audio.duration)-expected/FPS)>.05)throw new Error(`Bad streams in ${base}`);
  const cues=timeline.filter(s=>!s.quiet);
  const blocks=readFileSync(path.join(deliveryFolder,'subtitles',base+'.srt'),'utf8').trim().split('\n\n');
  if(blocks.length!==cues.length)throw new Error(`Cue count mismatch in ${base}`);
  const ms=(t:string)=>{
    const [h,m,s,x]=t.split(/[:,]/).map(Number);
    return ((h*60+m)*60+s)*1000+x;
  };
  blocks.forEach((block,i)=>{
    const [ordinal,range,...lines]=block.split('\n');
    const [start,end]=range.split(' --> ').map(ms);
    const s=cues[i];
    if(Number(ordinal)!==i+1 || lines.join(' ')!==s.cue.text || Math.abs(start*FPS/1000-s.start)>.02 ||
      end*FPS/1000>s.end+.02 || end*FPS/1000<s.start+s.speech-.02)throw new Error(`Subtitle mismatch at ${base} caption ${ordinal}`);
  });
  const rate=8000;
  const exportedAudio=execFileSync(ffmpeg,['-hide_banner','-v','error','-i',file,'-vn','-ar',String(rate),'-ac','1','-f','s16le','-'],{maxBuffer:64*1024*1024});
  for(const s of timeline.filter(s=>s.quiet)) {
    const from=Math.round((s.start/FPS+.1)*rate)*2;
    const to=Math.round((s.end/FPS-.1)*rate)*2;
    if(to>exportedAudio.length)throw new Error(`Truncated checkpoint audio in ${base}`);
    for(let i=from;i<to;i+=2) {
      if(Math.abs(exportedAudio.readInt16LE(i))>4)throw new Error(`Audible material in a quiet checkpoint in ${base}, scene ${s.lesson.id}`);
    }
  }
  await new Promise<void>((resolve,reject)=>{
    const child=spawn(ffmpeg,['-hide_banner','-v','error','-xerror','-threads','4','-i',file,'-map','0:v:0','-map','0:a:0','-f','null','-'],{stdio:'inherit'});
    child.on('error',reject);
    child.on('exit',code=>code===0?resolve():reject(new Error(`Decode failed for ${base}`)));
  });
  const result={file:filename,frames:expected,videoSeconds:Number(video.duration),audioSeconds:Number(audio.duration),
    captions:blocks.length,quietChecks:timeline.filter(s=>s.quiet).length,fullDecode:'passed',...(index<3?pcmForUnit(index+1,timeline):{})};
  console.log(result);
  return result;
}
const results=[];
for(const index of indices)results.push(await validate(index));
const report=process.env.GRADE5_VERIFY_REPORT??(indices.length===4?path.join(folder,'verification.json'):undefined);
if(report)writeFileSync(report,JSON.stringify(results,null,2)+'\n');
