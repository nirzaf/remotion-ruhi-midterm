"""Shared narration sequencing and pitch-preserving pace adjustment."""
import json
import re
from pathlib import Path

import av
import numpy as np
import soundfile as sf

PLAYBACK_RATE = json.loads((Path(__file__).resolve().parents[2] / "src/teacher-joy/presentation.json").read_text(encoding="utf-8"))["playbackRate"]

def pace(path, target, phrase):
    # Resolve phrase speed without changing the speaker's pitch.
    samples, rate = sf.read(path, dtype="float32")
    words = len(phrase.split())
    ratio = min(1, len(samples)/rate/(words*60/112)) * PLAYBACK_RATE
    if abs(ratio - 1) < 0.02:
        target.write_bytes(path.read_bytes())
        return
    graph = av.filter.Graph()
    source = graph.add_abuffer(sample_rate=rate, format="flt", layout="mono", time_base="1/48000")
    previous = source
    while ratio < 0.5:
        node = graph.add("atempo","0.5")
        previous.link_to(node)
        previous = node
        ratio *= 2
    tempo = graph.add("atempo",str(ratio))
    sink = graph.add("abuffersink")
    previous.link_to(tempo)
    tempo.link_to(sink)
    graph.configure()
    frame = av.AudioFrame.from_ndarray(samples.reshape(1,-1), format="flt", layout="mono")
    frame.sample_rate = rate
    source.push(frame)
    source.push(None)
    chunks = []
    while True:
        try:
            chunks.append(sink.pull().to_ndarray().ravel())
        except (av.error.EOFError,av.error.BlockingIOError):
            break
    if not chunks:
        raise RuntimeError(f"Tempo adjustment lost all samples in {path.name}")
    temp = target.with_suffix(".tmp")
    sf.write(temp,np.concatenate(chunks),rate,format="WAV",subtype="PCM_16")
    temp.replace(target)

def split_into_clips(key,text,phonics=False):
    text = " ".join(text.replace("___","blank").split())
    phrases = re.split(r"(?<=[?!.;])\s+(?![a-z])",text)
    return [(f"{key}-{i}", phrase,phonics) for i,phrase in enumerate(phrases,1)]

def chapter_phrases(data):
    shared = []
    for key,text in (
        ("check","Let’s check."), ("example","Here is one example."),
        ("reset","Rest your eyes. Wiggle your fingers if you like."),
        ("break","You can take a break here. Come back when you are ready."),
    ):
        shared.extend(split_into_clips(key,text))
    yield shared
    for episode in data["episodes"]:
        group = []
        for name in ("open","demo","close"):
            group.extend(split_into_clips(f"{episode['id']}-{name}",episode[name],episode["id"]=="E03"))
        for key in episode["order"]:
            if key in data["stories"]:
                if key!="S4":
                    for i,line in enumerate(data["stories"][key],1):
                        group.extend(split_into_clips(f"{key}-line-{i}",line))
                continue
            item=data["items"][key]
            lines = [item["prompt"]]
            display = item.get("display")
            if display and key!="WB-27" and not re.fullmatch(r"[_ ]+",display):
                lines.insert(0,display.rstrip(".")+".")
            if item.get("options"):
                lines.append(", ".join(option.replace("A. ", "A, ").replace("B. ", "B, ").replace("C. ", "C, ") for option in item["options"])+".")
            if key in ("WB-01","WB-27") or re.fullmatch(r"WB-0[2-6]",key):
                lines.append("Pause and finish each part.")
            phonics = item["skill"]=="Phonics"
            group.extend(split_into_clips(key+"-prompt"," ".join(lines),phonics))
            group.extend(split_into_clips(key+"-reveal",item["reveal"],phonics))
        yield group
