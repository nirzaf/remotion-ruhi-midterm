import React from 'react';
import {AbsoluteFill, Composition, Folder, Sequence, Still, staticFile, useCurrentFrame} from 'remotion';
import {Demo} from './Demo';
import {Illustration} from './Illustration';
import {Audio} from '@remotion/media';
import {chapters, fps, masterFrames, stories, type Scene} from './timeline';

const ink = '#172D43';
const teal = '#236E77';
const paper = '#F7F4EC';
const green = '#24653D';
const border = '#D4DCE2';
const box: React.CSSProperties = {background:'white',border:'3px solid '+border,borderRadius:26};
type Chapter = typeof chapters[number];
type Props = {chapter: string};

function Header({title, progress, pause}: {title: string; progress: string; pause: boolean}) {
  return <header style={{position:'absolute',left:96,right:96,top:64,height:72,display:'flex',alignItems:'center',gap:24}}>
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="24" cy="24" r="15" fill="none" stroke={teal} strokeWidth="5"/>
      <path d="M35 35l14 14" stroke={teal} strokeWidth="6" strokeLinecap="round"/>
    </svg>
    <strong style={{fontSize:36}}>{title}</strong>
    <span style={{marginLeft:'auto',fontSize:32}}>{pause ? 'Ⅱ  Pause now if you need more time.' : progress}</span>
  </header>;
}

function Passage({lines, active, evidence}: {lines:string[];active?:number;evidence?:string[]}) {
  return <div style={{...box,padding:'25px 32px',fontSize:48,lineHeight:1.35,alignSelf:'center'}}>
    {lines.map((line,i)=><div key={i} style={{
      background:active===i?'#E4F1EF':undefined,
      textDecoration:evidence?.includes(line)?'underline':undefined,
      textUnderlineOffset:8,textDecorationColor:green,
    }}>{line}</div>)}
  </div>;
}
function Options({options}: {options:string[]}) {
  return <div style={{display:'flex',gap:20,justifyContent:'center',flexWrap:'wrap'}}>
    {options.map((option,i)=><div key={i} style={{...box,padding:'13px 22px',fontSize:56,minWidth:120,textAlign:'center'}}>{option}</div>)}
  </div>;
}
const alphabetRows: Record<string,string[]> = {
  'WB-02':['A a','B b','C c','D d','E e'],
  'WB-03':['F f','G g','H h','I i','J j'],
  'WB-04':['K k','L l','M m','N n','O o'],
  'WB-05':['P p','Q q','R r','S s','T t'],
  'WB-06':['U u','V v','W w','X x','Y y'],
};
const vowelGrid = ['b','o','e','h','a','f','k','t','i','j','m','u'];
const vowelPositions = [1,2,4,8,11];
const staged = (id:string) => id==='Q88' || id==='WB-27' || Boolean(alphabetRows[id]) || Boolean(assembly[id]);
function VowelGrid({revealed}: {revealed:number}) {
  return <div style={{display:'grid',gridTemplateColumns:'repeat(4,112px)',gap:12}}>
    {vowelGrid.map((letter,index)=>{
      const selected=vowelPositions.slice(0,revealed).includes(index);
      return <div key={index} style={{...box,textAlign:'center',fontSize:55,
        color:selected?green:ink,borderColor:selected?green:border,fontWeight:selected?700:400}}>
        {letter}
      </div>;
    })}
  </div>;
}

const assembly: Record<string, string[]> = {
    Q26:['The children','are','playing','.'], Q41:['Sam','has','a','ball','.'],
    Q42:['The','dog','runs','.'],Q43:['Lily','reads','a book','.'],
    Q47:['The','cat','sleeps','.'],Q48:['I','can','run','.'],
    Q83:['The cat','is','sleeping','.'],Q84:['The frog','can','jump','.'],
    Q85:['The bird','is','in','the tree','.'],Q86:['The rabbit','is','eating','a carrot','.'],
  };

