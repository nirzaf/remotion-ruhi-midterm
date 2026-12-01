"""Set all Rec.709 tags and verify that the remux preserves audio and picture data."""
import json
import os
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"teacher-joy-delivery"
QA=OUT/"qa"
WORK=OUT/"work"
ffmpeg=os.environ["TEACHER_JOY_FFMPEG"]
ffprobe=os.environ.get("TEACHER_JOY_FFPROBE") or str(ROOT/"node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe")

def read_streams(path):
    raw=subprocess.check_output([ffprobe,"-v","error","-show_streams","-show_chapters","-of","json",str(path)],text=True)
    info=json.loads(raw)
    return tuple(next(stream for stream in info["streams"] if stream["codec_type"]==kind)
                 for kind in ("video","audio")),info["chapters"]

def payload_hash(path,kind):
    filter_args=["-bsf:v","h264_mp4toannexb,filter_units=remove_types=7|8"] if kind=="v" else []
    return subprocess.check_output([ffmpeg,"-v","error","-i",str(path),"-map",f"0:{kind}",
        "-c","copy",*filter_args,"-f","hash","-"],text=True).strip()

for id in [f"E{i:02d}" for i in range(1,15)]+["EnglishAdventureMaster"]:
    current=OUT/f"{id}.mp4"
    pending=WORK/f"{id}-retag.mp4"
    stamp=QA/f"{id}-check.json"
    verified=json.loads(stamp.read_text(encoding="utf-8"))
    if verified["bytes"]!=current.stat().st_size:
        raise RuntimeError(f"Decode checks no longer apply to {id}")
    source,chapters=read_streams(current)
    start=float(source[0]["start_time"])
    audio_input="0"
    inputs=["-i",str(current)]
    if start!=0:
        audio_input="1"
        inputs=["-copyts","-itsoffset",str(-start),"-i",str(current),"-i",str(current)]
    subprocess.run([ffmpeg,"-v","error","-y",*inputs,"-map","0:v","-map",audio_input+":a",
        "-map_chapters",audio_input,"-avoid_negative_ts","disabled","-c","copy",
        "-bsf:v","h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
        "-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709",
        "-movflags","+faststart+write_colr",str(pending)],check=True)
    output,new_chapters=read_streams(pending)
    if new_chapters!=chapters or any(a["nb_frames"]!=b["nb_frames"] or a["duration"]!=b["duration"] for a,b in zip(source,output)):
        raise RuntimeError(f"Timing changed while retagging {id}")
    if output[0]["start_pts"]!=0 or any(output[0][label]!="bt709" for label in
            ("color_space","color_primaries","color_transfer")):
        raise RuntimeError(f"Incorrect video origin or color tags for {id}")
    hashes={kind:payload_hash(pending,kind) for kind in ("v","a")}
    if any(payload_hash(current,kind)!=value for kind,value in hashes.items()):
        raise RuntimeError(f"Picture or audio payload changed while retagging {id}")
    pending.replace(current)
    info=current.stat()
    modified=json.loads(subprocess.check_output(
        ["node","-e","console.log(JSON.stringify(require('node:fs').statSync(process.argv[1]).mtimeMs))",str(current)],text=True))
    verified.update(bytes=info.st_size,modified=modified,unchangedPayload=hashes)
    stamp.write_text(json.dumps(verified),encoding="utf-8")
    print(id,"retagged with identical picture and audio payloads")
