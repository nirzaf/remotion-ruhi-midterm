# Grade 5 Science — First Term

The three standalone films and combined course are exported here. Each film uses built-in English captions, and the matching SRT can also be loaded separately.

| Lesson | Video | Narration | Subtitles |
| --- | --- | --- | --- |
| Plant Adaptations | [MP4](Unit01_Plant_Adaptations.mp4) | [Script](narration/Unit01_Plant_Adaptations.md) | [SRT](subtitles/Unit01_Plant_Adaptations.srt) |
| Living Things in Danger | [MP4](Unit02_Living_Things_in_Danger.mp4) | [Script](narration/Unit02_Living_Things_in_Danger.md) | [SRT](subtitles/Unit02_Living_Things_in_Danger.srt) |
| Diet and Digestion | [MP4](Unit03_Diet_and_Digestion.mp4) | [Script](narration/Unit03_Diet_and_Digestion.md) | [SRT](subtitles/Unit03_Diet_and_Digestion.srt) |
| Units 1–3 combined | [MP4](Grade5_Science_FirstTerm_Units1-3.mp4) | [Script](narration/Grade5_Science_FirstTerm_Units1-3.md) | [SRT](subtitles/Grade5_Science_FirstTerm_Units1-3.srt) |

See the [storyboard](STORYBOARD.md) and [verification report](VERIFICATION.md). The parent-only answer guide is supplied separately.

## Edit the course

From the project root, run `bun install` and `bun run remotion:studio`. Open the **Grade5-Science** folder in Remotion Studio. The four course compositions share the editable lesson text in `src/grade5/content.ts`, the SVG components in `src/grade5/`, and the local voice tracks in `public/grade5/narration/`.

Narration was produced locally with Piper’s synthetic en-GB Cori (medium) voice. The supplied WAVs and measured timings are enough to render. To regenerate after editing narration, install `piper-tts` in Python and download the matching [voice model and configuration](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/cori/medium). Keep both together and give the configuration the same basename as the ONNX file plus `.json`. The recorded audio contains no student or workbook data.

```bash
bun scripts/grade5/narrate.ts /tmp/grade5-cues.json
python scripts/grade5/narrate.py /tmp/grade5-cues.json /path/to/en_GB-cori-medium.onnx
bun run grade5:documents
bun run grade5:render
```

FFmpeg and FFprobe need to be on PATH. Set `FFMPEG` and `FFPROBE` to use a known local installation and `CHROME_BIN` to use a local Chrome executable. All export images come from Remotion at 1920 × 1080. The export command samples the discrete teaching animations at the frames where the SVG or caption changes and holds each image for its original frame count. The final MP4s use 30 fps, H.264 video and AAC audio.

For a continuous native Remotion render, pass one of the following IDs to `bunx remotion render src/remotion/index.ts <composition-id> <output.mp4>`.

- `Unit01-Plant-Adaptations`
- `Unit02-Living-Things-in-Danger`
- `Unit03-Diet-and-Digestion`
- `Grade5-Science-FirstTerm-Units1-3`

Source coverage and gaps are recorded in [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md). The source list includes any material that must be rechecked when the school PDFs and workbook photos become available.
