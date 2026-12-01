import React from 'react';

function Person({pose = 'stand', x = 0, shirt = '#E1AE52'}: {pose?:string;x?:number;shirt?:string}) {
  const seated = ['eat','read','sit','bench','swing'].includes(pose);
  return <g transform={'translate('+x+' 0) '+(pose==='sleep'?'rotate(-90 145 122)':'')}>
    <path d={seated?'M140 111l12 31 36 2m-38-13l-25 11-10 23':pose==='walk'||pose==='jump'?'M150 122l-28 28-17 8m47-36l25 28 19-10':'M144 119l-9 43m22-43l12 43'} stroke="#334A62" strokeWidth="11" fill="none" strokeLinecap="round"/>
    <path d="M134 87q14-7 31 0l8 41h-47z" fill={shirt}/>
    <path d={pose==='jump'?'M135 93l-22-24m50 24l21-24':'M135 93l-19 16 10 7m37-23l19 15 15-9'} stroke="#B47451" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <circle cx="150" cy="63" r="24" fill="#C58964"/>
    <path d="M125 62a25 25 0 0 1 49-4q-19 0-27-11-6 13-22 15" fill="#493129"/>
    <path d="M141 65h1m15 0h1" stroke="#172D43" strokeWidth="4" strokeLinecap="round"/>
    <path d="M145 74q5 5 10 0" fill="none" stroke="#713F34" strokeWidth="2"/>
  </g>;
}

function Tree({x=0}: {x?:number}) {
  return <g transform={'translate('+x+' 0)'}><path d="M83 59h17v105H83z" fill="#8C5E3D"/><path d="M55 99q-23-8-14-31 5-13 22-18 8-24 30-23 24-1 32 21 24 3 26 22 6 26-20 31z" fill="#5C9767"/></g>;
}

function Animal({kind, x=0}: {kind:string;x?:number}) {
  const color = kind==='cheetah'?'#E4AB54':kind==='cat'||kind==='cat-sleep'?'#BD7B59':kind==='rabbit'?'#E0DED9':'#987050';
  const sleeping = kind==='cat-sleep';
  return <g transform={'translate('+x+' 0)'}>
    <path d={sleeping?"M112 124Q71 111 82 86":"M107 103Q70 86 82 69"} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"/>
    <ellipse cx="139" cy={sleeping?130:115} rx="49" ry={sleeping?22:29} fill={color}/>
    {!sleeping && <path d="M106 124l-9 31m26-31-3 31m39-28 8 27m13-30 9 30" stroke={color} strokeWidth="10" strokeLinecap="round"/>}
    {kind==='rabbit' ? <path d="M161 88q-12-54 1-60 12 1 15 54m2 0q5-50 17-45 8 8-4 51" fill={color}/> :
      <path d="M155 88l3-25 19 15 17-15 4 27" fill={color} transform={sleeping?"translate(0 23)":undefined}/>}
    <circle cx={180} cy={sleeping?122:100} r="25" fill={color}/>
    <ellipse cx="201" cy={sleeping?128:106} rx="13" ry="8" fill="#886147"/>
    <path d={sleeping?'M175 121q5 6 10 0':'M185 95h1'} stroke="#172D43" strokeWidth="4" fill="none" strokeLinecap="round"/>
    {kind==='cheetah' && [[106,104],[128,119],[142,102],[158,119],[177,111],[169,88]].map(([cx,cy])=><circle key={cx} cx={cx} cy={cy} r="4" fill="#574032"/>)}
  </g>;
}

