import {execFileSync, spawn} from 'node:child_process';
import {accessSync, copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {combined, FPS, units} from '../../src/grade5/content';
import {sampleFrames, timelines, total} from '../../src/grade5/timeline';
import {createExportId, exportFolder, videoName} from './export-paths';

const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
const ffprobe = process.env.FFPROBE ?? 'ffprobe';
const browserExecutable = process.env.CHROME_BIN || undefined;
const reuse = process.env.GRADE5_REUSE_STILLS;
const replacements = new Set(process.env.GRADE5_REPLACE_LESSONS?.split(',') ?? []);
const browserConcurrency = Number(process.env.GRADE5_BROWSER_CONCURRENCY ?? 2);
const encodeThreads = process.env.GRADE5_ENCODE_THREADS ?? '4';
const args = process.argv.slice(2);
const joining = args.length === 1 && args[0] === '--join';
const selected = joining ? [] : args.map(Number);
if (selected.some(n => ![1, 2, 3].includes(n)) || new Set(selected).size !== selected.length) {
  throw new Error('Specify distinct unit numbers 1, 2 and 3, or pass --join.');
}
const requestedId = process.env.GRADE5_EXPORT_ID;
if (joining && !requestedId) throw new Error('Set GRADE5_EXPORT_ID to the unit render batch before using --join.');
const exportId = requestedId ?? createExportId();
const output = exportFolder(exportId);
const targetFor = (base: string) => path.join(output, videoName(base, exportId));
const targets = joining ? [combined.file] : selected.length ? selected.map(n => units[n - 1].file) : [...units.map(unit => unit.file), combined.file];
const existing = targets.map(targetFor).find(existsSync);
if (existing) throw new Error(`An export already exists: ${existing}. Use a new GRADE5_EXPORT_ID to render it again.`);

mkdirSync(output, {recursive:true});
const temp = mkdtempSync(path.join(os.tmpdir(), 'grade5-render-'));
const staging = mkdtempSync(path.join(output, '.render-'));
console.log(`Grade 5 export batch: ${exportId}`);

function transcode(args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
    child.on('error',reject);
    child.on('exit',code=>code===0?resolve():reject(new Error(`FFmpeg exited with status ${code}`)));
  });
}
function verifyLength(file: string, expected: number) {
  const data = JSON.parse(execFileSync(ffprobe,[
    '-v','error','-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_frames,duration','-of','json',file,
  ],{encoding:'utf8'}));
  const [video,audio] = data.streams;
  if(video.codec_name!=='h264'||video.width!==1920||video.height!==1080||video.avg_frame_rate!=='30/1'||
     Number(video.nb_frames)!==expected||audio.codec_name!=='aac'||Math.abs(Number(audio.duration)-expected/FPS)>.05) {
    throw new Error(`Unexpected MP4 streams in ${file}: ${JSON.stringify(data)}`);
  }
}
const listRow = (file: string) => `file '${file.replaceAll("'", "'\\''")}'`;
const audioFile = (n:number) => path.resolve(`public/grade5/narration/unit${n}.wav`);

