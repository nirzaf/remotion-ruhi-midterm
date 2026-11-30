# Science Explorer — The Wonderful World of Living Things

An animated Grade 1 Science educational revision video built with **Remotion**, **React**, and **TypeScript**, paired with an interactive browser preview studio, natural teacher voice narration, synchronized SRT subtitles, and standalone chapter compositions.

## Specifications

- **Resolution & Frame Rate**: 1920 × 1080 Full HD at 30 FPS
- **Curriculum**: Grade 1 Science — Unit 1: Living Things (8 Chapters, 35 Practice Questions, 5-Topic Special Revision Sequence, 9-Branch Animated Memory Map)
- **Pedagogical Flow**: Concept explanation → Animated visual demonstration → Question read aloud → Neutral thinking countdown (8–12s, starting strictly after narration finishes; correct answers never revealed early) → Answer reveal, animated proof & celebration.

## Interactive Preview

Start the interactive **Science Explorer Studio** (embedded `@remotion/player` + real-time config controls + 35-question bank + deliverables hub):

```bash
npm run dev
```

Open `http://localhost:3000`.

To launch the native **Remotion Studio** timeline editor:

```bash
npm run remotion:studio
```

## Audio & Subtitles Generation

Generate the soft instrumental background music WAV, non-startling reveal chime, natural female teacher narration clips via Gemini TTS (`gemini-3.8-flash-lite-tts`, voice `Kore`), measured WAV durations, narration script, and synchronized SRT subtitle file:

```bash
npm run audio:generate
```

Outputs:
- `public/audio/background-music.wav`
- `public/audio/chime-reveal.wav`
- `public/audio/narration/*.wav`
- `public/subtitles/science-explorer-living-things.srt`
- `public/deliverables/narration-script.txt`

## Customization

All Remotion compositions accept typed Zod-validated input props (`src/data/configSchema.ts`) and calculate durations dynamically via `calculateMetadata`:

- `narrationSpeed`: `0.75` – `1.3` (default `1.0`)
- `countdownSeconds`: `8` – `12` (default `10`)
- `musicVolume`: `0` – `0.4` (default `0.12`)
- `showSubtitles`: `true` | `false`
- `selectedChapter`: `"all" | "ch1" | ... | "ch8" | "revision" | "memory-map"`

Example CLI render with custom props:

```bash
npx remotion render src/remotion/index.ts ScienceExplorerVideo public/deliverables/science-explorer-living-things.mp4 --props='{"countdownSeconds":12,"musicVolume":0.10,"showSubtitles":true}'
```

## Rendering Deliverables

```bash
# 1. Render branded thumbnail and representative verification stills across chapters
npx tsx scripts/verify-and-render.ts stills

# 2. Render all 8 individual chapter MP4s
npx tsx scripts/verify-and-render.ts chapters

# 3. Render the complete full-length MP4 video
npm run render:full
```

Available Composition IDs in `src/remotion/Root.tsx`:
- `ScienceExplorerVideo` (Complete lesson)
- `Chapter1-LivingAndNonLiving`
- `Chapter2-HowPlantsGrow`
- `Chapter3-AnimalsGrowAndChange`
- `Chapter4-RobotsAliveDeadNonLiving`
- `Chapter5-WhatLivingPlantsCanDo`
- `Chapter6-BeanGrowingExperiment`
- `Chapter7-HowLivingThingsChange`
- `Chapter8-FlowersAndPlantParts`
- `SpecialRevision`
- `MemoryMapFinale`
- `VideoThumbnail` (1920×1080 PNG still)

## Grade 5 Science — First Term

The Grade 5 course is under **Grade5-Science** in Remotion Studio. It has three standalone units and a combined composition. See [the Grade 5 delivery folder](grade5-delivery/README.md) for editing, narration regeneration, export and source coverage.
