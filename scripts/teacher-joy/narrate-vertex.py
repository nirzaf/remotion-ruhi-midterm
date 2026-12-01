"""Produce the Teacher Joy lesson clips with the configured Gemini TTS project."""
import base64
import hashlib
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
from threading import Lock
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from speech import pace, chapter_phrases

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "src/teacher-joy"
AUDIO = ROOT / "public/teacher-joy/audio/vertex"
AUDIO.mkdir(parents=True, exist_ok=True)
VOICE = "Aoede"
MODEL = "gemini-2.5-flash-tts"
LOCATION = "us-central1"
STYLE = (
    "You are an approachable Class One English teacher. Read only the script aloud, exactly "
    "as written. Use gentle clear English, at about 112 words per minute, with no greeting or "
    "extra words. Isolate sounds written between slashes as sounds rather than letter names."
)
token = ""
expires = 0.0
lock = Lock()

def gcloud(*args):
    app = shutil.which("gcloud.cmd") or shutil.which("gcloud")
    if not app:
        raise RuntimeError("gcloud is required for Vertex narration")
    return subprocess.check_output([app,*args,"--quiet"],text=True,timeout=35,
                                   stderr=subprocess.DEVNULL).strip()

project = os.getenv("GOOGLE_CLOUD_PROJECT") or gcloud("config","get-value","project")
if not re.fullmatch(r"[a-z][a-z0-9-]{4,60}",project):
    raise RuntimeError("Vertex narration needs an active Google Cloud project")
endpoint = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{project}/locations/{LOCATION}/publishers/google/models/{MODEL}:generateContent"

def access_token(rejected=None):
    global token, expires
    with lock:
        if time.monotonic() >= expires or token == rejected:
            token = gcloud("auth","print-access-token")
            expires = time.monotonic() + 2600
        return token

def create(phrase):
    request_data = json.dumps({
        "contents":[{"role":"user","parts":[{"text":STYLE+"\n\nScript:\n"+phrase}]}],
        "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{
            "prebuiltVoiceConfig":{"voiceName":VOICE},
        }}},
    }).encode()
    auth=access_token()
    for i in range(6):
        try:
            request=Request(endpoint,request_data,{
                "Authorization":"Bearer "+auth,"Content-Type":"application/json",
                "x-goog-user-project":project,
            })
            with urlopen(request,timeout=60) as response:
                payload=json.load(response)
            audio=next(part["inlineData"] for part in payload["candidates"][0]["content"]["parts"]
                       if part.get("inlineData",{}).get("data"))
            data=base64.b64decode(audio["data"],validate=True)
            if data.startswith(b"RIFF"):
                samples, rate=sf.read(BytesIO(data),dtype="float32")
            else:
                rate_match=re.search(r"rate=(\d+)",audio.get("mimeType",""))
                rate=int(rate_match[1]) if rate_match else 24000
                samples=np.frombuffer(data,dtype="<i2").astype("float32")/32768
            if samples.ndim!=1:
                samples=samples.mean(axis=1)
            active=np.flatnonzero(np.abs(samples) >= 0.004)
            if not active.size:
                raise RuntimeError("Vertex returned silent audio")
            first=max(0,int(active[0])-round(rate*0.04))
            last=min(len(samples),int(active[-1])+round(rate*0.09))
            return resample_poly(samples[first:last],48000,rate)
        except HTTPError as failure:
            if failure.code==401 and i==0:
                auth=access_token(auth)
            elif failure.code in {429,500,502,503,504} and i<5:
                time.sleep(min(2**i,16))
            else:
                raise RuntimeError(f"Vertex Gemini TTS returned HTTP {failure.code}") from None
        except (TimeoutError,URLError):
            if i==5:
                raise
            time.sleep(min(2**i,16))

def synthesize(phrase):
    digest=hashlib.sha256((MODEL+VOICE+STYLE+phrase).encode()).hexdigest()[:24]
    raw=AUDIO/f"{digest}.raw.wav"
    target=AUDIO/f"{digest}.wav"
    if not target.exists():
        sf.write(raw,create(phrase),48000,subtype="PCM_16")
        pace(raw,target,phrase)
        raw.unlink()
    info=sf.info(target)
    return dict(path=f"teacher-joy/audio/vertex/{target.name}",seconds=info.frames/info.samplerate,
                sha256=hashlib.sha256(target.read_bytes()).hexdigest(),text=phrase)

def main():
    lesson=json.loads((SOURCE/"content.json").read_text(encoding="utf-8"))
    catalog={}
    cache={}
    with ThreadPoolExecutor(max_workers=int(os.getenv("TEACHER_JOY_VERTEX_WORKERS","8"))) as workers:
        for group in chapter_phrases(lesson):
            for _,phrase,_ in group:
                if phrase not in cache:
                    cache[phrase]=workers.submit(synthesize,phrase)
            for key,phrase,_ in group:
                catalog[key]=cache[phrase].result()
                if len(catalog)%20==0:
                    print(len(catalog),"Gemini clips ready",flush=True)
            target=SOURCE/"audio.vertex.json"
            pending=target.with_suffix(".tmp")
            pending.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
            pending.replace(target)
            print("Saved Gemini audio catalog",len(catalog),flush=True)

if __name__=="__main__":
    main()
