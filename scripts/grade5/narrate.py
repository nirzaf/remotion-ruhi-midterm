"""Generate local British English narration and sample-measured frame lengths."""
import json
import math
from pathlib import Path
import re
import sys
import wave

import numpy as np
from piper import PiperVoice, SynthesisConfig

root = Path(__file__).resolve().parents[2]
units = json.loads(Path(sys.argv[1]).read_text())
voice = PiperVoice.load(sys.argv[2])
rate = voice.config.sample_rate
samples_per_frame = rate / 30
config = SynthesisConfig(length_scale=float(sys.argv[3]) if len(sys.argv) > 3 else 1.80)
timings = {}

for unit in units:
    dest = root / "public" / "grade5" / "narration" / f"unit{unit['number']}.wav"
    sample_offset = frame_offset = word_count = narrated_frames = 0
    with wave.open(str(dest), "wb") as track:
        track.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        def write_frames(frames, samples=b""):
            global sample_offset, frame_offset
            frame_offset += frames
            end = round(frame_offset * samples_per_frame)
            pad = end - sample_offset - len(samples) // 2
            if pad < 0:
                raise ValueError("Narration exceeds allocated frames")
            track.writeframesraw(samples + b"\0\0" * pad)
            sample_offset = end

        for lesson in unit["lessons"]:
            for cue in lesson["cues"]:
                source = cue["text"]
                spoken = source.replace("Galápagos", "Galapagos")
                data = b"".join(chunk.audio_int16_bytes for chunk in voice.synthesize(spoken, config))
                samples = np.frombuffer(data, dtype=np.int16)
                if not samples.size:
                    raise ValueError(f"No narration for {cue['id']}")
                active = np.flatnonzero(np.abs(samples.astype(np.int32)) >= 140)
                if not active.size:
                    raise ValueError(f"Silent narration for {cue['id']}")
                start = max(0, int(active[0]) - round(rate * .04))
                end = int(active[-1]) + round(rate * .09)
                data = samples[start:end].tobytes()
                speech = math.ceil((len(data) // 2 + 1) / samples_per_frame)
                visible = max(speech, math.ceil(len(source) * 30 / 20))
                clip = visible + 5
                timings[cue["id"]] = [clip, speech]
                write_frames(clip, data)
                word_count += len(re.findall(r"\b[\w’'-]+\b", source))
                narrated_frames += speech
            write_frames(lesson["think"])
    print(f"Unit {unit['number']}: {frame_offset / 30:.2f}s; {word_count} words; "
          f"{word_count * 1800 / narrated_frames:.1f} words per minute", flush=True)
(root / "src" / "grade5" / "timings.json").write_text(json.dumps(timings, indent=0) + "\n")
