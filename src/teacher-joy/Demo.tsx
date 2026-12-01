import React from 'react';
import {Illustration} from './Illustration';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const letters = (start: number, end: number) => alphabet.slice(start,end).map(l=>l+' '+l.toLowerCase()).join('    ');
type Beat = {text?:string; picture?:string};

const beats: Record<string, Beat[]> = {
  E01:[{picture:'child-walk'},{text:'walk'},{text:'I  /  can  /  walk  /  .'},{picture:'child-sleep'},{text:'sleep'}],
  E02:[{text:'Capital and small letters'},...[[0,5],[5,10],[10,15],[15,20],[20,26]].map(([a,b])=>({text:letters(a,b)})),{text:'C c'},{text:'F f    G g    H h'},{text:'F f    G g    H h'}],
  E03:[{text:'leaf'},{text:'leaf  →  l'},{text:'L'},{text:'L l'},{text:'top'},{text:'top  →  t'}],
  E04:[{text:'a   e   i   o   u'},{text:'A a    E e    I i    O o    U u'}],
  E05:[{text:'Naming words'},{text:'person   •   animal   •   place   •   thing'}],
  E06:[{text:'Action words'},{text:'walk    walks    walking'}],
  E07:[{text:'Who?   +   What happens?'},{text:'A capital letter   •   spaces   •   a full stop'}],
  E08:[{picture:'boy-bench'},{picture:'boy-bench',text:'The boy sits on a bench.'}],
  E09:[{text:'A bird has a nest.'}],
  E13:[{text:'Ⅱ'},{text:'Try it first.'},{text:'Check when you are ready.'}],
};
export function Demo({episode,index, narration}: {episode:string;index:number;narration:string}) {
  const sequence = beats[episode] || [];
  const beat = sequence[Math.min(index,sequence.length-1)];
  return <div style={{display:'grid',gap:22,justifyItems:'center'}}>
    {beat?.picture && <div style={{transform:'scale(1.35)',margin:'24px 0'}}><Illustration id={beat.picture}/></div>}
    {beat?.text && beat.text!==narration && <div style={{fontSize:70,fontWeight:700,color:'#236E77'}}>{beat.text}</div>}
    <div style={{fontSize:44,lineHeight:1.2}}>{narration}</div>
  </div>;
}