function ObjectArt({id}: {id:string}) {
  switch(id) {
    case 'apple': return <><path d="M149 73q-42-29-53 18-8 48 29 59 13 5 25-3 13 8 26 3 37-11 29-59-11-47-56-18" fill="#BE4F53"/><path d="M151 77q1-34 12-38m-10 18q-21-20-38-9 7 16 38 14" stroke="#467B51" strokeWidth="7" fill="#70A074"/></>;
    case 'grapes': return <><path d="M151 57q0-24 14-30m-14 22q-17-16-34-11l7 13z" fill="#5C9767" stroke="#5C9767" strokeWidth="5"/>{[[126,67],[152,65],[179,69],[134,96],[163,96],[148,122],[151,144]].map(([cx,cy])=><circle key={cy+cx} cx={cx} cy={cy} r="18" fill="#7962A0" stroke="#574676" strokeWidth="2"/>)}</>;
    case 'hat': return <><path d="M91 111q0-58 54-58 50 0 60 58z" fill="#4D79AD"/><path d="M83 112h121l27 13q-2 16-39 15l-98-13z" fill="#335D8B"/></>;
    case 'igloo': return <><path d="M73 141a76 76 0 0 1 152 0z" fill="#C4E2EF" stroke="#6596AA" strokeWidth="4"/><path d="M132 140v-24a21 21 0 0 1 42 0v24z" fill="#42667C"/><path d="M95 91h109m-123 23h49m48 0h42m-68-48v24m-27 1v22m45-22v22" stroke="#82B1C4" strokeWidth="4"/></>;
    case 'sun': return <><circle cx="150" cy="96" r="39" fill="#ECB841"/>{Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+45*i+' 150 96)'} d="M150 41V24" stroke="#DA932A" strokeWidth="7" strokeLinecap="round"/>)}</>;
    case 'boat': return <><path d="M148 35v87m0-87L96 113h52m4-67 47 64h-47" fill="#D37358" stroke="#885354" strokeWidth="4"/><path d="M76 124h147l-31 30h-91z" fill="#477D9B"/><path d="M63 161q20-7 40 0t40 0 40 0 40 0" fill="none" stroke="#86B8CA" strokeWidth="5"/></>;
    case 'fish': return <><path d="M88 99l-32-26v53z" fill="#5F91AC"/><ellipse cx="139" cy="99" rx="54" ry="34" fill="#75ABC1"/><path d="M140 68l-18-23-20 28" fill="#5F91AC"/><circle cx="170" cy="92" r="5" fill="#172D43"/></>;
    case 'frog': return <><ellipse cx="150" cy="131" rx="62" ry="19" fill="#609768"/><ellipse cx="150" cy="107" rx="51" ry="37" fill="#77A774"/><circle cx="123" cy="76" r="19" fill="#77A774"/><circle cx="177" cy="76" r="19" fill="#77A774"/><path d="M122 76h1m54 0h1m-45 37q17 12 34 0" fill="none" stroke="#203A3A" strokeWidth="5" strokeLinecap="round"/></>;
    case 'snail': return <><path d="M72 138h133q34-9 28-46l-9-20m-3 23-18-15" fill="none" stroke="#69977A" strokeWidth="15" strokeLinecap="round"/><circle cx="131" cy="99" r="43" fill="#CD945F"/><path d="M153 116c-32 23-53-18-33-30 15-10 32 7 19 15" fill="none" stroke="#966445" strokeWidth="6"/></>;
    case 'elephant': return <><ellipse cx="127" cy="108" rx="61" ry="44" fill="#94A5B1"/><path d="M93 129v35m32-33v33m38-35v35" stroke="#8296A4" strokeWidth="13" strokeLinecap="round"/><circle cx="183" cy="99" r="38" fill="#94A5B1"/><ellipse cx="156" cy="103" rx="28" ry="36" fill="#AAB9C2"/><path d="M205 109v28q1 18 21 8" fill="none" stroke="#94A5B1" strokeWidth="17" strokeLinecap="round"/><circle cx="194" cy="92" r="4" fill="#172D43"/></>;
    case 'monkey': return <><path d="M114 136q-77 4-55-44 11-15 22 0" fill="none" stroke="#956749" strokeWidth="9" strokeLinecap="round"/><ellipse cx="147" cy="132" rx="39" ry="28" fill="#956749"/><circle cx="150" cy="76" r="40" fill="#956749"/><circle cx="111" cy="75" r="15" fill="#B98965"/><circle cx="188" cy="75" r="15" fill="#B98965"/><ellipse cx="150" cy="82" rx="29" ry="25" fill="#D4A784"/><path d="M139 77h1m22 0h1m-21 13q8 7 16 0" stroke="#4E352B" strokeWidth="4" strokeLinecap="round" fill="none"/></>;
    case 'butterfly': return <><path d="M150 107q-57-80-79-49-26 40 52 60-70 11-42 41 26 19 69-31 43 50 69 31 28-30-42-41 78-20 52-60-22-31-79 49" fill="#609CCA" stroke="#426D99" strokeWidth="4"/><path d="M150 94v53m0-53-13-21m13 21 13-21" stroke="#2C4662" strokeWidth="5" strokeLinecap="round"/></>;
    case 'bird': case 'bird-tree': return <>{id==='bird-tree'&&<Tree x={-20}/>}<g transform={id==='bird-tree'?'translate(34 -13)':undefined}><path d="M122 116l-40-21 13 37z" fill="#587892"/><ellipse cx="142" cy="111" rx="44" ry="29" fill="#658DA7"/><circle cx="173" cy="91" r="23" fill="#658DA7"/><path d="M193 89l18 8-17 6" fill="#C68B36"/><circle cx="179" cy="87" r="4" fill="#182E40"/></g></>;
    case 'rope': return <path d="M82 108q24 47 68 40 53-9 59-72 2-21-20-16-28 6-46 44-20 40-51 23" fill="none" stroke="#9A693F" strokeWidth="8" strokeLinecap="round"/>;
    case 'pillow': return <path d="M82 63q67 12 135 0-10 36 0 78-66-13-135 0 13-41 0-78z" fill="#BCCBDF" stroke="#758BA9" strokeWidth="4"/>;
    default: return null;
  }
}

