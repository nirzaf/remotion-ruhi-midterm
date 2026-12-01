import assert from 'node:assert/strict';
import {readFileSync, statSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {chapters, fps, masterFrames} from '../../src/teacher-joy/timeline';
import audioCatalog from '../../src/teacher-joy/audio.json';

assert.equal(chapters.length,14);
const dir='teacher-joy-delivery';
const ffprobe=process.env.TEACHER_JOY_FFPROBE ||
  'node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe';
const load = (name:string) => JSON.parse(readFileSync(dir+'/'+name,'utf8'));
const index = load('chapters.json') as {id:string;title:string;from:number;frames:number}[];
const captionCheck = load('caption-verification.json');
assert.equal(captionCheck.clipUsesWithoutCurrentAlignment,0);
assert.equal(load('narration-verification.json').verifiedClips,Object.keys(audioCatalog).length);
assert.equal(index.length,14);
const clips=[...chapters.map(({id,frames})=>({id,frames})),{id:'EnglishAdventureMaster',frames:masterFrames}];
const checks = [];
for(const clip of clips) {
  for(const extension of ['mp4','srt','vtt']) assert(statSync(dir+'/'+clip.id+'.'+extension).size>0);
  if(clip.id!=='EnglishAdventureMaster') assert(statSync(dir+'/'+clip.id+'.png').size>0);
  const media=dir+'/'+clip.id+'.mp4';
  const result=spawnSync(ffprobe,['-v','error','-show_streams','-show_chapters','-of','json',media],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const probe=JSON.parse(result.stdout);
  const video=probe.streams.find((stream:{codec_type:string})=>stream.codec_type==='video');
  const audio=probe.streams.find((stream:{codec_type:string})=>stream.codec_type==='audio');
  assert.equal(video.codec_name,'h264');
  assert.equal(video.width,1920);
  assert.equal(video.height,1080);
  assert.equal(video.pix_fmt,'yuv420p');
  assert.equal(video.r_frame_rate,'30/1');
  assert.equal(video.avg_frame_rate,'30/1');
  assert.equal(Number(video.nb_frames),clip.frames);
  for(const tag of ['color_space','color_transfer','color_primaries']) assert.equal(video[tag],'bt709');
  assert.equal(audio.codec_name,'aac');
  assert.equal(audio.sample_rate,'48000');
  assert(Math.abs(Number(video.duration)-clip.frames/fps)<1/fps);
  assert(Math.abs(Number(audio.duration)-clip.frames/fps)<1/fps);
  const phraseCount=readFileSync(dir+'/'+clip.id+'.srt','utf8').split(' --> ').length;
  assert.equal(readFileSync(dir+'/'+clip.id+'.vtt','utf8').split(' --> ').length,phraseCount);
  const qa=load('qa/'+clip.id+'-check.json');
  const stat=statSync(media);
  assert.equal(qa.bytes,stat.size);
  assert.equal(qa.modified,stat.mtimeMs);
  if(clip.id==='EnglishAdventureMaster') {
    assert.equal(probe.chapters.length,14);
    probe.chapters.forEach((embedded:{start_time:string;end_time:string;tags:{title:string}},i:number)=>{
      const expected=index[i];
      assert.equal(expected.title,embedded.tags.title);
      assert(Math.abs(Number(embedded.start_time)-expected.from/fps)<0.001);
      assert(Math.abs(Number(embedded.end_time)-(expected.from+expected.frames)/fps)<0.001);
    });
  }
  checks.push({id:clip.id,frames:clip.frames,bytes:stat.size,seconds:Number(video.duration)});
}
writeFileSync(dir+'/delivery-check.json',JSON.stringify({media:checks,captionCheck},null,2)+'\n');
console.log('Verified',checks.length,'MP4s, 14 embedded chapter markers, subtitles, and thumbnails.');
