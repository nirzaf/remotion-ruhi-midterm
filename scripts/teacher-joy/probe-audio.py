"""Confirm the duration of every delivered narration clip with ffprobe."""
import json
import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
catalog=json.loads((ROOT/"src/teacher-joy/audio.json").read_text(encoding="utf-8-sig"))
probe=os.getenv("TEACHER_JOY_FFPROBE") or str(
    ROOT/"node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"
)
checks={}
for key,value in catalog.items():
    result=subprocess.check_output([
        probe,"-v","error","-select_streams","a:0",
        "-show_entries","stream=duration_ts,sample_rate,channels,codec_name","-of","json",
        str(ROOT/"public"/value["path"]),
    ],text=True)
    track=json.loads(result)["streams"][0]
    if (track["sample_rate"]!="48000" or track["channels"]!=1 or track["codec_name"]!="pcm_s16le" or
        int(track["duration_ts"])!=round(value["seconds"]*48000)):
        raise ValueError(f"Unexpected narration stream for {key}: {track}")
    checks[key]=track["duration_ts"]
report=dict(verifiedClips=len(checks),sampleRate=48000,codec="pcm_s16le",clipSamples=checks)
(ROOT/"teacher-joy-delivery/narration-verification.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
print("ffprobe verified",len(checks),"clips")
