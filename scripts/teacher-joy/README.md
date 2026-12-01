# Teacher Joy · Class 1 English Adventure

The 14 chapters and 156 activities live in `src/teacher-joy/content.json`. The chapter list, stories, and verbatim scripts come from the supplied atomic production specification. The content import extracts the teaching tables without importing the private learner profile.

## Build

1. Install the repository dependencies with the pinned Bun workflow. All Remotion packages use 4.0.547.
2. Create a Python 3.12 virtual environment and install `kokoro-onnx==0.6.1`, `onnxruntime==1.23.2`, `soundfile`, `scipy`, `faster-whisper`, and `imageio-ffmpeg`.
3. Place the official Kokoro v1.0 ONNX model and voice bank in `%LOCALAPPDATA%/TeacherJoyModels` as `kokoro.onnx` and `voices.bin`. Run `python scripts/teacher-joy/narrate.py` with the environment from step 2. On Windows, install the Visual C++ runtime or point `TEACHER_JOY_DLL_DIR` at its x64 DLL directory.
4. Run `python scripts/teacher-joy/align.py` for local Whisper alignment. Set `TEACHER_JOY_WHISPER_MODEL=base.en` for a refinement pass. Export chapter and master WebVTT with `bun scripts/teacher-joy/word-captions.ts`. Unmatched words remain in phrase-level captions.
5. Run `bun scripts/teacher-joy/check.ts --all`, `bun run teacher-joy:documents`, and `bun run teacher-joy:render`. The export script supports `TEACHER_JOY_FFMPEG`, `TEACHER_JOY_FFPROBE`, and `TEACHER_JOY_CHROME` when those executables are external. On this Windows setup, `scripts/teacher-joy/render-as-ready.ps1` uses the isolated Python environment's FFmpeg and renders each chapter once the narration is ready.
6. Preview with `bun run teacher-joy:studio`. Chapter compositions use frame-exact phases. The export uses Remotion PNGs at each visual change and emits frame-matched 1080p30 H.264/AAC with BT.709 metadata.

Generated output is in `teacher-joy-delivery`. The `parent` folder contains the answer key and observation sheet. The `work` folder contains intermediary PNG frames, mix WAVs and render metadata. Render intermediates and local narration WAVs are ignored by Git.

## GitHub Actions

Each push to main starts the Render Teacher Joy workflow and renders from that commit. The workflow regenerates Kokoro narration and Whisper captions, verifies all 14 chapter videos and the master, and uploads the videos, captions, thumbnails, and verification files as a workflow artifact. It also supports manual runs from the Actions tab.

## Production sources

- Curriculum text and ordering come from the user-provided Teacher Joy production specification. Source codes distinguish exact transcript items, reconstructions, new exercises, and worksheet adaptations.
- Illustrations are original React SVGs in `src/teacher-joy/Illustration.tsx`.
- Noto Sans is bundled with its SIL Open Font License under `public/teacher-joy/fonts`.
- The delivered narration uses Kokoro 82M ONNX, voice `af_heart`. The render reads locally generated PCM. `narrate-vertex.py` can generate a separate Gemini catalog with working Vertex AI capacity and `gcloud` authentication.
- Spoken captions are timed against measured WAV clips. Whisper provides a separate word-timing manifest. The burned captions and SRTs use the authored speech text.
