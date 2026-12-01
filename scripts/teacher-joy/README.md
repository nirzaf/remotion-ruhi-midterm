# Teacher Joy · Class 1 English Adventure

The 14 chapters and 156 activities live in `src/teacher-joy/content.json`. The chapter list, stories, and verbatim scripts come from the supplied atomic production specification. The content import extracts the teaching tables without importing the private learner profile.

## Local preview and delivery

Use `bun run teacher-joy:preview` to render a 10-second 540p smoke test. The clip is saved to `teacher-joy-delivery/preview/TeacherJoy_E01_smoke.mp4`. Use Remotion Studio to inspect a different lesson or move the preview frame range to the part you changed.

Local playback needs narration assets. Install the repository dependencies with Bun and prepare the Kokoro model and local WAVs if they are missing. The narration script accepts `TEACHER_JOY_MODELS_DIR`, and on Windows the default model location is `%LOCALAPPDATA%/TeacherJoyModels`. Install the required Python packages from the render workflow. Windows also needs the Visual C++ runtime.

After checking the short clip, commit and push to main. GitHub Actions generates the full Teacher Joy package for that commit, including narration, Whisper captions, all 14 chapter MP4s, and the continuous master. Download the verified package from that run in the Actions tab. The artifact, master MP4, and matching master subtitles use the course name, short commit SHA, run ID, and attempt number. Per-chapter files retain E01 through E14 inside each artifact.

## OpenAI narration

Set `OPENAI_API_KEY` in the ignored local `.env` file. With the workflow's Python dependencies installed, run `python scripts/teacher-joy/narrate-openai.py --preview`, then `bun run teacher-joy:preview:openai`. The preview generates only the first chapter's opening and demo cues. It leaves the complete narration catalog intact.

The production workflow uses GPT-4o mini TTS with the Marin voice when its repository secret `OPENAI_API_KEY` is available. Otherwise it uses Kokoro. The playback pace is set to 1.1× in `src/teacher-joy/presentation.json`. Narration tempo is pitch-preserving, and captions follow the new clip timings.

## Production sources

- Curriculum text and ordering come from the user-provided Teacher Joy production specification. Source codes distinguish exact transcript items, reconstructions, new exercises, and worksheet adaptations.
- Illustrations are original React SVGs in `src/teacher-joy/Illustration.tsx`.
- Noto Sans is bundled with its SIL Open Font License under `public/teacher-joy/fonts`.
- The offline narration fallback uses Kokoro 82M ONNX, voice `af_heart`. The render reads locally generated PCM. `narrate-vertex.py` can generate a separate Gemini catalog with working Vertex AI capacity and `gcloud` authentication.
- Spoken captions are timed against measured WAV clips. Whisper provides a separate word-timing manifest. The burned captions and SRTs use the authored speech text.
