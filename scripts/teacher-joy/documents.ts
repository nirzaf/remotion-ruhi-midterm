import {mkdirSync,writeFileSync} from 'node:fs';
import {chapters, fps, items} from '../../src/teacher-joy/timeline';
import content from '../../src/teacher-joy/content.json';

const output = 'teacher-joy-delivery';
mkdirSync(output+'/parent',{recursive:true});
const rows = Object.values(items).map(item=>[
  item.id,item.source,item.template,item.prompt,item.accepted,'','','','',
]);
const csv = (row:string[])=>row.map(cell=>'"'+cell.replace(/"/g,'""')+'"').join(',');
writeFileSync(output+'/parent/Answer-Key-and-Observation.csv',[
  ['ID','Source','Template','Prompt','Accepted responses','Independent first attempt','Prompted attempt','Not assessed','Notes'],
  ...rows,
].map(csv).join('\n')+'\n');
const itemLines = Object.values(items).map(item=>{
  const unscored = item.template==='P'||item.id==='Q12';
  return '- **'+item.id+'** · '+item.prompt+' '+item.accepted+
    (unscored?' · Unscored modeled practice or preference.':'')+' · Source '+item.source;
});
writeFileSync(output+'/parent/Answer-Key.md',[
  '# Teacher Joy answer key',
  'E = exact teaching source. R = reconstructed. O = original exercise. W = worksheet adaptation.',
  'Q88 accepts any three of girl, dog, ball, and tree. Accept equivalent supported sentences in open-ended questions. Record capitalization, spacing and punctuation separately on editing tasks.',
  'Q82 uses park as a place. Discuss the sentence context if the learner identifies a different valid use of the word.',
  ...itemLines,
].join('\n\n')+'\n');
const illustrationUses = new Map<string,string[]>();
for(const item of Object.values(items)) for(const asset of item.pictures || []) {
  const uses=illustrationUses.get(asset) || [];
  uses.push(item.id);
  illustrationUses.set(asset,uses);
}
writeFileSync(output+'/asset-manifest.json',JSON.stringify([
  ...[...illustrationUses].map(([id,scenes])=>({
    id,path:'src/teacher-joy/Illustration.tsx',width:300,height:180,
    license:'Original illustration created for this production',
    description:id.replace(/-/g,' '),scenes,
  })),
  {id:'noto-sans',path:'public/teacher-joy/fonts/NotoSans.ttf',license:'SIL OFL 1.1',
   licensePath:'public/teacher-joy/fonts/OFL.txt',description:'Noto Sans variable font',scenes:['all']},
],null,2));
writeFileSync(output+'/asset-licenses.md',[
  '# Sources and licenses',
  '- Original React SVG illustrations in src/teacher-joy/Illustration.tsx.',
  '- Noto Sans from the Google Fonts repository. The SIL Open Font License ships with the font.',
  '- Kokoro v1.0 and af_heart used for local narration. The upstream model is Apache 2.0.',
  '- Whisper tiny.en alignment is generated locally using faster-whisper.',
  '- Lesson text is supplied in the Teacher Joy atomic production specification.',
].join('\n')+'\n');
const rain = chapters.find(c=>c.id==='E12')?.scenes.find(s=>s.id==='S3-Q05');
const rainStart = rain ? ' at '+(rain.from/fps).toFixed(1)+' seconds' : '';
writeFileSync(output+'/parent/Playback-Guide.md',[
  '# Teacher Joy parent guide',
  'Play one chapter at a time. Pause during the response window so the learner can finish saying, pointing, reading or writing.',
  'Record an independent first attempt before giving help. Use the prompted column if you read the prompt aloud or gave a cue. Mark skipped items as not assessed. The video does not record scores.',
  'For Q12, the example is visible for copying. For E14, let the learner read independently if possible and record any assistance.',
  'E12 revisits the question about what Tom gave the bird'+rainStart+'. Collect an independent response first if you want to preserve that assessment. The story is fiction. Avoid feeding wild birds bread.',
  'Use the [answer key](Answer-Key.md) and [observation sheet](Answer-Key-and-Observation.csv) before starting a chapter.',
  '## Chapters',
  ...content.episodes.map(c=>{
    const chapter=chapters.find(chapter=>chapter.id===c.id);
    const seconds=Math.round((chapter?.frames ?? 0)/fps);
    const runtime=chapter?' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'';
    return '- ['+c.id+' · '+c.title+'](../'+c.id+'.mp4)'+runtime+' · '+c.goal;
  }),
  'The [continuous master](../EnglishAdventureMaster.mp4) contains the same videos with chapter markers.',

].join('\n\n')+'\n');
const timeline=chapters.map(({id,title,frames,scenes})=>({id,title,frames,scenes:scenes.map(({item,...scene})=>({
  ...scene,questionId:item?.id,revealFrame:scene.phases.find(p=>p.kind==='reveal')?.from,
}))}));
writeFileSync(output+'/timeline.json',JSON.stringify(timeline,null,2));
