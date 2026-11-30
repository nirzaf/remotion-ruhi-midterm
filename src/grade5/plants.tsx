import {Arrow, Cactus, Drop, Fish, Label, Leaf, Legend, Lily, Panel, Sun, Tree, blue, coral, gold, green, ink, purple, soil, type ArtProps} from './art';

function HabitatTiles({group}:{group:number}) {
  const labels=group===0?['Rainforest','Temperate forest','Desert','Grassland']:['Ocean','Freshwater pond','Polar coast','Under a stone'];
  return <>{labels.map((name,i)=>{
    const x=i%2*454+12,y=Math.floor(i/2)*255+16;
    return <g key={name} transform={`translate(${x} ${y})`}>
      <Panel w={442} h={242} fill={(group===0?['#dcf0df','#eef0d8','#f4e0bb','#e9edc5']:['#d5eff3','#dceee6','#e5f1f5','#e9e5d6'])[i]}/>
      {group===0?(i===2?<><Sun x={340} y={63}/><Cactus x={206} y={174} scale={.66}/></>:i===3?<>{[50,100,155,220,264,334,382].map((a,j)=><path key={a} d={`M${a} 170q-19 -35 -25 -51m25 51q2 -${36+j*5} 22 -${47+j*5}`} stroke={green} strokeWidth="5" fill="none"/>)}</>:<>{[84,185,292,363].slice(0,i===1?3:4).map((a,j)=><Tree key={a} x={a} y={172} scale={.58+j%2*.13} colour={i===1?'#a66f39':green}/>)}</>):
        i===0?<Fish x={205} y={105} scale={1.15}/>:i===1?<Lily x={220} y={97} scale={.85}/>:i===2?<path d="M55 163L141 63l29 45 43-77 123 132Z" fill="#9dc7d9" stroke="white" strokeWidth="6"/>:<><path d="M63 152q45 -100 124 -104 108 0 168 104Z" fill="#89887c"/><path d="M95 163h228" stroke="#71573e" strokeWidth="9"/><ellipse cx="225" cy="149" rx="27" ry="10" fill={ink}/>{[206,216,227,238].map(a=><path key={a} d={`M${a} 146 l-5 13`} stroke="#d2c4a4" strokeWidth="3"/>)}</>}
      <Label x={221} y={217}>{name}</Label>
    </g>;
  })}</>;
}
function PatchTable({complete,cue}:{complete:boolean;cue:number}) {
  return <><Panel fill="#edf5e8"/><Sun x={445} y={116}/><Tree x={723} y={201} scale={.85}/>
    <path d="M313 215h269 M596 215h251" stroke={soil} strokeWidth="12" strokeLinecap="round"/>
    <Label x={69} y={251} anchor="start" size={23}>Observation</Label><Label x={445} y={251}>Sunny patch</Label><Label x={723} y={251}>Shady patch</Label>
    {(complete?[['Light','12,000 lux','1,500 lux'],['Temperature','29 °C','23 °C'],['Soil appearance','Dry','Damp']]:[['Light meter','Same height','Same height'],['Thermometer','Same time','Same time'],['Soil check','Same method','Same method']]).map((row,i)=><g key={row[0]} opacity={complete&&cue===0&&i>0?.28:1}>
      <rect x="44" y={287+i*65} width="832" height="54" rx="12" fill={i%2?'#f8fcf3':'#dce9d6'}/>
      <Label x={69} y={323+i*65} anchor="start" size={23}>{row[0]}</Label><Label x={445} y={323+i*65} size={23}>{row[1]}</Label><Label x={723} y={323+i*65} size={23}>{row[2]}</Label>
    </g>)}
    <Label x={460} y={513} size={22} colour="#50705d">{complete?'Example measurements · illustrative data':'Keep the method the same in both patches'}</Label>
  </>;
}
function Roots({phase,cue,motion}:{phase:number;cue:number;motion:number}) {
  const travel=cue>0?motion:0;
  if(phase===1||phase===3) return <><Panel fill="#eff4df"/><rect x="24" y="287" width="435" height="162" fill="#91c9df"/><rect x="459" y="287" width="437" height="162" fill="#d3a37b"/>
    <rect x="24" y="397" width="435" height="52" fill="#a37957"/><Lily x={210} y={285} scale={1.03}/><Cactus x={598} y={287} scale={.98}/><Tree x={787} y={287} scale={.73} colour="#648252"/>
    <path d="M598 289v30l-71 18-45 28m116-46 40 17 62 33M787 289q-21 90 4 143m-4-111-45 40m45-41 62 35" fill="none" stroke="#75503d" strokeWidth="6"/>
    <Label x={210} y={484}>Water lily</Label><Label x={598} y={484}>Cactus</Label><Label x={787} y={484}>Mesquite</Label>
    {phase===3&&<><Drop x={598} y={181} colour="#b8eddf" scale={.6}/><Label x={600} y={65}>Water stored in stem</Label><Arrow x1={600} y1={81} x2={600} y2={144} colour={green}/></>}
  </>;
  return <><Panel fill="#eadbc7"/>{[0,1].map(i=><g key={i} transform={`translate(${i*449+34} 0)`}>
    <Label x={202} y={58}>{phase===2?(i?'Wide root network':'Narrow root network'):(i?'Dry soil':'Wet soil')}</Label>
    <rect x="0" y="94" width="403" height="342" rx="22" fill={i&&phase!==2?'#bf9977':'#a77755'}/>
    {Array.from({length:24},(_,j)=><ellipse key={j} cx={19+(j*67)%367} cy={113+(j*49)%299} rx={9+j%12} ry={7+j%9} fill="#e2ba8e" opacity=".65"/>)}
    {(phase===2||!i)&&Array.from({length:7},(_,j)=><Drop key={j} x={24+j*56} y={131+(j%3)*31+travel*49} scale={.42} colour="#9bdcf1"/>)}
    <path d={phase===2&&i?'M200 95v125q-112 -58 -172 24m172-24q108 -58 180 24':'M200 95v210q-20 26 -61 57m60-111q55 25 74 69m-73-99-46 47'} stroke="#f6dcaa" strokeWidth="9" fill="none" strokeLinecap="round"/>
    <path d="M168 208l-16 -9 m44 -16-18 -12 m20 103 19 -11 m24 9 12 -15" stroke="#f6dcaa" strokeWidth="3"/>
    {phase!==2&&!i&&<Arrow x1={90} y1={240} x2={156+travel*31} y2={238} colour="#a9e6ff"/>}
    <Label x={202} y={483} size={22}>{phase===2?(i?'More shallow area reached':'Less shallow area reached'):(i?'Less water available':'Water moves towards the root')}</Label>
  </g>)}</>;
}
function Oxygen({phase,cue,motion}:Omit<ArtProps,'lesson'>) {
  if(phase<=0) return <><Panel/><Leaf x={460} y={92} scale={1.27}/><Label x={460} y={163}>Inside a green plant</Label>
    {[['Photosynthesis','Light energy + carbon dioxide + water','Sugars + oxygen'],['Respiration','Sugars + oxygen','Energy released for life']].map((r,i)=><g key={r[0]} transform={`translate(${32+447*i} 0)`} opacity={cue===0&&i===0?.55:1}>
      <Panel y={205} w={408} h={283} fill={i?'#e3e0f2':'#d8ebce'}/><Label x={204} y={266} size={29}>{r[0]}</Label><Label x={204} y={326} size={21}>{r[1]}</Label><Arrow x1={204} y1={348} x2={204} y2={396}/><Label x={204} y={443}>{r[2]}</Label>
    </g>)}</>;
  if(phase===3) return <><Panel fill="#dceee7"/><rect x="20" y="356" width="880" height="165" fill="#a47c5e"/><rect x="20" y="325" width="880" height="47" fill="#81bbbd" opacity=".8"/>
    <Tree x={434} y={358} scale={1.55}/><path d="M438 362q-34 86 -204 104m204-104q57 87 236 90" stroke="#705847" strokeWidth="11" fill="none"/>
    {[185,235,283,630,684,739].map((x,i)=><path key={x} d={`M${x} 464q-2 -109 8 -${167+i%3*14}`} stroke="#665849" strokeWidth="10" strokeLinecap="round"/>)}
    <Arrow x1={742} y1={233} x2={741} y2={290} colour={blue}/><Label x={741} y={207}>Oxygen enters</Label><Label x={461} y={497} colour="#fff1db">Root network in wet mud</Label>
  </>;
  return <><Panel fill="#edf3e8"/>{[0,1].map(i=><g key={i} transform={`translate(${62+i*456} 0)`}><Label x={168} y={65}>{i?'Too much water':'Normally watered'}</Label>
    <rect x="11" y="126" width="313" height="321" rx="22" fill={i?'#9ed8e7':'#d4b297'} stroke="#789295" strokeWidth="6"/>
    {Array.from({length:31},(_,j)=><circle key={j} cx={30+j*67%277} cy={148+j*49%270} r={6+j%15} fill={i?'#a47d60':'#a37452'}/>)}
    {Array.from({length:8},(_,j)=><circle key={j} cx={41+j*71%261} cy={177+j*47%211-(i?motion*80:0)} r={6+j%5} fill={i?'#d6f1f5':'#f9f5df'} opacity={i&&cue>1?.17:1}/>)}
    <Label x={168} y={493}>{i?'Water takes up air spaces':'Air remains between grains'}</Label>
  </g>)}</>;
}
function Bars() {
  return <><Panel fill="#f1f4e7"/>{[[12,7,3],[3,11,6]].map((bars,i)=><g key={i} transform={`translate(${55+i*457} 0)`}>
    <Label x={175} y={59} size={28}>{i?'Bluebells':'Beech seedlings'}</Label><Label x={175} y={97} size={20}>Number of plants</Label>
    {[0,4,8,12,16].map(n=><g key={n}><path d={`M23 ${408-n*17}h330`} stroke="#abbcaf" strokeWidth="2"/><Label x={14} y={416-n*17} anchor="end" size={19}>{n}</Label></g>)}
    {bars.map((n,k)=><g key={k}><rect x={45+k*108} y={408-n*17} width="75" height={n*17} rx="3" fill={i?purple:green}/><Label x={83+k*108} y={397-n*17} size={20}>{n}</Label><Label x={83+k*108} y={445} size={19}>{['Near','Middle','Far'][k]}</Label></g>)}
  </g>)}<Label x={460} y={503}>Distance from tree · equal sample areas · practice data</Label></>;
}
function Light({phase,cue,motion}:Omit<ArtProps,'lesson'>) {
  if(phase===3) return <Bars/>;
  if(phase===2) return <><Panel/><g transform="translate(57 0)"><Label x={169} y={64}>Window observation</Label><rect x="9" y="106" width="88" height="149" fill="#c9e8ec" stroke={ink} strokeWidth="5"/><path d="M53 106v149 M9 179h88" stroke={ink} strokeWidth="4"/><Sun x={51} y={144} r={12}/><path d={`M193 392 Q193 290 ${193-(cue+motion)*11} 189`} stroke={green} strokeWidth="12" fill="none"/><Leaf x={193-(cue+motion)*11} y={188} scale={.65} angle={20}/><path d="M129 389h121l-22 64h-74Z" fill={soil}/></g>
    <g transform="translate(451 0)"><Label x={219} y={64}>Cover comparison</Label>{[0,1].map(i=><g key={i} transform={`translate(${i*196} 0)`}><path d="M20 402V237a77 77 0 0 1 154 0v165Z" fill={i?'#809194':'#c6e6e1'} opacity=".66" stroke="#527473" strokeWidth="6"/><path d="M97 398V302" stroke={green} strokeWidth="9"/><Leaf x={98} y={315} scale={.62}/><rect x="58" y="389" width="78" height="38" rx="7" fill={soil}/><Label x={97} y={473} size={21}>{i?'Shaded cover':'Clear cover'}</Label></g>)}</g></>;
  if(phase===1) return <><Panel fill="#eaf1db"/>{[0,1].map(i=><g key={i} transform={`translate(${i*449+25} 0)`}><Sun x={212} y={74} r={24}/>
    {[0,1,2,3,4].map((j)=><path key={j} d={`M${75+j*68} 126v${i&&j%2===0?235:75}`} stroke={gold} strokeWidth="7" opacity={cue>0?.84:.22}/>)}
    {[0,1,2,3,4].map((j)=><Leaf key={j} x={65+j*71} y={219+j%2*23} angle={i?j%2*36-18:-3} scale={i?.49:.95}/>)}
    <path d="M34 371h355" stroke={ink} strokeWidth="7"/><rect x={60+Math.min(cue,4)*66} y="348" width="42" height="22" rx="4" fill={blue}/><Label x={211} y={435}>{i?'Gaps between groups':'Overlapping leaves'}</Label><Label x={211} y={474} size={21}>Meter at matching positions</Label>
  </g>)}</>;
  return <><Panel fill="#e5efd6"/><Sun x={755} y={70} r={28}/>{[215,449,640,810].map((x,i)=><Tree key={x} x={x} y={460} scale={1.9+i%2*.32} colour={i%2?'#37755b':'#28654d'}/>)}<path d="M23 460h875" stroke={soil} strokeWidth="12"/><Leaf x={375} y={208} scale={.65} colour="#ca86b2"/><Arrow x1={191} y1={249} x2={344} y2={213}/><Label x={153} y={285}>Epiphyte</Label><Label x={786} y={133}>Canopy</Label><Label x={465} y={505}>Forest floor · much less light</Label></>;
}
function Minerals({phase,cue,motion}:Omit<ArtProps,'lesson'>) {
  if(phase<=0) return <><Panel fill="#e0efe6"/><Sun x={745} y={104}/><rect x="20" y="253" width="880" height="204" fill="#92cdde"/><rect x="20" y="399" width="880" height="58" fill="#aa8563"/>
    <Lily x={260} y={254} scale={1.27}/><g transform={`translate(656 ${cue>2?325:258}) scale(1 ${cue>1?.36:1})`}><ellipse rx="122" ry="37" fill={green}/></g><Label x={260} y={510}>Floating leaf and roots</Label><Label x={656} y={510}>Same disc, changed angle</Label></>;
  if(phase===1) return <><Panel/><Lily x={240} y={237} scale={1.38}/><Arrow x1={101} y1={365} x2={202} y2={362} colour={blue}/><Label x={237} y={456}>Dissolved minerals</Label>
    {[green,'#d9b451','#b47b52'].map((c,i)=><Leaf key={c} x={546+i*139} y={224} angle={-24} scale={1.24} colour={c}/>)}<Label x={674} y={331}>Leaf colour can give clues</Label><Label x={674} y={371} size={22}>Check water, light and minerals</Label></>;
  return <><Panel fill="#e9f0dc"/>
    <g transform="translate(241 273)"><path d="M-64 149Q-5 95 0 0" fill="none" stroke={green} strokeWidth="12"/><g transform={`rotate(${cue>=1?25+35*motion:-16})`}><path d="M0 0Q-102 -99 -172 -54Q-118 24 0 0Z" fill="#5a9d69"/><path d="M-42 -9l-10 -28m-36 19-19-29m-23 23-14-22" stroke="#e9eed2" strokeWidth="5"/></g><g transform={`rotate(${cue>=1?-25-35*motion:16})`}><path d="M0 0Q102 -99 172 -54Q118 24 0 0Z" fill="#3d8d63"/></g><ellipse cx="0" cy="-62" rx="11" ry="8" fill={cue<2?ink:gold}/></g>
    <g transform="translate(691 260)"><path d="M-92 -105Q1 -147 92 -105L65 118Q0 164 -60 118Z" fill="#66a675"/><ellipse cy="-105" rx="92" ry="21" fill="#295841"/><path d="M-63 54q63 -28 126 0l-10 65q-53 36 -106 0Z" fill="#92cbd0"/><circle cx={-33+motion*58} cy={cue>=2?39+48*motion:-125} r="10" fill={ink}/>{cue>=3&&[0,1,2].map(i=><circle key={i} cx={i*24-25} cy={76+i*10} r="6" fill={gold}/>)}</g>
    <Legend items={['Venus flytrap','Pitcher plant']}/>
  </>;
}
export function Plants(props:ArtProps) {
  const phase=Math.max(0,props.phase);
  const p={...props,phase};
  switch(props.lesson){
    case '1.1': return phase<2?<HabitatTiles group={phase}/>:<PatchTable complete={phase===3} cue={props.cue}/>;
    case '1.2': return <Roots {...p}/>;
    case '1.3': return <Oxygen {...p}/>;
    case '1.4': return <Light {...p}/>;
    case '1.5': return <Minerals {...p}/>;
    default: return <><Panel fill="#eaf0d9"/><rect x="22" y="283" width="437" height="139" rx="17" fill="#98cddd"/><rect x="460" y="283" width="438" height="139" rx="17" fill="#dcb389"/><Lily x={234} y={282}/><Cactus x={686} y={281}/><Label x={230} y={76}>Pond</Label><Label x={690} y={76}>Desert</Label>
      <Label x={460} y={490} size={27}>{['Feature → job → habitat','Use more than one clue','Water · oxygen · light · minerals'][Math.min(2,phase)]}</Label></>;
  }
}
