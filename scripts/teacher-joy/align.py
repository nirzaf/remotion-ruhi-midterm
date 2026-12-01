"""Recover word time ranges from the local narration with Whisper."""
import json
import os
import re
import time
from difflib import SequenceMatcher
from pathlib import Path

dll_dir = os.environ.get("TEACHER_JOY_DLL_DIR")
dll_handle = os.add_dll_directory(dll_dir) if dll_dir else None

from faster_whisper import WhisperModel
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[2]
catalog = ROOT / "src/teacher-joy/audio.json"
output = ROOT / "teacher-joy-delivery/word-timings.json"
output.parent.mkdir(exist_ok=True)
model_name = os.getenv("TEACHER_JOY_WHISPER_MODEL","tiny.en")
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=2)
results = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
def normalize(s):
    return re.sub(r"[^\w]", "", s.casefold())

while True:
    try:
        clips = json.loads(catalog.read_text(encoding="utf-8-sig"))
    except (FileNotFoundError, json.JSONDecodeError):
        time.sleep(3)
        continue
    def needs_alignment(key, clip):
        previous = results.get(key)
        return (not previous or previous["sha256"] != clip["sha256"] or
                (model_name != "tiny.en" and any(word is None for word in previous["words"])))
    pending = [(key,clip) for key,clip in clips.items() if needs_alignment(key,clip)]
    while pending:
        batch = []
        audio = []
        cursor = 0
        while pending and (not batch or cursor + pending[0][1]["seconds"] < 26):
            key, clip = pending.pop(0)
            samples, sample_rate = sf.read(ROOT / "public" / clip["path"], dtype="float32")
            if sample_rate != 48000:
                raise ValueError("Expected 48 kHz narration")
            audio.append(resample_poly(samples,1,3))
            audio.append(np.zeros(8000,dtype=np.float32))
            batch.append((key,clip,cursor))
            cursor += len(audio[-2])/16000+0.5
        segments, _ = model.transcribe(np.concatenate(audio),
            language="en", word_timestamps=True, beam_size=1, condition_on_previous_text=False)
        recognized = [word for segment in segments for word in segment.words if normalize(word.word)]
        for key,clip,start in batch:
            words = [w for w in recognized if start <= (w.start+w.end)/2 < start+clip["seconds"]+0.2]
            expected = clip["text"].split()
            aligned = [None] * len(expected)
            matcher = SequenceMatcher(None, list(map(normalize, expected)), [normalize(w.word) for w in words], autojunk=False)
            for a,b,size in matcher.get_matching_blocks():
                for pos in range(size):
                    word = words[b+pos]
                    aligned[a+pos] = dict(text=expected[a+pos],start=max(0,word.start-start),
                                          end=min(clip["seconds"],word.end-start))
            previous = results.get(key)
            prior_words = previous["words"] if previous and previous["sha256"] == clip["sha256"] else []
            if None not in aligned or not prior_words or aligned.count(None) < prior_words.count(None):
                results[key] = dict(sha256=clip["sha256"], words=aligned,
                                    transcript=" ".join(w.word.strip() for w in words),model=model_name)
        print(len(results), "clips processed;", len(pending), "in this pass remain", flush=True)
        checkpoint = output.with_suffix(".tmp")
        checkpoint.write_text(json.dumps(results,ensure_ascii=False),encoding="utf-8")
        checkpoint.replace(output)
    tmp = output.with_suffix(".tmp")
    tmp.write_text(json.dumps(results,ensure_ascii=False),encoding="utf-8")
    tmp.replace(output)
    if "T-14-reveal-1" in clips:
        break
    time.sleep(5)
