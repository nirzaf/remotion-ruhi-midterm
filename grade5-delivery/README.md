# Grade 5 Science — First Term

The first published edition includes three standalone films and the combined course. Each film uses built-in English captions, and the matching SRT can also be loaded separately.

| Lesson | Video | Narration | Subtitles |
| --- | --- | --- | --- |
| Plant Adaptations | [MP4](https://github.com/nirzaf/remotion-ruhi-midterm/releases/download/grade5-first-term-v1.0.0/Unit01_Plant_Adaptations.mp4) | [Script](narration/Unit01_Plant_Adaptations.md) | [SRT](subtitles/Unit01_Plant_Adaptations.srt) |
| Living Things in Danger | [MP4](https://github.com/nirzaf/remotion-ruhi-midterm/releases/download/grade5-first-term-v1.0.0/Unit02_Living_Things_in_Danger.mp4) | [Script](narration/Unit02_Living_Things_in_Danger.md) | [SRT](subtitles/Unit02_Living_Things_in_Danger.srt) |
| Diet and Digestion | [MP4](https://github.com/nirzaf/remotion-ruhi-midterm/releases/download/grade5-first-term-v1.0.0/Unit03_Diet_and_Digestion.mp4) | [Script](narration/Unit03_Diet_and_Digestion.md) | [SRT](subtitles/Unit03_Diet_and_Digestion.srt) |
| Units 1–3 combined | [MP4](https://github.com/nirzaf/remotion-ruhi-midterm/releases/download/grade5-first-term-v1.0.0/Grade5_Science_FirstTerm_Units1-3.mp4) | [Script](narration/Grade5_Science_FirstTerm_Units1-3.md) | [SRT](subtitles/Grade5_Science_FirstTerm_Units1-3.srt) |

See the [storyboard](STORYBOARD.md) and [verification report](VERIFICATION.md). The parent-only answer guide is supplied separately.

## Edit the course

From the project root, run `bun install` and `bun run remotion:studio`. Open the **Grade5-Science** folder in Remotion Studio. The four course compositions share the editable lesson text in `src/grade5/content.ts`, the SVG components in `src/grade5/`, and the local voice tracks in `public/grade5/narration/`.

The first release used Piper’s British English Cori voice. To regenerate the course narration with Vertex AI, install the Google Cloud CLI and sign in. Use a Google Cloud project with Vertex AI enabled and permission to call the model. The script uses Google’s Gemini 3.8 Flash TTS with the upbeat Puck voice and a joyful, encouraging British English delivery by default and measures each clip to refresh the captions and thinking pauses.

```bash
gcloud auth login
export GOOGLE_CLOUD_PROJECT=your-project-id
bun run grade5:narrate:vertex --preview /tmp/grade5-vertex-preview.wav
bun run grade5:narrate:vertex
bun run grade5:documents
bun run grade5:render
```

The preview leaves the course narration intact. A complete generation replaces the three narration tracks and their timing data after all clips are ready. Set `VERTEX_TTS_VOICE` to choose another prebuilt voice. FFmpeg is used if the generated narration needs a pace adjustment.

Each render creates a new batch under `grade5-delivery/exports/<batch-id>/`. The filename keeps the lesson title and adds a UTC timestamp and random suffix, for example `Unit01_Plant_Adaptations_20261130T142300Z_a1b2c3d4.mp4`. Keep the printed batch ID to verify the new files.

```bash
GRADE5_EXPORT_ID="your-printed-batch-id" bun run grade5:verify
```

To render units separately, set one unused batch ID for the group and reuse it when joining.

```bash
export GRADE5_EXPORT_ID=plant-adaptations-revision-01
bun run grade5:render 1
bun run grade5:render 2 3
bun run grade5:render --join
bun run grade5:verify
```

FFmpeg and FFprobe need to be on PATH. Set `FFMPEG` and `FFPROBE` to use a known local installation and `CHROME_BIN` to use a local Chrome executable. All export images come from Remotion at 1920 × 1080. The export command samples the discrete teaching animations at the frames where the SVG or caption changes and holds each image for its original frame count. The final MP4s use 30 fps, H.264 video and AAC audio.

For a continuous native Remotion render, pass one of the following IDs to `bunx remotion render src/remotion/index.ts <composition-id> <output.mp4>` and choose a fresh output filename.

- `Unit01-Plant-Adaptations`
- `Unit02-Living-Things-in-Danger`
- `Unit03-Diet-and-Digestion`
- `Grade5-Science-FirstTerm-Units1-3`

Source coverage and gaps are recorded in [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md). The source list includes any material that must be rechecked when the school PDFs and workbook photos become available.