function RunningDog() {
  return <>
    <path d="M64 140h-17m22-26H52m10 42H42" stroke="#96A9A0" strokeWidth="4" strokeLinecap="round"/>
    <path d="M44 168q4-14 9 0m174 0q4-14 9 0m5 0q4-11 9 0" fill="none" stroke="#6A946F" strokeWidth="4"/>
    <path d="M108 105q-30-8-39-30" fill="none" stroke="#8F6244" strokeWidth="11" strokeLinecap="round"/>
    <path d="M120 117l-27 19-20 1m54-14-13 25-18 9m64-36 28 3 21 18m-36-22 19-12 18 10"
      fill="none" stroke="#8F6244" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
    <ellipse cx="144" cy="106" rx="50" ry="25" transform="rotate(-8 144 106)" fill="#AA7654"/>
    <circle cx="186" cy="82" r="25" fill="#B1825F"/>
    <path d="M173 64q-20-4-30 16 12 12 36-1" fill="#77513B"/>
    <ellipse cx="206" cy="86" rx="16" ry="9" fill="#CAA685"/>
    <circle cx="197" cy="78" r="4" fill="#172D43"/>
    <circle cx="219" cy="84" r="5" fill="#51413A"/>
    <path d="M200 92q8 6 15 1" fill="none" stroke="#694638" strokeWidth="2" strokeLinecap="round"/>
  </>;
}

export function Illustration({id}: {id:string}) {
  const animal = ['cat','cat-sleep','dog','cheetah','rabbit'].includes(id);
  const person = /^(boy|girl|child|umbrella)/.test(id);
  return <svg width="285" height="171" viewBox="0 0 300 180" aria-hidden="true">
    <path d="M36 168h226" stroke="#D4DCE2" strokeWidth="3" strokeLinecap="round"/>
    {animal && <Animal kind={id}/>}
    {id==='dog-run' && <RunningDog/>}
    {id==='garden' && <><Tree/><Animal kind="dog" x={48}/><circle cx="58" cy="149" r="17" fill="#BC5055"/></>}
    {person && id!=='children-ball' && <Person pose={id.split('-')[1]} shirt={id.startsWith('girl')?'#8DB0A3':undefined}/>}
    {id==='children-ball' && <><Person pose="walk" x={-60}/><Person pose="walk" x={54} shirt="#8DB0A3"/><circle cx="151" cy="153" r="13" fill="#EEE6DB" stroke="#34546B" strokeWidth="5"/></>}
    {id==='girl-ball' && <circle cx="200" cy="108" r="19" fill="#BB5355"/>}
    {id==='boy-read' && <><Tree x={-35}/><path d="M111 106l24 5 20-7v17l-20 8-24-6z" fill="#F8F4DF" stroke="#647A91" strokeWidth="3"/></>}
    {id==='boy-eat' && <><ellipse cx="198" cy="116" rx="35" ry="8" fill="#ABBED1"/><ellipse cx="198" cy="111" rx="15" ry="6" fill="#BD8055"/></>}
    {id==='boy-kite' && <><path d="M192 101l38-61" stroke="#536B87" strokeWidth="3"/><path d="M230 15l22 25-22 27-22-27z" fill="#A2638A"/></>}
    {id==='boy-bench' && <path d="M111 126h90m-86 13h84m-80 0v24m74-24v24" stroke="#805B44" strokeWidth="6" fill="none"/>}
    {id==='girl-swing' && <><path d="M135 25v114m35-114v114m-41 3h50" stroke="#805B44" strokeWidth="5" fill="none"/></>}
    {id==='child-skip' && <path d="M113 106q-45 43 29 52 62 6 56-53" fill="none" stroke="#9A693F" strokeWidth="5"/>}
    {id==='umbrella' && <path d="M187 110V38m-57 12a57 57 0 0 1 114 0z" stroke="#96594F" strokeWidth="5" fill="#D28A73"/>}
    <ObjectArt id={id}/>
  </svg>;
}
