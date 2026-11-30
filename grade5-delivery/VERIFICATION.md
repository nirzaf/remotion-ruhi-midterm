# Grade 5 Science verification

All four MP4s use 1920 × 1080 video at 30 fps, H.264 video and mono AAC audio. Runtime includes the understanding checks.

| Video | Runtime | Video frames | Subtitle cues | Quiet checks |
| --- | ---: | ---: | ---: | ---: |
| Plant Adaptations | 15:40.633 | 28,219 | 154 | 6 |
| Living Things in Danger | 14:00.367 | 25,211 | 131 | 5 |
| Diet and Digestion | 17:19.967 | 31,199 | 169 | 6 |
| Units 1–3 combined | 47:00.967 | 84,629 | 454 | 17 |

## Checks and observed results

- TypeScript check and Vite production build passed. Vite reported warnings about the existing config's `__dirname` usage and bundle size.
- A 90-frame native Remotion render exercised the local WAV playback through `@remotion/media`. The resulting file had 1080p video and an audible AAC track.
- Extracted frames from all 17 lessons in the final MP4s, inspected question screens and checked the combined unit transitions at 15:40.633 and 29:41.000. The revised table, corridor labels and sediment layers were readable in the exports. No clipping was observed in the sampled captions.
- Checked SRT text and cue times against the narration script and the measured waveform lengths. Measured speaking rates were 119.0, 119.1 and 116.1 words per minute across Units 1–3. The nine-second thinking intervals matched the source timeline, and the interior of each interval was silent in the decoded exports.
- FFprobe confirmed frame counts, frame rate, size, codec and audio duration. FFmpeg decoded every video and audio stream through to the end with error checking enabled. Detailed results are in [verification.json](verification.json).
- Reviewed scientific explanations and model limitations against the available sources. The two school PDFs and workbook photographs were unavailable. The beech and bluebell charts and label comparison use marked practice data. See the [source coverage matrix](SOURCE_COVERAGE.md).

## Commands

From the project root, with Chrome, FFmpeg and FFprobe available:

```bash
bun run lint
bun run build
bun run grade5:documents
bun run grade5:render
bun run grade5:verify
```

For new exports, set `GRADE5_EXPORT_ID` to the batch ID printed by the renderer before running `grade5:verify`. See the [delivery index](README.md) for rendering units separately and joining them. The verification run used FFmpeg 9.0.2 and FFprobe 7.1. The MP4s include captions burned into the picture. The four SRT files are supplied separately.
