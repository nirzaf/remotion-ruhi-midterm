"""Generate and time Grade 5 narration with Vertex AI Gemini TTS via gcloud."""
import argparse
from array import array
import base64
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
import math
import os
from pathlib import Path
import re
import subprocess
import tempfile
from threading import Lock
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
import wave

ROOT = Path(__file__).resolve().parents[2]
RATE = 24000
FPS = 30
STYLE = (
    "Read the supplied words exactly, with clear British English pronunciation. "
    "Sound like a joyful, encouraging Grade 5 science teacher who is excited about discovery. "
    "Speak naturally at about 112 words per minute, with a warm smile in the voice and clear emphasis. "
    "Keep the delivery friendly and grounded. Use no background sound."
)


def gcloud(*args):
    return subprocess.check_output(["gcloud", *args], text=True).strip()


class VertexVoice:
    def __init__(self, project, voice):
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*", project):
            raise ValueError("Set GOOGLE_CLOUD_PROJECT to a valid Google Cloud project ID.")
        model = "gemini-3.8-flash-tts"
        self.endpoint = (
            f"https://aiplatform.googleapis.com/v1/projects/{project}/locations/global"
            f"/publishers/google/models/{model}:generateContent"
        )
        self.project = project
        self.voice = voice
        self.lock = Lock()
        self.token = ""
        self.expires = 0
        self.cache = Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache")) / "grade5-vertex-tts"
        self.cache.mkdir(parents=True, exist_ok=True)

    def access_token(self, rejected=None):
        with self.lock:
            if time.monotonic() >= self.expires or self.token == rejected:
                self.token = gcloud("auth", "print-access-token")
                self.expires = time.monotonic() + 2700
            return self.token

    def synthesize(self, cue):
        body = json.dumps({
            "contents": [{"role": "user", "parts": [
                {"text": cue["text"], "speechMetadata": {"style": STYLE}},
            ]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"voice": self.voice}},
            },
        }).encode()
        key = sha256(self.endpoint.encode() + body).hexdigest()
        location = self.cache / f"{key}.wav"
        if location.exists():
            return location.read_bytes()

        token = self.access_token()
        for attempt in range(5):
            try:
                request = Request(self.endpoint, body, {
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                })
                with urlopen(request, timeout=75) as response:
                    payload = json.load(response)
                audio = [part["inlineData"]["data"]
                         for part in payload["candidates"][0]["content"]["parts"]
                         if part.get("inlineData", {}).get("data")]
                if len(audio) != 1:
                    raise ValueError(f"Expected one audio clip for {cue['id']}")
                wav = base64.b64decode(audio[0], validate=True)
                trim_pcm(wav)
                with tempfile.NamedTemporaryFile(dir=self.cache, delete=False) as staged:
                    staged.write(wav)
                Path(staged.name).replace(location)
                return wav
            except HTTPError as error:
                detail = json.load(error).get("error", {})
                if error.code == 401 and attempt == 0:
                    token = self.access_token(rejected=token)
                elif error.code not in (429, 500, 502, 503, 504) or attempt == 4:
                    raise RuntimeError(f"Vertex AI HTTP {error.code}: {detail.get('message', error.reason)}") from None
                else:
                    time.sleep(2 ** (attempt + 1))
            except (URLError, TimeoutError):
                if attempt == 4:
                    raise
                time.sleep(2 ** (attempt + 1))


def trim_pcm(wav):
    with wave.open(BytesIO(wav), "rb") as sound:
        if (sound.getnchannels(), sound.getsampwidth(), sound.getframerate()) != (1, 2, RATE):
            raise ValueError("Expected 24 kHz mono PCM audio from Vertex AI.")
        data = sound.readframes(sound.getnframes())
    samples = array("h")
    samples.frombytes(data)
    if os.sys.byteorder != "little":
        samples.byteswap()
    first = next((i for i, sample in enumerate(samples) if abs(sample) >= 140), None)
    if first is None:
        raise ValueError("Vertex AI returned an empty or silent clip.")
    trailing = next(i for i, sample in enumerate(reversed(samples)) if abs(sample) >= 140)
    return data[2 * max(0, first - round(RATE * .04)):2 * min(len(samples), len(samples) - trailing + round(RATE * .09))]


