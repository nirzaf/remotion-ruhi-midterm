"""Generate OpenAI Speech audio for Teacher Joy and its local preview."""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
from shutil import copyfile
from tempfile import TemporaryDirectory
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from speech import PLAYBACK_RATE, chapter_phrases, pace

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "src/teacher-joy"
AUDIO = ROOT / "public/teacher-joy/audio/openai/paced"
MODEL = "gpt-4o-mini-tts"
VOICE = "marin"
STYLE = ("Speak in warm, clear English to a first-grade learner. Read the input exactly. "
         "Keep the pace steady, articulate each letter and option, and use sounds for phonemes written between slashes.")

def local_key():
    if key := os.environ.get("OPENAI_API_KEY"):
        return key
    env = ROOT / ".env"
    if env.is_file():
        match = re.search(r'(?m)^\s*OPENAI_API_KEY\s*=\s*([^\r\n]+)', env.read_text(encoding="utf-8-sig"))
        if match:
            return match[1].strip().strip("\"'")
    raise SystemExit("Set OPENAI_API_KEY in the local .env file or the environment.")

def synthesize(key, phrase):
    request = Request("https://api.openai.com/v1/audio/speech",method="POST",
        headers={"Authorization":f"Bearer {key}","Content-Type":"application/json"},
        data=json.dumps(dict(model=MODEL,voice=VOICE,input=phrase,instructions=STYLE,response_format="wav")).encode())
    for attempt in range(5):
        try:
            with urlopen(request,timeout=60) as response:
                samples,rate = sf.read(BytesIO(response.read()),dtype="float32")
            return resample_poly(samples,48000,rate) if rate!=48000 else samples
        except HTTPError as error:
            code = error.code
            if code not in (429,500,502,503,504) or attempt==4:
                raise RuntimeError(f"OpenAI Speech request failed with HTTP {code}") from None
        except URLError:
            if attempt==4:
                raise RuntimeError("Could not reach OpenAI Speech") from None
        time.sleep(2**attempt)

def trim_leading_silence(samples, rate):
    # Keep the soft consonants and breath immediately before the first voiced sound.
    block = rate // 100
    complete = len(samples) // block * block
    if not complete:
        return samples
    energy = np.sqrt(np.mean(samples[:complete].reshape(-1, block)**2, axis=1))
    audible = np.flatnonzero(energy >= max(0.0004, float(energy.max()) * 0.02))
    if not audible.size:
        raise RuntimeError("OpenAI Speech returned a silent clip")
    preroll = round(rate * 0.075)
    return samples[max(0, int(audible[0]) * block - preroll):]

def create_clip(key, clip, phrase):
    digest = sha256(json.dumps([MODEL,VOICE,STYLE,phrase,PLAYBACK_RATE,"trim-leading-v1"]).encode()).hexdigest()[:16]
    path = AUDIO / digest / f"{clip}.wav"
    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists():
        with TemporaryDirectory(dir=AUDIO) as scratch:
            raw = Path(scratch) / "speech.wav"
            samples = trim_leading_silence(synthesize(key,phrase),48000)
            sf.write(raw,samples,48000,subtype="PCM_16")
            pace(raw,path,phrase)
    speech = sf.info(path)
    return dict(path=path.relative_to(ROOT/"public").as_posix(),seconds=speech.frames/speech.samplerate,
                sha256=sha256(path.read_bytes()).hexdigest(),text=phrase)

def main():
    parser = ArgumentParser()
    parser.add_argument("--preview",action="store_true")
    args = parser.parse_args()
    key = local_key()
    AUDIO.mkdir(parents=True,exist_ok=True)
    lesson = json.loads((SOURCE/"content.json").read_text(encoding="utf-8"))
    cues = [cue for group in chapter_phrases(lesson) for cue in group]
    catalog = {}
    destination = SOURCE / "audio.json"
    if args.preview:
        cues = [cue for cue in cues if cue[0].startswith(("E01-open-","E01-demo-"))]
        preview = ROOT / "teacher-joy-delivery/preview/source"
        preview.mkdir(parents=True,exist_ok=True)
        for path in SOURCE.iterdir():
            if path.suffix in {".ts",".tsx",".json"} and path.name!="audio.json":
                copyfile(path,preview/path.name)
        catalog = json.loads(destination.read_text(encoding="utf-8-sig"))
        destination = preview / "audio.json"
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs = [pool.submit(create_clip,key,clip,phrase) for clip,phrase,_ in cues]
        for i,((clip,_,_),job) in enumerate(zip(cues,jobs),1):
            catalog[clip] = job.result()
            if i%50==0:
                print(f"Generated {i}/{len(cues)} OpenAI narration clips",flush=True)
    pending = destination.with_suffix(".tmp")
    pending.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    pending.replace(destination)
    print(f"Prepared {len(cues)} {MODEL} clips with the {VOICE} voice.")

if __name__=="__main__":
    main()
