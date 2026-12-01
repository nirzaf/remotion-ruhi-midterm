"""Prepare display cards and export only learner-facing fields to the renderer."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATH = ROOT / "src/teacher-joy/content.json"
content = json.loads(PATH.read_text(encoding="utf-8"))

def numbers(first, last):
    return (f"Q{i:02d}" for i in range(first, last+1))

images = dict(zip(
    "Q01 Q02 Q03 Q07 Q08 Q09 Q10 Q11 Q21 Q22 Q23 Q24 Q25 Q44 Q45 Q46 Q49 Q50 Q51 Q52 Q63 Q64 Q65 Q66 Q67 Q73 Q74 Q75 Q87 Q91 WA-04 WA-05 T-01 T-04".split(),
    "cat-sleep boy-eat children-ball cheetah frog child-skip child-walk child-sleep monkey hat igloo apple elephant dog-run boy-read girl-ball garden boy-kite girl-swing butterfly dog sun elephant boat fish frog cheetah rabbit bird-tree grapes rope pillow umbrella children-ball".split(),
    strict=True,
))
images.update({f"WB-{i:02d}": v for i,v in enumerate("monkey boat sun snail dog hat grapes elephant igloo fish".split(),8)})
labels = {
    "Q06": ["fish","cat","cheetah"], "Q13": ["child-jump","child-sleep"],
    "WA-03": ["cat","fish","bird"],
}
source = {
    "Q12":"I can run.", "Q15":"jump   skip   sleep   walk   hop   run",
    "Q16":"A","Q17":"m","Q18":"A a     ___     C c","Q19":"G g     ___","Q20":"S",
    "Q47":"the cat sleeps","Q48":"Icanrun","Q58":"B","Q59":"D d     ___     F f",
    "Q60":"M m     ___     O o","Q61":"R","Q62":"W w     ___     Y y",
    "Q68":"PEN","Q69":"SUN","Q70":"DOG","Q71":"RING","Q72":"STAR",
    "Q90":"CAP","Q92":"P p     ___     R r","T-02":"I see ___ apple.","T-03":"I see ___ dog.",
    "WA-06":"I can hop.","WB-01":"A a","WB-18":"___   ___   ___   ___   ___",
    "WB-27":"b   o   e   h\na   f   k   t\ni   j   m   u",
}
source.update({f"WB-{i:02d}":w for i,w in enumerate("cap dog sun pen pot star ring ball".split(),19)})
for key in [*numbers(27,32),"Q37",*numbers(53,57),"Q76","Q77","Q88","Q89","Q93","Q94"]:
    visual = content["items"][key]["visual"]
    sentence = re.split(r"\s*(?:Cards:|;\s*[A-C]\.|(?<=\.)\s+[A-C]\.|(?<=\.)\s+(?:Plain text|No|All words|Original short text))",visual,maxsplit=1)[0]
    source[key] = re.sub(r"^(?:TEXT ONLY:|Preserved sentence:)\s*","",sentence).strip()
for key,item in content["items"].items():
    visual = item["visual"]
    options = []
    choices = re.findall(r"(?:^|[;:]\s*|\s)([ABC]\.\s*[^;]+?)(?=;\s*[BC]\.|;|$)", visual)
    if len(choices) == 3:
        options = [re.sub(r"\.\s+(?:No |Only |The historical).*$","",c).rstrip(".") for c in choices]
    elif match := re.search(r"(?:cards|tiles|chunks|choices|Words)(?:\s*:\s*|\s+)([^.;]+/[^.;]+)",visual,re.I):
        options = [part.strip() for part in match[1].split("/")]
    elif key in ("WA-04","WA-05"):
        options = ["Yes","No"]
    elif re.fullmatch(r"WB-0[2-7]",key):
        options = [part.strip() for part in re.split(r"[.;]",visual)[0].split("/")]
    if key in labels:
        item["pictures"] = labels[key]
    elif key in images:
        item["pictures"] = [images[key]]
    if key in source:
        item["display"] = source[key]
    if options:
        item["options"] = options
PATH.write_text(json.dumps(content, ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
