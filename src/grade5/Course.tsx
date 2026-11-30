import {Audio} from '@remotion/media';
import {AbsoluteFill, Composition, Folder, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {combined, FPS, pauseInstruction, units} from './content';
import {Diet} from './diet';
import {Plants} from './plants';
import {Wildlife} from './wildlife';
import {animated, MOTION_STATES, MOTION_STEP, timelineFor, timelines, total, type Segment} from './timeline';

const width = 1920;
const height = 1080;
const paper = '#f8f6ee';
const navy = '#172c33';
const font = 'DejaVu Sans, Arial, sans-serif';

function Art({segment, frame}: {segment:Segment;frame:number}) {
  const {cue, lesson, unit} = segment;
  const motion = animated(segment)?Math.min(MOTION_STATES-1,Math.floor((frame-segment.start)/MOTION_STEP))/(MOTION_STATES-1):1;
  const Visual = [Plants, Wildlife, Diet][unit-1];
  return <svg viewBox="0 0 920 546" width="1085" height="644" role="img" aria-label={cue.heading} fontFamily={font}>
    <Visual lesson={lesson.id} phase={cue.phase} cue={cue.cue} motion={motion}/>
  </svg>;
}
function Caption({text}: {text:string}) {
  return <div style={{position:'absolute',left:80,right:80,bottom:27,height:124,display:'flex',alignItems:'center',justifyContent:'center',background:navy,borderRadius:22}}>
    <div style={{fontSize:39,lineHeight:'50px',color:'white',maxWidth:1560,textAlign:'center',textWrap:'balance'}}>{text}</div>
  </div>;
}
function Check({segment, colour}: {segment:Segment;colour:string}) {
  return <div style={{position:'absolute',left:105,right:105,top:179,height:675,background:'#fffdf8',border:'3px solid #dfded4',borderRadius:34,padding:'65px 90px',boxSizing:'border-box',textAlign:'center',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
    <div style={{width:98,height:98,borderRadius:49,background:colour,color:'white',fontSize:66,lineHeight:'98px',fontWeight:800,marginBottom:22}}>?</div>
    <div style={{fontSize:27,fontWeight:700,color:colour,marginBottom:29}}>Understanding check</div>
    <div style={{fontSize:62,lineHeight:1.16,fontWeight:800,maxWidth:1350,textWrap:'balance'}}>{segment.lesson.question}</div>
    <div style={{fontSize:33,marginTop:50,color:'#3e4d4c'}}>{pauseInstruction}</div>
  </div>;
}
export function Scene({segment,frame}:{segment:Segment;frame:number}) {
  const unit = units[segment.unit-1];
  const step = unit.lessons.findIndex(lesson=>lesson.id===segment.lesson.id);
  return <AbsoluteFill style={{background:paper,color:navy,fontFamily:font}}>
    <div style={{height:17,background:unit.colour}}/>
    <header style={{position:'absolute',left:82,right:82,top:51,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:27,fontWeight:700}}>
      <div style={{display:'flex',gap:19,alignItems:'center'}}><span style={{background:unit.colour,color:'white',padding:'11px 20px',borderRadius:23}}>Unit {segment.unit}</span>
      <span>{unit.title}</span></div><span style={{color:'#465453'}}>Grade 5 Science</span>
    </header>
    <div style={{position:'absolute',top:125,left:84,right:84,height:4,background:'#deded2',display:'flex',gap:9}}>{unit.lessons.map((l,i)=><div key={l.id} style={{flex:1,background:i<=step?unit.colour:'#deded2'}}/>)}</div>
    {segment.cue.check ? <Check segment={segment} colour={unit.colour}/> : <>
      <section style={{position:'absolute',left:86,top:187,width:608,height:683,display:'flex',flexDirection:'column',justifyContent:'center'}}>
        <div style={{fontSize:29,fontWeight:700,color:unit.colour,marginBottom:22}}>{segment.lesson.id} &nbsp; {segment.lesson.title}</div>
        <div style={{fontSize:67,lineHeight:1.06,fontWeight:800,letterSpacing:-2.8,textWrap:'balance'}}>{segment.cue.heading}</div>
        <div style={{width:107,height:6,background:unit.colour,margin:'35px 0 27px',borderRadius:4}}/>
        <div style={{fontSize:35,lineHeight:1.3,color:'#3f514e',textWrap:'pretty'}}>{segment.cue.label}</div>
      </section>
      <div style={{position:'absolute',left:750,top:205}}><Art segment={segment} frame={frame}/></div>
    </>}
    {!segment.cue.check&&<Caption text={segment.cue.text}/>}
  </AbsoluteFill>;
}

function segmentAt(segments: Segment[], frame: number) {
  let lo = 0, hi = segments.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (segments[mid].end <= frame) lo = mid + 1;
    else hi = mid;
  }
  return segments[lo];
}

const all = timelineFor(0);
function Course({unit}: {unit:number}) {
  const frame = useCurrentFrame();
  const segments = unit ? timelines[unit-1] : all;
  let from = 0;
  return <>
    <Scene segment={segmentAt(segments, frame)} frame={frame}/>
    {(unit ? [unit] : [1,2,3]).map(number => {
      const duration = total(timelines[number-1]);
      const start = from;
      from += duration;
      return <Sequence key={number} from={start} durationInFrames={duration} layout="none">
        <Audio src={staticFile(`grade5/narration/unit${number}.wav`)} volume={0.78} />
      </Sequence>;
    })}
  </>;
}

function RenderSamples({unit, frames}: {unit:number;frames:number[]}) {
  const index = useCurrentFrame();
  const frame = frames[index] ?? 0;
  return <Scene segment={segmentAt(timelines[unit-1],frame)} frame={frame}/>;
}

export function Grade5Compositions() {
  return <Folder name="Grade5-Science">
    {units.map((unit,i)=><Composition key={unit.id} id={unit.id} component={Course} defaultProps={{unit:i+1}} durationInFrames={total(timelines[i])} fps={FPS} width={width} height={height}/>)}
    <Composition id={combined.id} component={Course} defaultProps={{unit:0}} durationInFrames={total(all)} fps={FPS} width={width} height={height}/>
    <Folder name="Export">
      <Composition id="Grade5-Render-Samples" component={RenderSamples} defaultProps={{unit:1,frames:[0]}} durationInFrames={1}
        calculateMetadata={({props})=>({durationInFrames:props.frames.length})} fps={FPS} width={width} height={height}/>
    </Folder>
  </Folder>;
}
