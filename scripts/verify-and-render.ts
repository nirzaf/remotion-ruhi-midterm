import fs from 'fs';
import path from 'path';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { DEFAULT_VIDEO_CONFIG, VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from '../src/data/configSchema';
import { CHAPTERS, QUESTIONS } from '../src/data/questionBank';
import {
  auditTimeline,
  buildTimeline,
  generateNarrationScriptText,
  generateSrtContent,
} from '../src/data/timeline';

const ROOT = process.cwd();
const DELIVERABLES_DIR = path.join(ROOT, 'public', 'deliverables');
const STILLS_DIR = path.join(DELIVERABLES_DIR, 'stills');
const CHAPTERS_DIR = path.join(DELIVERABLES_DIR, 'chapters');
const SUBTITLES_DIR = path.join(ROOT, 'public', 'subtitles');

for (const d of [DELIVERABLES_DIR, STILLS_DIR, CHAPTERS_DIR, SUBTITLES_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

async function main() {
  const mode = process.argv[2] ?? 'stills'; // 'audit' | 'stills' | 'chapters' | 'full' | 'all'
  console.log(`=== Science Explorer Verification & Render Pipeline (mode: ${mode}) ===`);

  // 1. Export deterministic text/data deliverables
  const timeline = buildTimeline(DEFAULT_VIDEO_CONFIG, 'all', VIDEO_FPS);
  const audit = auditTimeline(DEFAULT_VIDEO_CONFIG);

  fs.writeFileSync(
    path.join(SUBTITLES_DIR, 'science-explorer-living-things.srt'),
    generateSrtContent(timeline),
    'utf8'
  );
  fs.writeFileSync(
    path.join(DELIVERABLES_DIR, 'narration-script.txt'),
    generateNarrationScriptText(),
    'utf8'
  );
  fs.writeFileSync(
    path.join(DELIVERABLES_DIR, 'question-bank.json'),
    JSON.stringify({ chapters: CHAPTERS, questions: QUESTIONS }, null, 2),
    'utf8'
  );

  console.log(`Audit passed: ${audit.passed}`);
  console.log(
    `Questions: ${audit.totalQuestions}/35 | Missing: ${audit.missingQuestionIds.length} | Duplicates: ${audit.duplicateQuestionIds.length}`
  );
  console.log(
    `Duration: ${audit.durationMinutes} min (${audit.totalFrames} frames @ ${VIDEO_FPS}fps) | Audio clips: ${audit.generatedAudioCount}/${audit.totalAudioClips}`
  );

  const renderedStills: string[] = [];
  const renderedVideos: { id: string; file: string; sizeBytes: number }[] = [];

  if (mode !== 'audit') {
    console.log('Bundling Remotion project...');
    const serveUrl = await bundle({
      entryPoint: path.join(ROOT, 'src', 'remotion', 'index.ts'),
      publicDir: path.join(ROOT, 'public'),
    });

    // 2. Render Branded Thumbnail + Representative Verification Stills (Opening, Middle, Transition, Final)
    if (mode === 'stills' || mode === 'all') {
      const thumbComp = await selectComposition({
        serveUrl,
        id: 'VideoThumbnail',
      });
      const thumbOut = path.join(DELIVERABLES_DIR, 'thumbnail.png');
      await renderStill({
        composition: thumbComp,
        serveUrl,
        output: thumbOut,
        imageFormat: 'png',
      });
      renderedStills.push('thumbnail.png');

      const fullComp = await selectComposition({
        serveUrl,
        id: 'ScienceExplorerVideo',
        inputProps: { ...DEFAULT_VIDEO_CONFIG, scope: 'all' },
      });

      const q1Start = timeline.questionStartFrames[1] ?? 120;
      const q27Start = timeline.questionStartFrames[27] ?? Math.floor(timeline.totalFrames * 0.65);
      const q35Start = timeline.questionStartFrames[35] ?? Math.floor(timeline.totalFrames * 0.85);
      const mapStart = timeline.chapterStartFrames['memory-map'] ?? Math.floor(timeline.totalFrames * 0.92);

      const stillTargets = [
        { name: '01-opening-intro.png', frame: 36 },
        { name: '02-chapter1-title.png', frame: (timeline.chapterStartFrames['ch1'] ?? 300) + 30 },
        { name: '03-q1-thinking-hidden.png', frame: q1Start + 260 },
        { name: '04-q27-cotton-wool-reveal.png', frame: q27Start + 620 },
        { name: '05-q35-stem-labels-hidden.png', frame: q35Start + 250 },
        { name: '06-memory-map.png', frame: Math.min(timeline.totalFrames - 60, mapStart + 650) },
        { name: '07-final-completion.png', frame: Math.max(0, timeline.totalFrames - 45) },
      ];

      for (const target of stillTargets) {
        const clampedFrame = Math.max(0, Math.min(fullComp.durationInFrames - 1, target.frame));
        const outPath = path.join(STILLS_DIR, target.name);
        await renderStill({
          composition: fullComp,
          serveUrl,
          frame: clampedFrame,
          output: outPath,
          imageFormat: 'png',
        });
        renderedStills.push(`stills/${target.name}`);
        console.log(`Rendered still: ${target.name} (frame ${clampedFrame})`);
      }
    }

    // 3. Render Individual Chapter MP4s
    if (mode === 'chapters' || mode === 'all') {
      for (const ch of CHAPTERS) {
        const comp = await selectComposition({
          serveUrl,
          id: ch.compositionId,
          inputProps: { ...DEFAULT_VIDEO_CONFIG, selectedChapter: ch.id, scope: ch.id },
        });
        const outFile = path.join(CHAPTERS_DIR, `${ch.id}.mp4`);
        console.log(`Rendering ${ch.compositionId} (${comp.durationInFrames} frames)...`);
        await renderMedia({
          composition: comp,
          serveUrl,
          codec: 'h264',
          outputLocation: outFile,
          concurrency: 2,
          crf: 26,
          x264Preset: 'ultrafast',
        });
        const stat = fs.statSync(outFile);
        renderedVideos.push({ id: ch.compositionId, file: `chapters/${ch.id}.mp4`, sizeBytes: stat.size });
        console.log(`Completed ${ch.compositionId}: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
      }
    }

    // 4. Render Full Video MP4
    if (mode === 'full' || mode === 'all') {
      const fullComp = await selectComposition({
        serveUrl,
        id: 'ScienceExplorerVideo',
        inputProps: { ...DEFAULT_VIDEO_CONFIG, scope: 'all' },
      });
      const outFile = path.join(DELIVERABLES_DIR, 'science-explorer-living-things.mp4');
      console.log(`Rendering full ScienceExplorerVideo (${fullComp.durationInFrames} frames)...`);
      await renderMedia({
        composition: fullComp,
        serveUrl,
        codec: 'h264',
        outputLocation: outFile,
        concurrency: 2,
        crf: 26,
        x264Preset: 'ultrafast',
      });
      const stat = fs.statSync(outFile);
      renderedVideos.push({
        id: 'ScienceExplorerVideo',
        file: 'science-explorer-living-things.mp4',
        sizeBytes: stat.size,
      });
      console.log(`Completed full MP4: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    resolution: `${VIDEO_WIDTH}x${VIDEO_HEIGHT}`,
    fps: VIDEO_FPS,
    audit,
    renderedStills,
    renderedVideos,
  };

  fs.writeFileSync(
    path.join(DELIVERABLES_DIR, 'verification-report.json'),
    JSON.stringify(report, null, 2),
    'utf8'
  );

  const md = [
    '# Science Explorer — Verification Report',
    '',
    `- **Generated At**: ${report.generatedAt}`,
    `- **Resolution & FPS**: ${VIDEO_WIDTH}×${VIDEO_HEIGHT} @ ${VIDEO_FPS} FPS`,
    `- **Timeline Audit Passed**: ${audit.passed ? 'YES' : 'NO'}`,
    `- **Total Practice Questions Verified**: ${audit.totalQuestions} / 35 (Missing: ${audit.missingQuestionIds.length}, Duplicates: ${audit.duplicateQuestionIds.length})`,
    `- **Countdown Starts Strictly After Prompt Narration**: ${audit.countdownStartsAfterPrompt ? 'YES' : 'NO'}`,
    `- **Correct Answer Hidden During Thinking Period**: ${audit.answerHiddenDuringThinking ? 'YES' : 'NO'}`,
    `- **Total Video Duration**: ${audit.durationMinutes} minutes (${audit.totalFrames} frames)`,
    `- **Synchronized SRT Subtitle Cues**: ${audit.subtitleCount}`,
    `- **Generated Gemini TTS Audio Clips**: ${audit.generatedAudioCount} / ${audit.totalAudioClips}`,
    '',
    '## Rendered Verification Stills',
    ...(renderedStills.length > 0
      ? renderedStills.map((s) => `- \`public/deliverables/${s}\``)
      : ['- Run `npx tsx scripts/verify-and-render.ts stills` to render verification stills.']),
    '',
    '## Rendered MP4 Deliverables',
    ...(renderedVideos.length > 0
      ? renderedVideos.map(
          (v) =>
            `- \`public/deliverables/${v.file}\` (${(v.sizeBytes / 1024 / 1024).toFixed(2)} MB)`
        )
      : ['- Run `npx tsx scripts/verify-and-render.ts all` or `npm run render:full` to export MP4s.']),
  ].join('\n');

  fs.writeFileSync(path.join(ROOT, 'VERIFICATION_REPORT.md'), md, 'utf8');
  console.log('Wrote VERIFICATION_REPORT.md and public/deliverables/verification-report.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
