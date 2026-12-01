"""Render local narration and record exact sample durations and clip hashes."""
import hashlib
import json
import os
import re
import time
from pathlib import Path

dll_dir = os.environ.get("TEACHER_JOY_DLL_DIR")
dll_handle = os.add_dll_directory(dll_dir) if dll_dir else None

import soundfile as sf
from kokoro_onnx import Kokoro
import onnxruntime as ort
from scipy.signal import resample_poly
from speech import PLAYBACK_RATE, chapter_phrases, pace

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "src/teacher-joy"
AUDIO = ROOT / "public/teacher-joy/audio"
AUDIO.mkdir(parents=True, exist_ok=True)
PACED = AUDIO / f"{PLAYBACK_RATE}x" / "paced"
PACED.mkdir(parents=True, exist_ok=True)
model_directory = os.environ.get("TEACHER_JOY_MODELS_DIR")
if model_directory:
    models = Path(model_directory)
elif os.name == "nt":
    models = Path(os.environ["LOCALAPPDATA"]) / "TeacherJoyModels"
else:
    models = Path.home() / ".cache" / "TeacherJoyModels"
session_options = ort.SessionOptions()
session_options.intra_op_num_threads = 2
session_options.inter_op_num_threads = 1
session = ort.InferenceSession(str(models / "kokoro.onnx"), session_options, providers=["CPUExecutionProvider"])
engine = Kokoro.from_session(session, str(models / "voices.bin"))
data = json.loads((SOURCE / "content.json").read_text(encoding="utf-8"))
clips = {}
spoken_cache = {}
refresh_clips = set(os.getenv("TEACHER_JOY_REFRESH_CLIPS","").split(","))

def add(clip, phrase, phonics):
    path = AUDIO / f"{clip}.wav"
    phoneme = re.compile(r"/([a-z])/")
    markers = phoneme.findall(phrase)
    refresh = (clip in refresh_clips or (bool(markers) and not path.with_suffix(".phoneme").exists()))
    speed = 0.85 if phonics else 0.93
    cache_key = (phrase, speed)
    fingerprint = hashlib.sha256(repr(cache_key).encode()).hexdigest()
    stamp=path.with_suffix(".input")
    refresh = refresh or (stamp.exists() and stamp.read_text() != fingerprint)
    if not path.exists() or refresh:
        if cache_key in spoken_cache:
            path.write_bytes(spoken_cache[cache_key].read_bytes())
        else:
            if markers:
                pieces = phoneme.split(phrase)
                spoken = " ".join(
                    ({"g": "ɡ"}.get(part, part) if i % 2 else
                     engine.tokenizer.phonemize(part, "en-us"))
                    for i, part in enumerate(pieces) if part.strip())
            else:
                spoken = phrase
            samples, rate = engine.create(spoken, voice="af_heart", speed=speed,
                lang="en-us", is_phonemes=bool(markers))
            if rate != 48000:
                samples = resample_poly(samples, 48000, rate)
            pending = path.with_suffix(".tmp")
            sf.write(pending,samples,48000,subtype="PCM_16",format="WAV")
            pending.replace(path)
        if markers:
            path.with_suffix(".phoneme").touch()
    stamp.write_text(fingerprint)
    spoken_cache[cache_key] = path
    paced = PACED / path.name
    if not paced.exists() or paced.stat().st_mtime_ns < path.stat().st_mtime_ns:
        pace(path,paced,phrase)
    info = sf.info(paced)
    clips[clip] = dict(path=paced.relative_to(ROOT / "public").as_posix(),seconds=info.frames/info.samplerate,
                       sha256=hashlib.sha256(paced.read_bytes()).hexdigest(),text=phrase)

def publish_catalog():
    destination = SOURCE / "audio.json"
    pending = destination.with_suffix(".tmp")
    pending.write_text(json.dumps(clips,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    for attempt in range(10):
        try:
            pending.replace(destination)
            return
        except PermissionError:
            if attempt==9:
                raise
            time.sleep(0.25)

def main():
    groups = list(chapter_phrases(data))
    destination = SOURCE / "audio.json"
    existing = json.loads(destination.read_text(encoding="utf-8-sig")) if destination.exists() else {}
    # A nonempty catalog remains available to readers throughout an update.
    for index,group in enumerate(groups):
        for clip,phrase,phonics in group:
            add(clip,phrase,phonics)
        if not existing or index==len(groups)-1:
            publish_catalog()
        print("Kokoro catalog", len(clips), flush=True)

if __name__=="__main__":
    main()
