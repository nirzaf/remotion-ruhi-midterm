import {writeFileSync} from 'node:fs';
import {units, cuesFor, THINK_FRAMES} from '../../src/grade5/content';
writeFileSync(process.argv[2], JSON.stringify(units.map((unit, index) => ({
  number: index + 1,
  lessons: unit.lessons.map(lesson => ({cues: cuesFor(lesson), think: THINK_FRAMES})),
}))));
