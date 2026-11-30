import type {ReactNode} from 'react';

export type ArtProps = {lesson: string; phase: number; cue: number; motion: number};
export const ink = '#20322f';
export const green = '#338167';
export const blue = '#2085a6';
export const purple = '#6555a5';
export const coral = '#ce674f';
export const gold = '#e4ab48';
export const soil = '#b77d58';

export function Label({x, y, children, size = 25, colour = ink, anchor = 'middle'}: {
  x:number; y:number; children:ReactNode; size?:number; colour?:string; anchor?: 'middle'|'start'|'end';
}) {
  return <text x={x} y={y} textAnchor={anchor} fill={colour} fontSize={size} fontWeight={700}>{children}</text>;
}
export function Panel({x=0, y=0, w=920, h=546, fill='#edf4ee'}: {x?:number;y?:number;w?:number;h?:number;fill?:string}) {
  return <rect x={x} y={y} width={w} height={h} rx="27" fill={fill}/>;
}
export function Arrow({x1,y1,x2,y2,colour=ink}: {x1:number;y1:number;x2:number;y2:number;colour?:string}) {
  const angle = Math.atan2(y2-y1,x2-x1)*180/Math.PI;
  return <g stroke={colour} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x1} ${y1} L${x2} ${y2}`}/>
    <path d="M-15 -9 L0 0 L-15 9" transform={`translate(${x2} ${y2}) rotate(${angle})`}/>
  </g>;
}
export function Drop({x,y,scale=1,colour=blue}: {x:number;y:number;scale?:number;colour?:string}) {
  return <path d="M0 -24 C8 -12 17 0 17 9 A17 17 0 0 1 -17 9 C-17 0 -8 -12 0 -24Z" fill={colour} transform={`translate(${x} ${y}) scale(${scale})`}/>;
}
export function Sun({x,y,r=33}: {x:number;y:number;r?:number}) {
  return <g fill={gold} stroke={gold} strokeWidth="4" strokeLinecap="round">
    <circle cx={x} cy={y} r={r} stroke="none"/>
    {Array.from({length:8},(_,i) => <line key={i} x1={x} x2={x} y1={y-r-8} y2={y-r-19} transform={`rotate(${i*45} ${x} ${y})`}/>)}
  </g>;
}
export function Tree({x,y,scale=1,colour=green,stump=false}: {x:number;y:number;scale?:number;colour?:string;stump?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d={stump?'M-12 0 L-9 -25 H11 L13 0Z':'M-14 0 L-9 -102 L13 -101 L16 0Z'} fill="#825741"/>
    {!stump&&<path d="M-60 -70 Q-87 -104 -51 -127 Q-52 -168 -10 -166 Q18 -191 45 -153 Q84 -148 75 -109 Q107 -71 52 -66Z" fill={colour}/>}
  </g>;
}
export function Leaf({x,y,angle=0,scale=1,colour=green}: {x:number;y:number;angle?:number;scale?:number;colour?:string}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}><path d="M-45 0 Q0 -56 51 -12 Q15 40 -45 0" fill={colour}/>
    <path d="M-47 1Q-6 -7 31 -11" stroke="#eef4d9" strokeWidth="3" fill="none"/></g>;
}
export function Fish({x,y,scale=1,bone=false}: {x:number;y:number;scale?:number;bone?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {bone ? <g stroke="#fff3cf" strokeWidth="5" fill="none" strokeLinecap="round"><path d="M-46 0 Q-29 -31 -13 0 Q-29 29 -46 0 M-14 0H66 M51 0L72 -16V16Z"/>{[0,12,24,36].map(i=><path key={i} d={`M${i} -17 l8 17 l-8 16`}/>)}</g>
      : <><path d="M-57 0Q-23 -51 40 -7L71 -29V29L40 7Q-21 47 -57 0Z" fill={blue}/><circle cx="-36" cy="-4" r="5" fill="#f7fbef"/></>}
  </g>;
}
export function Cactus({x,y,scale=1}: {x:number;y:number;scale?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 0V-178 M0 -87Q-62 -82 -62 -133 M0 -68Q58 -65 58 -104" stroke="#2d8065" strokeWidth="28" strokeLinecap="round" fill="none"/>
    <path d="M0 -9V-175" stroke="#88c797" strokeWidth="5" strokeLinecap="round"/>
    {[-157,-133,-108,-83,-57,-34].map(n=><path key={n} d={`M16 ${n} l9 -4 M-16 ${n+5} l-8 -4`} stroke={ink} strokeWidth="2"/>)}
    <circle cy="-183" r="11" fill="#dc7c9e"/>
  </g>;
}
export function Lily({x,y,scale=1}: {x:number;y:number;scale?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 18 Q-21 53 7 101" fill="none" stroke={green} strokeWidth="7"/>
    <path d="M18 -8 C95 -55 129 16 74 26 C-15 54 -114 23 -91 -7 C-74 -30 -23 -30 18 -8 L-12 12Z" fill={green}/>
    <g transform="translate(33 -18)" fill="#d17f9e"><path d="M-39 0Q-37 -24 0 -13Q36 -26 39 0Q12 20 0 14Q-15 20 -39 0Z"/><path d="M0 10Q-35 -16 -5 -39Q22 -27 0 10Z" fill="#edacc2"/><circle cy="5" r="7" fill={gold}/></g>
    <path d="M8 100q-25 12 -27 29 M7 100q2 17 -2 34 M7 100q24 13 23 26" stroke="#815f43" strokeWidth="4" fill="none"/>
  </g>;
}
export function DotSet({x,y,count=6,colour=gold}: {x:number;y:number;count?:number;colour?:string}) {
  return <g fill={colour}>{Array.from({length:count},(_,i)=><circle key={i} cx={x+i%3*27} cy={y+Math.floor(i/3)*28} r="8"/>)}</g>;
}
export function Legend({items,y=500}: {items:string[];y?:number}) {
  return <g>{items.map((item,i)=><Label key={item} x={(i+.5)*920/items.length} y={y} size={24}>{item}</Label>)}</g>;
}
