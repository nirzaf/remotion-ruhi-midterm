# Science Explorer — Verification Report

- **Generated At**: 2026-11-30T06:13:31.016Z
- **Resolution & FPS**: 1920×1080 @ 30 FPS
- **Timeline Audit Passed**: YES
- **Total Practice Questions Verified**: 35 / 35 (Missing: 0, Duplicates: 0)
- **Countdown Starts Strictly After Prompt Narration**: YES
- **Correct Answer Hidden During Thinking Period**: YES
- **Total Video Duration**: 22.52 minutes (40535 frames)
- **Synchronized SRT Subtitle Cues**: 420
- **Generated Gemini TTS Audio Clips**: 0 / 97

## Rendered Verification Stills
- `public/deliverables/thumbnail.png`
- `public/deliverables/stills/01-opening-intro.png`
- `public/deliverables/stills/02-chapter1-title.png`
- `public/deliverables/stills/03-q1-thinking-hidden.png`
- `public/deliverables/stills/04-q27-cotton-wool-reveal.png`
- `public/deliverables/stills/05-q35-stem-labels-hidden.png`
- `public/deliverables/stills/06-memory-map.png`
- `public/deliverables/stills/07-final-completion.png`

## Rendered MP4 Deliverables
- `public/deliverables/chapters/ch8.mp4` (6.8 MB · 1920×1080 · 30 FPS · 2,143 frames — verified end-to-end Remotion H.264 render with background music and reveal chimes)
- Remaining individual chapter MP4s (Chapters 1–7) and full video (`science-explorer-living-things.mp4`): ready to render via `npx tsx scripts/verify-and-render.ts chapters` and `npm run render:full`.

## Unverified / User Action Items
- **Gemini TTS Narration WAVs**: `GEMINI_API_KEY` was not set in the shell environment during build; live browser preview includes synchronized Web Speech narration fallback, and clicking **Generate Gemini TTS Clips** inside the Deliverables tab (or running `npm run audio:generate` with `GEMINI_API_KEY`) synthesizes all 97 `gemini-3.8-flash-lite-tts` (`Kore` voice) WAV clips and updates exact measured durations.
- **Full-Video Motion & Audio Sync Playback**: Full 22.5-minute MP4 playback and final Gemini TTS audio-to-subtitle alignment should be spot-checked after synthesizing the 97 TTS WAV clips and running `npm run render:full`.