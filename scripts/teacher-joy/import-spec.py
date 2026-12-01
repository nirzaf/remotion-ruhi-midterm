"""Import the chapter order and verbatim teaching text from the production spec."""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
text = Path(sys.argv[1]).read_text(encoding="utf-8-sig")
items, stories, episodes = {}, {}, []
for line in text.splitlines():
    if not line.startswith("|"):
        continue
    cells = [cell.strip() for cell in line.strip("|").split("|")]
    key = cells[0]
    if re.fullmatch(r"(Q\d\d|W[AB]-\d\d|T-\d\d)", key):
        source, skill, template, prompt, visual, accepted, reveal = cells[1:]
        items[key] = dict(id=key, source=source, skill=skill, template=template,
                          prompt=prompt, visual=visual, accepted=accepted, reveal=reveal)
    elif re.fullmatch(r"S[1-3]-Q\d\d", key):
        prompt, accepted, reveal, evidence = cells[1:]
        items[key] = dict(id=key, source="E", skill="Reading", template="C",
                          prompt=prompt, visual="", accepted=accepted, reveal=reveal,
                          story=key[:2], evidence=[evidence])
    elif re.fullmatch(r"E\d\d", key) and len(cells) == 4:
        title, goal, order = cells[1:]
        episodes.append(dict(id=key, title=title, goal=goal, order=order.split(", ")))
for episode in episodes:
    key = episode["id"]
    block = re.search(r"(?m)^\*\*" + key + r" — .+?\*\*\s*\n([\s\S]+?)(?=\n\s*\n|\Z)", text)[1]
    for field, label in [("open", "Opening VO"), ("demo", "Worked example VO"), ("close", "Closing VO")]:
        episode[field] = re.search(label + r": “(.+)”", block)[1]
for match in re.finditer(r"(?m)^### (S[1-4]) — .*?\n\n\*\*(?:Passage \(exact\)|New passage):\*\*\n\n([\s\S]+?)(?=\n\n(?:\||Questions))", text):
    stories[match[1]] = re.split(r"\n+|(?<=\.) +", match[2].strip())
for number, (story, indices) in enumerate([
    ("S3",[1,2]), ("S2",[4,5]), ("S1",[4]), ("S2",[4]), ("S3",[5]),
    ("S4",[0]), ("S4",[1]), ("S4",[4]), ("S4",[5]), ("S4",[2,3])
], 5):
    items[f"T-{number:02d}"].update(story=story,evidence=[stories[story][i] for i in indices])
for episode in episodes:
    order = []
    for key in episode["order"]:
        order.append(key)
        if key in ("S1", "S2", "S3"):
            order.extend(f"{key}-Q{i:02d}" for i in range(1,6))
    episode["order"] = order
scheduled = [key for ep in episodes for key in ep["order"] if key not in stories]
assert len(episodes) == 14 and len(items) == 156 and len(stories) == 4
assert len(scheduled) == len(items) and set(scheduled) == set(items)
target = root / "src/teacher-joy/content.json"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(dict(episodes=episodes,items=items,stories=stories),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
