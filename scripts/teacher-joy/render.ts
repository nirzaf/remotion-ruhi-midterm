import {mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, renameSync, unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {chapters, fps, masterFrames} from '../../src/teacher-joy/timeline';
import {visualRuns} from '../../src/teacher-joy/Course';

const output = resolve('teacher-joy-delivery');
const codecDir = resolve('node_modules/@remotion/compositor-win32-x64-msvc');
const ffmpeg = process.env.TEACHER_JOY_FFMPEG || resolve(codecDir,'ffmpeg.exe');
const ffprobe = process.env.TEACHER_JOY_FFPROBE || resolve(codecDir,'ffprobe.exe');
const scratch = resolve(output, 'work');
const renderRevision = 3;
const rerender = new Set(process.env.TEACHER_JOY_RERENDER_CHAPTERS?.split(',').filter(Boolean));

function command(bin: string, args: string[], capture = false) {
  const result = spawnSync(bin,args,{encoding:'utf8',stdio:capture?'pipe':'inherit'});
  if(result.status!==0) throw new Error(bin+' failed with status '+result.status+' '+(result.error??result.stderr??''));
  return result.stdout;
}
function header(bytes: number) {
  const b=Buffer.alloc(44);
  b.write('RIFF'); b.writeUInt32LE(36+bytes,4);
  b.write('WAVEfmt ',8); b.writeUInt32LE(16,16); b.writeUInt16LE(1,20);
  b.writeUInt16LE(1,22); b.writeUInt32LE(48000,24); b.writeUInt32LE(96000,28);
  b.writeUInt16LE(2,32); b.writeUInt16LE(16,34); b.write('data',36);
  b.writeUInt32LE(bytes,40);
  return b;
}
function pcm(path: string) {
  const wav=readFileSync(resolve('public',path));
  for(let offset=12;offset+8<=wav.length;) {
    const size=wav.readUInt32LE(offset+4);
    if(wav.toString('ascii',offset,offset+4)==='data') return wav.subarray(offset+8,offset+8+size);
    offset+=8+size+(size%2);
  }
  throw new Error('Missing PCM chunk: '+path);
}
const time = (frame: number, separator = ',') => {
  const ms=Math.round(frame*1000/fps);
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
    .map(n=>String(n).padStart(2,'0')).join(':')+separator+String(ms%1000).padStart(3,'0');
};
type Subtitle = {from:number;to:number;text:string};
function srt(cues:Subtitle[]) {
  return cues.map((cue,i)=>[i+1,time(cue.from)+' --> '+time(cue.to),cue.text,''].join('\n')).join('\n');
}
const ffquote = (name: string) => "'"+name.replace(/\\/g,'/').replace(/'/g,"'\\''")+"'";
function verify(path: string, frames: number) {
  const probe = JSON.parse(command(ffprobe,['-v','error','-show_streams','-of','json',path],true));
  const video = probe.streams.find((s:{codec_type:string})=>s.codec_type==='video');
  const audio = probe.streams.find((s:{codec_type:string})=>s.codec_type==='audio');
  if(video?.codec_name!=='h264'||video?.width!==1920||video?.height!==1080||
      video?.r_frame_rate!=='30/1'||video?.color_space!=='bt709'||Number(video?.nb_frames)!==frames||
      audio?.codec_name!=='aac') throw new Error('Media verification failed for '+path+' '+JSON.stringify(probe));
  return {frames, videoDuration:video.duration, audioDuration:audio.duration};
}

async function main() {
  mkdirSync(scratch,{recursive:true});
  mkdirSync(resolve(scratch,'empty-public'),{recursive:true});
  mkdirSync(resolve(scratch,'empty-public/teacher-joy/fonts'),{recursive:true});
  writeFileSync(resolve(scratch,'empty-public/teacher-joy/fonts/NotoSans.ttf'),readFileSync('public/teacher-joy/fonts/NotoSans.ttf'));
  const browserExecutable = process.env.TEACHER_JOY_CHROME ?? null;
  let serveUrl:string|undefined;
  async function ensureBundle() {
    if(!serveUrl) {
      console.log('Bundling Teacher Joy');
      serveUrl=await bundle({entryPoint:resolve('src/teacher-joy/index.ts'),
        publicDir:resolve(scratch,'empty-public')});
    }
    return serveUrl;
  }
  const index: {id:string;title:string;from:number;frames:number;start:string}[] = [];
  const files:string[] = [];
  const audioFiles:string[] = [];
  const masterCues:Subtitle[] = [];
  const reports:Record<string,unknown> = {};
  let masterFrom = 0;
  for(const chapter of chapters) {
    if(rerender.size && !rerender.has(chapter.id)) continue;
    const dir = resolve(scratch,chapter.id);
    mkdirSync(dir,{recursive:true});
    const runs = visualRuns(chapter);
    const id = 'TeacherJoy-'+chapter.id+'-Frames';
    const file = resolve(output,chapter.id+'.mp4');
    const pending = resolve(dir,'encode.tmp.mp4');
    const srtPath = resolve(output,chapter.id+'.srt');
    const cues:Subtitle[] = [];
    index.push({id:chapter.id,title:chapter.title,from:masterFrom,frames:chapter.frames,start:time(masterFrom,'.')});
    const samples = Buffer.alloc(chapter.frames*3200);
    for(const scene of chapter.scenes) for(const phase of scene.phases) for(const cue of phase.cues) {
      const from = scene.from + phase.from + cue.from;
      const raw = pcm(cue.path);
      if(raw.length>cue.frames*3200) throw new Error('Underallocated clip '+cue.path);
      raw.copy(samples,from*3200);
      cues.push({from,to:from+cue.frames,text:cue.text});
    }
    masterCues.push(...cues.map(cue=>({...cue,from:cue.from+masterFrom,to:cue.to+masterFrom})));
    masterFrom+=chapter.frames;
    writeFileSync(srtPath,srt(cues));
    files.push(file);
    audioFiles.push(resolve(dir,'audio.wav'));
    if(!rerender.has(chapter.id)&&existsSync(file)&&existsSync(resolve(dir,'verified.json')) &&
       JSON.parse(readFileSync(resolve(dir,'verified.json'),'utf8')).renderRevision===renderRevision) {
      reports[chapter.id]=verify(file,chapter.frames);
      continue;
    }
    const serveUrl=await ensureBundle();
    console.log("Selecting", id);
    for(const name of readdirSync(dir)) {
      if(/^element-\d+\.png$/.test(name)) unlinkSync(resolve(dir,name));
    }
    const composition = await selectComposition({serveUrl,id,browserExecutable,timeoutInMilliseconds:90000});
    await renderFrames({
      serveUrl, composition, browserExecutable, inputProps:{}, outputDir:dir, imageFormat:'png', concurrency:2, timeoutInMilliseconds:90000,
      onStart:()=>console.log(chapter.id,'rendering',runs.length,'visual states'),
      onFrameUpdate:(framesRendered)=>{if(framesRendered%100===0) console.log(chapter.id,framesRendered);},
    });
    const images=readdirSync(dir).filter(name=>/^element-\d+\.png$/.test(name)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
    if(images.length!==runs.length) throw new Error(chapter.id+' has '+images.length+' frame images for '+runs.length+' states: '+readdirSync(dir).slice(0,4));
    const concat = resolve(dir,'video.ffconcat');
    const rows = runs.map((run,i)=>'file '+ffquote(resolve(dir,images[i]))+'\noption framerate 30\nduration '+(run.frames/fps).toFixed(9));
    rows.push('file '+ffquote(resolve(dir,images[images.length-1]))+'\noption framerate 30');
    writeFileSync(concat,'ffconcat version 1.0\n'+rows.join('\n')+'\n');
    const wav = resolve(dir,'audio.wav');
    writeFileSync(wav,Buffer.concat([header(samples.length),samples]));
    command(ffmpeg,['-hide_banner','-loglevel','warning','-stats','-y','-f','concat','-safe','0','-i',concat,'-i',wav,
      '-map','0:v:0','-map','1:a:0','-fps_mode','passthrough','-frames:v',String(chapter.frames),
      '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fps=30:start_time=0:round=near',
      '-c:v','libx264','-preset',process.env.TEACHER_JOY_X264_PRESET || 'slow','-crf','16','-threads','3','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
      '-af','loudnorm=I=-17:TP=-1.5:LRA=11','-c:a','aac','-ar','48000','-b:a','160k','-movflags','+faststart+write_colr',pending]);
    reports[chapter.id] = verify(pending,chapter.frames);
    renameSync(pending,file);
    writeFileSync(resolve(dir,'verified.json'),JSON.stringify({renderRevision, media:reports[chapter.id]}));
    writeFileSync(resolve(output,chapter.id+'.png'),readFileSync(resolve(dir,images[0])));
    console.log(chapter.id,'verified',reports[chapter.id]);
  }
  if(rerender.size) return;
  writeFileSync(resolve(output,'chapters.json'),JSON.stringify(index,null,2));
  writeFileSync(resolve(output,'chapters.csv'),'id,title,startFrame,frames,startTime\n'+index.map(ch=>[ch.id,JSON.stringify(ch.title),ch.from,ch.frames,ch.start].join(',')).join('\n')+'\n');
  writeFileSync(resolve(output,'EnglishAdventureMaster.srt'),srt(masterCues));
  if (chapters.length !== 14) return;
  const concat = resolve(scratch,'master.ffconcat');
  const audioConcat = resolve(scratch,'master-audio.ffconcat');
  function concatManifest(paths: string[]) {
    return 'ffconcat version 1.0\n'+paths.map((file,i)=>
      'file '+ffquote(file)+'\nduration '+(index[i].frames/fps).toFixed(9)).join('\n')+'\n';
  }
  writeFileSync(concat,concatManifest(files));
  writeFileSync(audioConcat,concatManifest(audioFiles));
  const metadata = resolve(scratch,'chapters.ffmetadata');
  writeFileSync(metadata,';FFMETADATA1\n'+index.map(ch=>'[CHAPTER]\nTIMEBASE=1/30\nSTART='+ch.from+'\nEND='+(ch.from+ch.frames)+'\ntitle='+ch.title).join('\n')+'\n');
  const master = resolve(output,'EnglishAdventureMaster.mp4');
  const masterPending=resolve(scratch,'master.tmp.mp4');
  command(ffmpeg,['-hide_banner','-loglevel','warning','-y','-f','concat','-safe','0','-i',concat,'-f','concat','-safe','0','-i',audioConcat,'-i',metadata,
    '-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2','-avoid_negative_ts','disabled','-c:v','copy','-af','loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000,atrim=end_sample='+masterFrames*1600+',asetpts=N/SR/TB','-c:a','aac','-ar','48000','-b:a','160k','-movflags','+faststart+write_colr',masterPending]);
  const masterReport=verify(masterPending,masterFrames);
  if (Math.abs(Number(masterReport.audioDuration)-masterFrames/fps)>=1/fps) {
    throw new Error('Master audio track differs from the video by more than one frame');
  }
  reports.master=masterReport;
  renameSync(masterPending,master);
  writeFileSync(resolve(output,'verification.json'),JSON.stringify(reports,null,2));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