async function renderUnits(selection: number[]) {
  let serveUrl:string|undefined;
  const encodes:Promise<void>[]=[];
  for (const number of selection) {
    const unit=units[number-1];
    const timeline=timelines[number-1];
    const frames=sampleFrames(timeline);
    const dir=path.join(temp,`unit${number}`);
    mkdirSync(dir);
    const requested = reuse
      ? frames.flatMap((frame,i)=>timeline.some(s=>s.start<=frame&&frame<s.end&&replacements.has(s.lesson.id))?[i]:[])
      : frames.map((_,i)=>i);
    const priorDir = reuse ? path.join(reuse,`unit${number}`) : null;
    const priorImages = priorDir ? readdirSync(priorDir).filter(name=>name.endsWith('.jpeg')).sort() : [];
    if (priorDir && priorImages.length !== frames.length) throw new Error(`Invalid saved stills for Unit ${number}`);
    if (priorDir) for (const name of priorImages) copyFileSync(path.join(priorDir,name),path.join(dir,name));
    if (requested.length) {
      serveUrl ??= await bundle({
        entryPoint:path.resolve('src/remotion/index.ts'),
        outDir:path.join(temp,'bundle'),
        onProgress:()=>{},
      });
      const renderDir = priorDir ? path.join(dir,'replacement') : dir;
      if (priorDir) mkdirSync(renderDir);
      const inputProps={unit:number,frames:requested.map(i=>frames[i])};
      const composition=await selectComposition({serveUrl,id:'Grade5-Render-Samples',inputProps,browserExecutable});
      console.log(`Unit ${number}: rendering ${requested.length} distinct timeline stills`);
      await renderFrames({
        serveUrl,composition,inputProps,browserExecutable,outputDir:renderDir,concurrency:browserConcurrency,imageFormat:'jpeg',jpegQuality:91,
        onStart:()=>{},onFrameUpdate:(done)=>{if(done%100===0||done===requested.length)console.log(`Unit ${number}: ${done}/${requested.length} stills`);},
      });
      if (priorDir) {
        const changed = readdirSync(renderDir).filter(name=>name.endsWith('.jpeg')).sort();
        if (changed.length!==requested.length) throw new Error(`Some replacement stills are missing for Unit ${number}`);
        for (const [i,name] of changed.entries()) copyFileSync(path.join(renderDir,name),path.join(dir,priorImages[requested[i]]));
      }
    }
    const images=readdirSync(dir).filter(name=>name.endsWith('.jpeg')).sort();
    if(images.length!==frames.length)throw new Error(`Expected ${frames.length} stills, saw ${images.length}`);
    const length=total(timeline);
    const concat=path.join(dir,'frames.ffconcat');
    const manifest=frames.flatMap((frame,i)=>[
      listRow(path.join(dir,images[i])),
      'option framerate 30',
      `duration ${(((frames[i+1]??length)-frame)/FPS).toFixed(9)}`,
    ]);
    writeFileSync(concat,['ffconcat version 1.0',...manifest,listRow(path.join(dir,images.at(-1)!)),'option framerate 30',''].join('\n'));
    const intermediate=path.join(dir,'encoded.mp4');
    const target=targetFor(unit.file);
    const encode=transcode([
      '-f','concat','-safe','0','-i',concat,'-i',audioFile(number),
      '-map','0:v:0','-map','1:a:0','-frames:v',String(length),'-r','30','-fps_mode','cfr',
      '-c:v','libx264','-preset','ultrafast','-crf','19','-g','300','-threads',encodeThreads,'-pix_fmt','yuv420p',
      '-af','volume=0.78','-c:a','aac','-b:a','96k','-ar','48000','-movflags','+faststart',intermediate,
    ]).then(()=>{
      verifyLength(intermediate,length);
      // Moving through an output staging file also works if /tmp is on a different filesystem.
      const staged=path.join(staging,videoName(unit.file, exportId));
      copyFileSync(intermediate,staged);
      linkSync(staged,target);
      console.log(`Unit ${number}: ${target}`);
    });
    encodes.push(encode);
    void encode.catch(()=>{});
  }
  await Promise.all(encodes);
}
async function joinUnits() {
  const videoList=path.join(temp,'units.ffconcat');
  const wavList=path.join(temp,'narration.ffconcat');
  const audioTrack=process.env.GRADE5_COMBINED_AUDIO;
  const paths=units.map(u=>targetFor(u.file));
  paths.forEach((file,i)=>{accessSync(file);verifyLength(file,total(timelines[i]));});
  writeFileSync(videoList,paths.map((file,i)=>`${listRow(file)}\nduration ${(total(timelines[i])/FPS).toFixed(9)}`).join('\n')+'\n');
  writeFileSync(wavList,[1,2,3].map(n=>listRow(audioFile(n))).join('\n')+'\n');
  const target=targetFor(combined.file);
  const staged=path.join(staging,videoName(combined.file, exportId));
  const audioInput=audioTrack?['-i',audioTrack]:['-f','concat','-safe','0','-i',wavList];
  const audioEncoding=audioTrack?['-c:a','copy']:['-af','volume=0.78','-c:a','aac','-b:a','96k','-ar','48000'];
  await transcode([
    '-f','concat','-safe','0','-i',videoList,...audioInput,
    '-map','0:v:0','-map','1:a:0','-c:v','copy',...audioEncoding,
    '-movflags','+faststart','-f','mp4',staged,
  ]);
  verifyLength(staged,timelines.reduce((sum,t)=>sum+total(t),0));
  linkSync(staged,target);
  console.log(`Combined: ${target}`);
}
try {
  if (!joining) await renderUnits(selected.length?selected:[1,2,3]);
  if (joining || !selected.length) await joinUnits();
} finally {
  rmSync(staging,{recursive:true,force:true});
  if(process.env.GRADE5_KEEP_RENDER_TEMP) console.log(`Render scratch files: ${temp}`);
  else rmSync(temp,{recursive:true,force:true});
}
