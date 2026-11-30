import {Arrow, Fish, Label, Legend, Panel, Tree, blue, coral, gold, green, ink, soil, type ArtProps} from './art';

function Bird({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}><path d="M-43 11Q-11 -12 10 -12Q44 -30 49 -5L65 3L48 10Q36 45 0 27Z" fill="#55769b"/><path d="M-20 -29Q10 -29 29 11Q3 26 -20 -29Z" fill="#83aed0"/><circle cx="42" cy="-3" r="3" fill={ink}/></g>;
}
function Caterpillar({x,y}:{x:number;y:number}) {
  return <g fill="#8a9c40">{[0,1,2,3,4].map(i=><circle key={i} cx={x+i*13} cy={y-(i===4?8:0)} r="10"/>)}<circle cx={x+55} cy={y-10} r="2.5" fill={ink}/></g>;
}
function Forest({phase,cue,motion}:ArtProps) {
  if(phase===1) return <><Panel fill="#e8edcf"/><Tree x={152} y={339} scale={1.1}/><Caterpillar x={429} y={245}/><Bird x={752} y={249}/><Arrow x1={258} y1={243} x2={382} y2={243}/><Arrow x1={527} y1={243} x2={658} y2={243}/><Legend items={['Tree leaves','Caterpillar','Bird']} y={423}/></>;
  const cut=phase>=2&&cue>=2;
  return <><Panel fill="#e6ecd1"/><path d="M22 370Q135 329 277 377T542 371T898 375V523H22Z" fill="#adbd80"/>
    {[108,234,356,479,611,733,831].map((x,i)=><g key={x} opacity={cut&&i%2===1?.72+motion*.28:1}><Tree x={x} y={401-i%3*14} scale={.91+i%2*.23} stump={cut&&i%2===1}/>{i%2===1&&!cut&&<Caterpillar x={x-21} y={305-i%3*14}/>}</g>)}
    <Bird x={298} y={136}/>{!cut&&<Bird x={626} y={108}/>}<Label x={460} y={481}>{cut?'Model prediction: fewer feeding and nesting places':phase===3?'Count signs of wildlife in matching plots':'Model forest: food and shelter'}</Label>
  </>;
}
function Flood({phase,cue,motion}:ArtProps) {
  if(phase<=0) return <><Panel fill="#efe3d6"/>{[134,293,481,719].map((x,i)=><Tree key={x} x={x} y={408} scale={1.3} colour={i<2?'#8c795c':green} stump={i===0}/>)}
    {[0,1,2,3].map(i=><ellipse key={i} cx={158+i*68+cue*7} cy={179-i*11} rx={65+i*4} ry={35+i*5} fill="#a7a1a0" opacity=".72"/>)}<Bird x={747} y={128}/><path d="M30 410h858" stroke={soil} strokeWidth="13"/><Legend items={['Smoke and damage','Some animals can move away']} y={485}/></>;
  const high=phase>=2&&cue>0;
  return <><Panel fill="#e8eddc"/><path d="M46 252H310L368 420h161l49-100h129l94-93h74v231H46Z" fill="#ba8b69" stroke="#765440" strokeWidth="7" strokeLinejoin="round"/>
    <path d={high?"M335 320H707L737 292H578L529 420H368Z":"M355 382H547l-18 38H368Z"} fill="#77b9d1" opacity={.8+motion*.2}/>
    <Tree x={798} y={231} scale={.67}/><ellipse cx="654" cy="342" rx="29" ry="12" fill={high?'#637d85':'#624d42'}/><Label x={665} y={287}>Low bank</Label><Label x={787} y={89}>High bank</Label><Label x={442} y={501}>{high?'Rising river reaches the burrow':'Water begins inside the channel'}</Label>
  </>;
}
function AnimalTrack({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`} fill="#784f37"><ellipse rx="18" ry="13"/>{[-14,0,14].map((a,i)=><circle key={a} cx={a} cy={i%2?-24:-18} r="6"/>)}</g>;
}
function Crossing({phase,cue,motion}:ArtProps) {
  if(phase===3) return <><Panel fill="#e9eedc"/>{[['Elephants','Protect habitat and deter poaching'],['Rhinos','Prevent horn poaching'],['Giant pandas','Connect bamboo forest'],['Gorillas','Protect forest habitat'],['Amur leopards','Link forest patches'],['Sea turtles','Protect nesting beaches']].map(([name,action],i)=><g key={name} transform={`translate(${28+i%2*441} ${30+Math.floor(i/2)*167})`}>
    <Panel w={423} h={143} fill={i%2?'#d5e8d7':'#f7f0dc'}/>{i===5?<Fish x={60} y={65} scale={.55}/>:<AnimalTrack x={57} y={78}/>}<Label x={104} y={66} anchor="start">{name}</Label><Label x={104} y={105} anchor="start" size={19}>{action}</Label>
  </g>)}</>;
  const connected=phase===2;
  const animal=connected?Math.min(715,192+Math.max(0,cue-1)*125+motion*110):phase===1?233+Math.min(cue,3)*39:175;
  return <><Panel fill="#e5edd3"/><rect x="363" y="18" width="194" height="510" fill="#686f76"/><path d="M460 22v497" stroke="white" strokeWidth="5" strokeDasharray="23 17"/>
    {[63,114,218,692,777,846].map((x,i)=><Tree key={x} x={x} y={i%2?192:466} scale={.65+i%3*.13}/>)}
    {[false,true].map((v,i)=><g key={i} transform={`translate(${i?505:412} ${i?404:140})`}><rect x="-32" y="-56" width="64" height="104" rx="14" fill={i?coral:'#e5b456'}/><rect x="-21" y="-27" width="42" height="38" rx="6" fill="#d4ebf0"/></g>)}
    {connected&&<><path d="M171 288Q462 154 747 288v77Q462 224 171 365Z" fill="#6e9d64" stroke="#466744" strokeWidth="8"/><path d="M202 312Q460 205 715 312" fill="none" stroke="#f2daa3" strokeWidth="10" strokeDasharray="12 9"/></>}
    <AnimalTrack x={animal} y={connected?309-Math.sin((animal-190)/560*Math.PI)*73:287}/>
    <rect x="85" y="26" width="252" height="55" rx="15" fill="#f7f3df"/><rect x="583" y="26" width="252" height="55" rx="15" fill="#f7f3df"/><Label x={211} y={61}>Habitat patch</Label><Label x={709} y={61}>Food and water</Label><rect x="333" y="478" width="254" height="45" rx="13" fill="#f7f3df"/><Label x={460} y={508}>{connected?'Planted bridge':'Road'}</Label>
  </>;
}
function Risks({phase,cue}:ArtProps) {
  if(phase===2) return <><Panel fill="#f1e7d1"/><Label x={460} y={101} size={31}>Giant panda · historical survey</Label><path d="M105 350H818" stroke={ink} strokeWidth="6"/><rect x="187" y="305" width="254" height="92" rx="22" fill="#e4ac69"/><Label x={314} y={363} size={31}>1974–1977</Label><Label x={319} y={254} size={54}>1,114</Label><Label x={662} y={411}>Later surveys</Label><Label x={460} y={494} size={21}>Pearson answer key · this figure describes only the dated survey</Label></>;
  if(phase===1) return <><Panel fill="#f1e9d0"/><g transform="translate(450 300)"><path d="M-206 16Q-190 -140 14 -117Q131 -99 127 28Z" fill="#8a6848"/><path d="M-188 -2Q-141 -96 -52 -94M-56 17q21 -94 95 -114M41 17q22 -96 81 -83" stroke="#cda478" strokeWidth="7" fill="none"/><path d="M118 13q60 -13 70 -75q7 -39 32 -36q31 4 22 30l-29 12Q200 52 119 50M-138 21v61q-31 18 -64 0l25-67M49 24l16 62q33 14 67 -1L112 18" fill="#737955"/><circle cx="220" cy="-81" r="4" fill={ink}/></g><Label x={460} y={85} size={34}>Pinta giant tortoise</Label><Label x={460} y={478}>2012 · death of the last known individual</Label></>;
  return <><Panel fill="#efe9d5"/>{[['Endangered','Very high risk',gold],['Critically endangered','Extremely high risk',coral],['Extinct','No living members', '#53616b']].map(([title,info,col],i)=><g key={title} opacity={phase===0&&i>cue?.52:1}><rect x={42+i*291} y="154" width="253" height="203" rx="24" fill={col}/><Label x={169+i*291} y={240} size={i===1?21:25} colour={i===2?'white':ink}>{title}</Label><Label x={169+i*291} y={288} size={21} colour={i===2?'white':ink}>{info}</Label></g>)}<Label x={460} y={474}>Scientists use numbers, trends, habitat and other evidence</Label></>;
}
function Fossils({phase,cue,motion}:ArtProps) {
  if(phase===1||phase===2) {
    const book=phase===1&&cue>=3;
    const open=phase===2||cue>=5;
    return <><Panel fill="#f0e6d0"/><g transform="translate(177 0)">
      {[0,1,2].map(i=><g key={i}><rect x={i*15} y={371-i*(open?70:32)} width="516" height="51" rx="15" fill="#ba835a"/><rect x={i*15+8} y={375-i*(open?70:32)} width="499" height="35" rx="13" fill="#ebc889"/></g>)}
      {(open||cue<2)&&[0,1,2].map(i=><ellipse key={i} cx={132+i*116} cy={open?313:358} rx={22+i*3} ry={10} fill={open?'#c28c58':['#a75152','#97715a','#738255'][i]}/>)}
      {book&&<g transform={`translate(0 ${218+motion*38})`}><rect x="10" width="569" height="42" rx="8" fill="#596d9b"/><path d="M27 24h536" stroke="#eceddc" strokeWidth="11"/></g>}
      </g><Label x={460} y={85}>{open?'Lift a layer and look for marks':'Stack bread over the sweets'}</Label><Label x={460} y={486} size={22}>Bread layers show an imprint in a model</Label></>;
  }
  const n=phase>=3?4:Math.min(4,cue);
  return <><Panel fill="#e9ebd5"/><rect x="28" y="72" width="864" height="423" rx="17" fill="#a4d1d9"/>
    {[0,1,2,3,4].slice(0,n+1).map((i)=><path key={i} d={`M28 ${450-i*60} Q202 ${421-i*60} 454 ${450-i*60}T892 ${441-i*60}V${525-i*60}H28Z`} fill={['#946b55','#a87961','#c09b74','#b57973','#ceac7d'][i]}/>)}
    <Fish x={464} y={phase===0&&cue===0?248+motion*115:phase===0&&cue===1?373:433} scale={1.07} bone={phase>=3||cue>=2}/>
    {phase>=3&&<><Arrow x1={770} y1={188} x2={770} y2={435}/><Label x={777} y={146}>Younger</Label><Label x={777} y={479} colour="#fff7df">Older</Label></>}
    {phase===4&&<Label x={233} y={130}>Fins and tail suggest swimming</Label>}
  </>;
}
export function Wildlife(props:ArtProps) {
  const p={...props,phase:Math.max(0,props.phase)};
  switch(props.lesson){
    case '2.1': return <Forest {...p}/>;
    case '2.2': return <Flood {...p}/>;
    case '2.3': return <Crossing {...p}/>;
    case '2.4': return <Risks {...p}/>;
    default: return <Fossils {...p}/>;
  }
}