function Question({scene, reveal, response, revealTime}: {scene:Scene;reveal:boolean;response:boolean;revealTime:number}) {
  const item = scene.item!;
  const lines = item.story ? stories[item.story] : undefined;
  const model = item.id === 'WB-01' ?
    'A a   B b   C c   D d   E e\nF f   G g   H h   I i   J j\nK k   L l   M m   N n   O o\nP p   Q q   R r   S s   T t\nU u   V v   W w   X x   Y y   Z z' : item.reveal;
  const changing = Math.max(1,Math.floor(revealTime/24)+1);
  const tiles=assembly[item.id];
  const row=alphabetRows[item.id];
  let blanks=0;
  const revealedRow = row && item.options?.map((option,i)=>{
    if (option!=='blank') return option;
    blanks++;
    return blanks<=changing ? row[i] : '___';
  });
  return <div style={{display:'grid',gridTemplateColumns:lines?'1000px 1fr':'1fr',gap:36,width:'100%',height:'100%'}}>
    {lines && <Passage lines={lines} evidence={reveal?item.evidence:undefined}/>}
    <div style={{display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:24,textAlign:'center'}}>
      {!reveal && item.pictures && <div style={{display:'flex',gap:28,justifyContent:'center'}}>
        {item.pictures.map(picture=><div key={picture} style={{...box,minWidth:245,padding:'10px 28px',fontSize:128,fontFamily:'Segoe UI Emoji',lineHeight:1.25}}><Illustration id={picture}/></div>)}
      </div>}
      {item.id==='WB-27' && <VowelGrid revealed={reveal?changing:0}/>}
      {!lines && item.display && item.id!=='WB-27' && !reveal && <div style={{...box,padding:'14px 30px',whiteSpace:'pre-wrap',fontSize:item.display.length<4?112:54}}>{item.display}</div>}
      <div style={{fontSize:lines?52:56,lineHeight:1.14,fontWeight:700,maxWidth:1500}}>{item.prompt}</div>
      {!reveal && item.options && <Options options={item.options}/>}
      {response && item.template==='W' && !item.options && !item.story && item.id!=='WB-27' &&
        <div style={{width:710,height:65,borderBottom:'3px solid #A1AFBB'}} aria-hidden="true"/>}
      {response && <div style={{fontSize:36,color:'#486077'}}>{item.template==='W'?'Think • Write • Pause to finish':'Think • Say • Point'}</div>}
      {reveal && revealedRow && <Options options={revealedRow}/>}
      {reveal && item.template==='W' && item.skill==='Phonics' && item.pictures?.length===1 &&
        <div style={{fontSize:68,fontWeight:700}}><span style={{color:green,textDecoration:'underline'}}>{item.pictures[0][0]}</span>{item.pictures[0].slice(1)} · {item.accepted}</div>}
      {reveal && tiles && <Options options={tiles.slice(0,changing)}/>}
      {reveal && item.pictures && item.template==='V' && item.pictures.length===1 &&
        ['Q07','Q08','Q09','Q10','Q73','Q74','Q75'].includes(item.id) &&
        <Illustration id={item.pictures[0]}/>}
      {reveal && item.id==='Q88' && <Options options={['girl','dog','ball','tree'].slice(0,changing)}/>}
      {reveal && <div style={{...box,borderColor:green,color:green,padding:'20px 28px',fontSize:lines?44:58,whiteSpace:'pre-line'}}>
        {model}
      </div>}
    </div>
  </div>;
}
function Stage({scene, chapter, silent, sourceFrame}: {scene:Scene;chapter:Chapter;silent?:boolean;sourceFrame?:number}) {
  const currentFrame = useCurrentFrame();
  const frame = sourceFrame ?? currentFrame;
  const phase = scene.phases.find(p=>frame>=p.from && frame<p.from+p.frames)!;
  const local = frame-phase.from;
  const cue = phase.cues.find(c=>local>=c.from && local<c.from+c.frames);
  const reveal = ['reveal','hold','transition'].includes(phase.kind);
  const response = phase.kind==='response';
  const revealStart = scene.phases.find(p=>p.kind==='reveal')?.from ?? frame;
  const task = chapter.scenes.filter(s=>s.item && s.from<=scene.from).length;
  const close = phase.kind.startsWith('close');
  const demonstration = phase.kind.startsWith('demo');
  const demoCues = scene.phases[0].cues;
  const demoIndex = Math.max(0,demoCues.filter(c=>c.from<=frame).length-1);
  const title = close ? 'Well done, word detective!' :
    phase.kind==='reset' ? 'Rest your eyes' : phase.kind==='break' ? 'Take a break' : chapter.title;
  const lastCue = scene.phases.flatMap(p=>p.cues.map(c=>({...c,from:c.from+p.from}))).reverse().find(c=>c.from<=frame);
  return <AbsoluteFill style={{background:paper,color:ink,fontFamily:'Teacher Joy Sans, Segoe UI, sans-serif'}}>
    <style>{'@font-face{font-family:"Teacher Joy Sans";font-weight:100 900;src:url("'+staticFile('teacher-joy/fonts/NotoSans.ttf')+'") format("truetype");font-display:block}'}</style>
    <Header title={chapter.title} progress={scene.item?task+' of '+chapter.scenes.filter(s=>s.item).length:''}
      pause={response && scene.item?.template==='W'}/>
    <main style={{position:'absolute',left:96,right:96,top:160,height:680,display:'flex',alignItems:'center',justifyContent:'center'}}>
      {scene.item ? <Question scene={scene} reveal={reveal} response={response} revealTime={frame-revealStart}/> : scene.story ?
        <Passage lines={stories[scene.story]} active={cue?.line}/> :
        <div style={{...box,padding:'48px 80px',width:1450,textAlign:'center'}}>
          <div style={{fontSize:34,color:teal,fontWeight:700}}>TEACHER JOY · CLASS 1 ENGLISH</div>
          <h1 style={{fontSize:84,lineHeight:1.06,margin:'25px 0'}}>{title}</h1>
          {demonstration ? <Demo episode={chapter.id} index={demoIndex} narration={lastCue?.text || chapter.goal}/> :
            <div style={{fontSize:54,lineHeight:1.2}}>{lastCue?.text || chapter.goal}</div>}
          {phase.kind==='intro' && <p style={{fontSize:30,color:'#486077',margin:'24px 0 0'}}>AI-generated narration</p>}
        </div>}
    </main>
    {cue && <div style={{position:'absolute',top:866,left:96,right:96,height:150,display:'grid',placeItems:'center',textAlign:'center'}}>
      <span style={{fontSize:40,lineHeight:1.2,background:ink,color:'white',padding:'12px 28px',borderRadius:16,maxWidth:1530}}>{cue.text}</span>
    </div>}
    {!silent && phase.cues.map(c=><Sequence key={phase.kind+c.from} from={phase.from+c.from} durationInFrames={c.frames} layout="none">
      <Audio src={staticFile(c.path)}/>
    </Sequence>)}
  </AbsoluteFill>;
}

