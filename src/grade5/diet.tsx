import {Arrow, Drop, DotSet, Label, Leaf, Legend, Panel, Sun, blue, coral, gold, green, ink, purple, type ArtProps} from './art';

function Meal({phase,cue,motion}:ArtProps) {
  const on = phase===0 ? 5 : Math.min(5,cue+1);
  return <><Panel fill="#ece8f4"/><circle cx="489" cy="263" r="209" fill="#f6f7ee" stroke="#c9c3d9" strokeWidth="12"/><circle cx="489" cy="263" r="174" fill="none" stroke="#e1dcea" strokeWidth="4"/>
    {on>=1&&<g transform={`translate(410 ${198+(1-motion)*8})`}><ellipse rx="71" ry="61" fill="#f0dcae"/>{Array.from({length:30},(_,i)=><ellipse key={i} cx={Math.cos(i*2.4)*(i+15)} cy={Math.sin(i*2.4)*(i+9)} rx="12" ry="3" fill="#fff1cf" transform={`rotate(${i*14})`}/>)}</g>}
    {on>=2&&<g transform="translate(547 179)"><ellipse rx="59" ry="53" fill={phase===2?'#8d665a':'#c69254'}/>{Array.from({length:18},(_,i)=><circle key={i} cx={Math.cos(i*2.4)*(i+17)} cy={Math.sin(i*2.4)*(i+12)} r="7" fill={phase===2?'#bd8b78':'#9e643a'}/>)}</g>}
    {on>=3&&<g transform="translate(488 311)">{[0,1,2,3,4].map(i=><Leaf key={i} x={-62+i*27} y={i%2*24} angle={i*28} scale={.69}/>)}
      {[0,1,2].map(i=><circle key={i} cx={-58+i*57} cy={38-i%2*19} r={15+i*2} fill={coral}/>)}</g>}
    {on>=4&&<><ellipse cx="546" cy="371" rx="47" ry="29" fill="#9a83b0"/><ellipse cx="546" cy="362" rx="36" ry="17" fill="#fffef8"/><Label x={672} y={411} size={20}>Yoghurt</Label></>}
    {on>=5&&<><rect x="746" y="166" width="81" height="127" rx="13" fill="#bee7ef" stroke="#6f9cab" strokeWidth="5"/><Drop x={786} y={232} scale={.62}/><Label x={786} y={333} size={24}>Water</Label></>}
    <Label x={137} y={180} size={20}>Rice</Label><Arrow x1={162} y1={186} x2={320} y2={197}/>
    {on>=2&&<><Label x={757} y={93} size={21}>{phase===2?'Beans or fish':'Lentils'}</Label><Arrow x1={722} y1={110} x2={614} y2={155}/></>}
    {on>=3&&<><Label x={139} y={367} size={21}>Vegetables</Label><Arrow x1={204} y1={354} x2={367} y2={333}/></>}
    <Label x={460} y={509} size={23}>Foods can contribute to several parts of a balanced diet</Label>
  </>;
}
function Fuel({phase,cue,motion}:ArtProps) {
  if (phase===1||phase===2) {
    const spread=phase===2&&cue>=2?motion:0;
    const rows=phase===2&&cue>=3?[10]:phase===2&&cue>=2?[3,3,4]:[10];
    return <><Panel fill="#eee9f6"/><Label x={460} y={82} size={30}>Starch is a chain of sugar units</Label>
      {rows.map((n,j)=><g key={j} transform={`translate(${rows.length===1?151:70+j*276} ${250+(j===1?31:0)})`}>
        {Array.from({length:n},(_,i)=><g key={i} transform={`translate(${i*(rows.length===1?66:60)} ${rows.length===1&&cue>=3?((i%2)*2-1)*spread*54:0})`}>
          {i>0&&!(phase===2&&cue>=3)&&<path d="M-54 0h42" stroke="#938bb6" strokeWidth="10"/>}
          <circle r="24" fill={i%2?'#ac9acb':purple}/><circle cx="-6" cy="-7" r="5" fill="#ded6ed"/></g>)}
      </g>)}
      <Label x={460} y={415} size={25}>{phase===2?'Paper circle model · one circle represents one sugar unit':'Digestion breaks chains into small sugars'}</Label>
    </>;
  }
  const foods=[['Carbohydrates','Rice · bread · potatoes','Supply energy'],['Proteins','Fish · eggs · lentils','Growth and repair'],['Fats','Oil · nuts · avocado','Energy store · insulation']];
  return <><Panel fill="#eee8f4"/>{foods.map(([title,food,job],i)=><g key={title} transform={`translate(${27+i*298} 0)`} opacity={phase===0&&i>cue?.51:1}><Panel w={275} y={109} h={322} fill={['#f4e3bb','#d9ecdb','#e3ddf4'][i]}/><DotSet x={110} y={172} colour={[gold,green,purple][i]}/><Label x={138} y={281} size={27}>{title}</Label><Label x={138} y={323} size={20}>{food}</Label><Label x={138} y={386} size={21}>{job}</Label></g>)}</>;
}
function Nutrients({phase,cue}:ArtProps) {
  const rows=phase===0?[['Vitamin A','Carrots','Supports vision'],['Vitamin C','Oranges or peppers','Keeps skin and gums healthy'],['Vitamin D','Oily fish','Helps absorb calcium']]:phase===1?[['Calcium','Yoghurt or soft fish bones','Strong bones and teeth'],['Iron','Lentils or meat','Helps blood carry oxygen']]:phase===2?[['Fibre','Whole grains and plants','Helps waste move'],['Water','Drinks and foods','Helps keep stool softer']]:[['Label A','4 g fibre per 100 g','Practice label'],['Label B','8 g fibre per 100 g','Practice label']];
  return <><Panel fill="#eeebf5"/><rect x="36" y="53" width="848" height="67" rx="15" fill={purple}/>
    <Label x={154} y={95} colour="white" size={23}>Component</Label><Label x={431} y={95} colour="white" size={23}>Example</Label><Label x={722} y={95} colour="white" size={23}>Why it matters</Label>
    {rows.map(([title,food,job],i)=><g key={title} opacity={i>cue?.52:1}><rect x="36" y={139+i*100} width="848" height="83" rx="15" fill={i%2?'#e0d9f0':'#faf6f5'}/><Label x={154} y={189+i*100} size={24}>{title}</Label><Label x={431} y={189+i*100} size={23}>{food}</Label><Label x={722} y={189+i*100} size={21}>{job}</Label></g>)}
    <Label x={460} y={486} size={23}>{phase===3?'Use the same mass when comparing labels':'The same food can supply several nutrients'}</Label></>;
}
function Routine({phase,cue}:ArtProps) {
  const items=[['Morning','Varied breakfast'],['School break','Move and drink'],['After school','Play in a cooler place'],['Evening','Relax and sleep']];
  return <><Panel fill="#ebe6f4"/><path d="M109 282H818" stroke={purple} strokeWidth="7"/>
    {items.map(([time,action],i)=><g key={time} transform={`translate(${108+i*235} 0)`} opacity={(phase===0&&i>cue)||(phase===1&&i!==3)?.55:1}>
      {i===0?<Sun x={0} y={165} r={24}/>:i===1?<Drop x={0} y={165}/>:i===2?<path d="M-44 180l34-48 23 24 18-13 28 37Z" fill={green}/>:<path d="M17 121a38 38 0 1 0 16 70a43 43 0 0 1-16-70" fill={purple}/>}
      <circle cy="282" r="15" fill={purple} stroke="white" strokeWidth="5"/><Label x={0} y={358} size={23}>{time}</Label><Label x={0} y={399} size={19}>{action}</Label>
    </g>)}<Label x={460} y={486} size={23}>Observe the whole day</Label></>;
}
const organLabels=[['Mouth',168,119,394,115],['Oesophagus',177,199,421,183],['Stomach',743,242,526,238],['Small intestine',740,339,510,339],['Large intestine',181,389,355,381],['Anus',680,481,464,457]] as const;
const organPath="M382 112 Q419 113 423 137 L429 212 Q441 233 483 234 Q536 237 518 268 Q501 289 473 285 Q434 287 434 315 Q438 346 501 326 Q527 316 527 346 Q520 365 445 343 Q390 332 388 364 Q389 394 468 375 Q504 369 516 387 Q510 408 453 402 Q405 398 365 399 L354 308 Q358 283 399 287 L537 288 Q569 292 568 324 L560 403 Q552 425 488 421 L469 421 L468 460";
function Digestive({phase,cue,motion}:ArtProps) {
  const node=[[398,112],[425,157],[491,238],[502,337],[463,447]][Math.min(4,phase)];
  const y=phase===1?node[1]+(cue+motion)*13:node[1];
  return <><Panel fill="#eee9f5"/>
    <path d="M385 170Q355 153 367 107Q379 66 429 66Q479 67 484 110Q487 146 458 167L462 187Q596 199 629 258L642 505H299L307 263Q312 221 385 194Z" fill="#ded2dc"/>
    <path d="M435 140L432 204" fill="none" stroke={phase===1?coral:'#c68c96'} strokeWidth="22" strokeLinecap="round"/>
    <path d="M444 209Q469 197 486 208Q512 211 519 194Q540 216 530 257Q519 288 470 278Q440 271 443 245Z" fill={phase===2?coral:'#bd829b'}/>
    <path d="M540 300H390Q354 300 354 329V389Q354 419 382 419H545Q567 419 567 389V324Q567 300 540 300M529 419h-49q-17 0-16 25v16" stroke={phase===4?coral:'#906b99'} strokeWidth="23" strokeLinecap="round" fill="none"/>
    <path d="M425 328q21 14 70 3t28 23q-25 10-63-2t-69 2q-20 19 13 26t72-5q44-8 48 16" stroke={phase===3?coral:'#d493a1'} strokeWidth="16" fill="none" strokeLinecap="round"/>
    <ellipse cx="400" cy="113" rx="34" ry="10" fill={phase===0?coral:'#bd829b'}/>
    <path d={organPath} fill="none" stroke="#fdf7ed" strokeOpacity=".58" strokeDasharray="2 8" strokeWidth="4" strokeLinecap="round"/>
    {organLabels.map(([name,x,ly,tx,ty])=><g key={name}><path d={`M${x<300?x+96:x-102} ${ly-7} L${tx} ${ty}`} fill="none" stroke="#6b5b83" strokeWidth="2"/><Label x={x} y={ly} size={23}>{name}</Label></g>)}
    {phase===3&&[0,1,2,3].map(i=><circle key={i} cx={484+i*18+motion*36} cy={321+i*18} r="5" fill={blue}/>)}
    {phase===4&&<><Drop x={350} y={341} scale={.45}/><Drop x={369} y={328} scale={.32}/></>}
    <circle cx={node[0]+(phase===2?motion*16:0)} cy={y} r="13" fill={gold} stroke="#fff4d2" strokeWidth="3"/>
    <Label x={460} y={518} size={21}>Food stays in the gut · absorbed material crosses the wall</Label>
  </>;
}
function Models({phase,cue,motion,...rest}:ArtProps) {
  if(phase>=5) return <Digestive {...rest} phase={Math.min(4,Math.max(0,cue-1))} cue={cue} motion={motion}/>;
  if(phase===0) return <><Panel fill="#eee7f2"/><rect x="171" y="159" width="573" height="224" rx="44" fill="#d9e6ef" fillOpacity=".62" stroke="#8b9fab" strokeWidth="5"/><path d="M188 183h544" stroke={blue} strokeWidth="6"/>
    {cue<1?<circle cx="455" cy="279" r="63" fill="#c28b52"/>:Array.from({length:26},(_,i)=><rect key={i} x={359+i*67%198} y={227+i*49%105} width={8+i%4*5} height={8+i%3*5} rx="3" fill="#be8751" transform={`rotate(${i*12} ${359+i*67%198} ${227+i*49%105})`}/>)}
    <g transform={`translate(${561-motion*56} ${123+motion*64}) rotate(23)`}><rect x="-8" y="-88" width="16" height="117" rx="7" fill="#77838e"/><ellipse cy="31" rx="28" ry="42" fill="#77838e"/></g>
    <Label x={460} y={465}>{cue<1?'Before: whole biscuit':'After: smaller pieces with more exposed surface'}</Label></>;
  if(phase===1) {
    const x=Math.min(704,249+Math.max(0,cue-1)*87+motion*87);
    return <><Panel fill="#eee7f2"/><Label x={460} y={91}>Flexible tube held sideways</Label>
      <path d={`M104 196H${x-118}q37 0 50 42q28 -42 69 -42H816v106H${x}q-38 0-68 -35q-12 35 -49 35H104Z`} fill="#e4b0c2" stroke="#935f88" strokeWidth="5"/>
      <circle cx={x+19} cy="250" r="32" fill={gold}/><Arrow x1={x-65} y1={159} x2={x-65} y2={223}/><Arrow x1={x-65} y1={337} x2={x-65} y2={283}/><Label x={460} y={449}>Squeeze behind the model bolus · leave space ahead</Label></>;
  }
  return <><Panel fill="#eee7f2"/>
    <path d="M105 410H813l-35 62H142Z" fill="#bfc7da" stroke="#7c819e" strokeWidth="5"/>
    {phase===2?<><path d={`M291 133h335l${-10-motion*23} 257h${-313+motion*47}Z`} fill="#e1edf0" stroke="#7898a6" strokeWidth="6"/><path d="M301 153h315" stroke={blue} strokeWidth="7"/>
      <path d={`M312 317q78 ${-25-motion*26} 145 0q69 ${23-motion*30} 141 -8l-8 57H321Z`} fill={cue<2?'#eac165':'#d9a366'}/><DotSet x={428} y={299} colour="#a87e5f"/><Label x={460} y={85}>Sealed bag: gently mash and mix</Label></>:
      phase===3?<><path d="M347 144h223q-12 172-95 246q-34 15 -62 -17q-64 -77 -66 -229Z" fill="#e6d7bc" stroke="#8d756f" strokeWidth="6"/><path d="M364 271q85 32 185 7q-25 63-74 112q-34 15 -62 -17q-33 -39 -49 -102Z" fill="#bc8b66"/>
        {cue>0&&[0,1,2].map(i=><Drop key={i} x={405+i*53} y={373+i*14+motion*27} scale={.4} colour="#c38f64"/>)}<Label x={460} y={85}>Stocking: liquid collects in the tray</Label></>:
      <><path d="M348 191h229l-32 202H381Z" fill="#edf0f3" stroke="#877796" strokeWidth="6"/><path d="M376 292h179l-14 95H391Z" fill="#b48b64"/><Arrow x1={640} y1={210} x2={647} y2={375}/><Label x={460} y={85}>Cup and opening: model the exit of waste</Label></>}
    <Label x={460} y={516} size={21}>Model materials · discard after the demonstration</Label>
  </>;
}
export function Diet(props:ArtProps) {
  const p={...props,phase:Math.max(0,props.phase)};
  switch(props.lesson){
    case '3.1': return <Meal {...p}/>;
    case '3.2': return <Fuel {...p}/>;
    case '3.3': return <Nutrients {...p}/>;
    case '3.4': return <Routine {...p}/>;
    case '3.5': return <Digestive {...p}/>;
    default: return <Models {...p}/>;
  }
}