def write_track(dest, unit, clips):
    timings = {}
    words = sum(len(re.findall(r"[\w’'-]+", cue["text"])) for lesson in unit["lessons"] for cue in lesson["cues"])
    pace = words * 60 * RATE / sum(len(clip) // 2 for clip in clips.values())
    tempo = 114 / pace if not 106 <= pace <= 119 else 1
    ffmpeg = os.environ.get("FFMPEG", "ffmpeg")
    frames_written = speech_frames = 0
    with wave.open(str(dest), "wb") as track:
        track.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        for lesson in unit["lessons"]:
            for cue in lesson["cues"]:
                clip = clips[cue["id"]]
                if tempo != 1:
                    clip = subprocess.run([
                        ffmpeg, "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                        "-af", f"atempo={tempo}", "-f", "s16le", "-",
                    ], input=clip, capture_output=True, check=True).stdout
                speech = math.ceil((len(clip) // 2 + 1) / (RATE / FPS))
                duration = max(speech, math.ceil(len(cue["text"]) * FPS / 20)) + 5
                track.writeframesraw(clip + b"\x00" * (duration * (RATE // FPS) * 2 - len(clip)))
                timings[cue["id"]] = [duration, speech]
                frames_written += duration
                speech_frames += speech
            track.writeframesraw(b"\x00" * (lesson["think"] * (RATE // FPS) * 2))
            frames_written += lesson["think"]
    measured = words * 60 * FPS / speech_frames
    if not 105 <= measured <= 120:
        raise ValueError(f"Unit {unit['number']} pace was {measured:.1f} words per minute.")
    print(f"Unit {unit['number']}: {frames_written / FPS:.2f}s, {measured:.1f} words per minute", flush=True)
    return timings


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", type=Path, help="Generate the first narrated cue at this path.")
    args = parser.parse_args()
    project = os.environ.get("GOOGLE_CLOUD_PROJECT") or gcloud("config", "get-value", "project")
    voice = VertexVoice(project, os.environ.get("VERTEX_TTS_VOICE", "Puck"))
    with tempfile.TemporaryDirectory(prefix=".vertex-", dir=ROOT / "public/grade5") as tmp:
        folder = Path(tmp)
        payload = folder / "cues.json"
        subprocess.run(["bun", "scripts/grade5/narrate.ts", str(payload)], cwd=ROOT, check=True)
        units = json.loads(payload.read_text())
        first = units[0]["lessons"][0]["cues"][0]
        preview = voice.synthesize(first)
        if args.preview:
            with args.preview.open("xb") as file:
                file.write(preview)
            print(args.preview.resolve())
            return
        timings = {}
        with ThreadPoolExecutor(max_workers=4) as pool:
            for unit in units:
                cues = [cue for lesson in unit["lessons"] for cue in lesson["cues"]]
                clips = {}
                for i, (cue, wav) in enumerate(zip(cues, pool.map(voice.synthesize, cues)), 1):
                    clips[cue["id"]] = trim_pcm(wav)
                    if i % 25 == 0 or i == len(cues):
                        print(f"Unit {unit['number']}: {i}/{len(cues)} Vertex AI clips ready", flush=True)
                timings.update(write_track(folder / f"unit{unit['number']}.wav", unit, clips))
        timing_path = folder / "timings.json"
        timing_path.write_text(json.dumps(timings, indent=0) + "\n")
        for unit in units:
            name = f"unit{unit['number']}.wav"
            (folder / name).replace(ROOT / "public/grade5/narration" / name)
        timing_path.replace(ROOT / "src/grade5/timings.json")


if __name__ == "__main__":
    main()