function Adventure({chapter: key}: Props) {
  let from = 0;
  return <>{chapters.filter(chapter=>key==='master'||chapter.id===key).map(chapter=>{
    const offset = from;
    from += chapter.frames;
    return chapter.scenes.map(scene=><Sequence key={chapter.id+scene.id} from={offset+scene.from} durationInFrames={scene.frames}>
      <Stage scene={scene} chapter={chapter}/>
    </Sequence>);
  })}</>;
}
export function TeacherJoyCompositions() {
  return <Folder name="TeacherJoy">
    <Composition id="EnglishAdventureMaster" component={Adventure} defaultProps={{chapter:'master'}}
      calculateMetadata={()=>({durationInFrames:masterFrames})}
      width={1920} height={1080} fps={fps} durationInFrames={masterFrames}/>
    {chapters.map(chapter=><React.Fragment key={chapter.id}>
      <Composition id={'TeacherJoy-'+chapter.id} component={Adventure} defaultProps={{chapter:chapter.id}}
        calculateMetadata={()=>({durationInFrames:chapter.frames})}
        width={1920} height={1080} fps={fps} durationInFrames={chapter.frames}/>
      <Composition id={'TeacherJoy-'+chapter.id+'-Frames'} component={SparseFrames} defaultProps={{chapter:chapter.id}}
        width={1920} height={1080} fps={fps} durationInFrames={visualRuns(chapter).length}/>
      <Still id={'TeacherJoy-'+chapter.id+'-Thumbnail'} width={1920} height={1080}
        component={()=> <Stage scene={chapter.scenes[0]} chapter={chapter} silent/>}/>
    </React.Fragment>)}
  </Folder>;
}




// Every visual change lands on a phase or narration cue boundary.
export const visualRuns = (chapter: Chapter) => chapter.scenes.flatMap(scene=>{
  const boundaries = new Set([0,scene.frames]);
  for(const phase of scene.phases) {
    boundaries.add(phase.from);
    if (phase.kind==='reveal' && (scene.item && staged(scene.item.id))) {
      for (let offset=24;offset<Math.min(phase.frames,120);offset+=24) boundaries.add(phase.from+offset);
    }
    for(const cue of phase.cues) {
      boundaries.add(phase.from+cue.from);
      boundaries.add(phase.from+cue.from+cue.frames);
    }
  }
  const frames = [...boundaries].sort((a,b)=>a-b);
  return frames.slice(0,-1).map((from,i)=>({scene,from,frames:frames[i+1]-from}));
});

function SparseFrames({chapter: key}: Props) {
  const chapter = chapters.find(c=>c.id===key)!;
  const outputFrame = useCurrentFrame();
  const run = visualRuns(chapter)[outputFrame];
  return <Stage scene={run.scene} chapter={chapter} silent sourceFrame={run.from}/>;
}
