import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {chapters, pacedFrames, items, masterFrames, stories} from '../../src/teacher-joy/timeline';
import {visualRuns} from '../../src/teacher-joy/Course';

const all = process.argv.includes('--all');
if (all) assert.equal(chapters.length,14);
assert.equal(Object.keys(items).length,156);
assert.deepEqual(Object.values(stories).map(lines=>lines.length),[5,6,7,6]);
assert.deepEqual(items.Q91.options,['A. B b','B. G g','C. M m']);
assert.deepEqual(items.Q92.options,['A. S s','B. O o','C. Q q']);
assert.deepEqual(items.Q93.options,['A. Milk','B. Fish','C. Apples']);
assert.deepEqual(items.Q94.options,['A. rabbit','B. carrot','C. eats']);
assert.equal(items.Q93.display,'Sam has a little cat. The cat likes fish. It sleeps under the bed.');
assert.equal(items['WB-27'].display,'b   o   e   h\na   f   k   t\ni   j   m   u');
assert.deepEqual(Array.from({length:94},(_,index)=>'Q'+String(index+1).padStart(2,'0')),
  Object.keys(items).filter(id=>/^Q\d\d$/.test(id)));
const seen = new Set<string>();
const checked = new Set<string>();
for (const chapter of chapters) {
  let from = 0;
  for (const scene of chapter.scenes) {
    assert.equal(scene.from,from);
    const phases = scene.phases;
    let phaseFrom = 0;
    for (const phase of phases) {
      assert.equal(phase.from,phaseFrom);
      assert(phase.frames>0);
      phaseFrom += phase.frames;
      let end = 0;
      for (const cue of phase.cues) {
        assert(cue.from>=end);
        end=cue.from+cue.frames;
        assert(end<=phase.frames,'Clip extends beyond '+scene.id+' '+phase.kind);
        if (!checked.has(cue.path)) {
          const file=readFileSync('public/'+cue.path);
          assert.equal(createHash('sha256').update(file).digest('hex'),cue.sha256);
          checked.add(cue.path);
        }
      }
      if (phase.kind==='response') assert.equal(phase.cues.length,0);
    }
    assert.equal(phaseFrom,scene.frames);
    if (scene.item) {
      assert(!seen.has(scene.id),scene.id);
      seen.add(scene.id);
      assert.deepEqual(phases.map(p=>p.kind),['setup','prompt','response','bridge','reveal','hold','transition']);
      const response = phases[2];
      assert(response.frames>=pacedFrames({V:7,C:12,J:14,W:20,P:7}[scene.item.template]));
      if (scene.item.story && scene.item.evidence) {
        assert(scene.item.evidence.every(line=>stories[scene.item!.story!].includes(line)),scene.id);
      }
    }
    if (scene.id==='S4-READ') assert.equal(phases.find(p=>p.kind==='silent-read')?.frames,pacedFrames(35));
    from+=scene.frames;
  }
  assert.equal(from,chapter.frames);
  assert.equal(visualRuns(chapter).reduce((sum,run)=>sum+run.frames,0),chapter.frames);
}
if (all) assert.equal(seen.size,156);
console.log(chapters.length+' chapters, '+seen.size+' activities, '+checked.size+' narration clips, '+masterFrames+' frames checked');
