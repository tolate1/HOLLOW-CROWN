#!/usr/bin/env python3
"""Compare decoded RGB pixels against pinned pre-character baseline, not PNG file bytes."""
import json
from pathlib import Path
import subprocess
import sys
import struct

before, after = map(Path, sys.argv[1:3])
report = {"baselineRun": 46814275569, "sizes": {}, "errors": []}

def decode(path):
    header = path.read_bytes()[:24]
    w,h = struct.unpack(">II", header[16:24])
    data = subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-threads","1","-"])
    if len(data)!=w*h*3:
        raise ValueError(f"{path}: decoded size")
    return (w,h),data

def compare(a,b):
    sa,x=decode(a); sb,y=decode(b)
    if sa!=sb:
        raise ValueError(f"{a.name}: size mismatch")
    pixels=sa[0]*sa[1]
    if x==y:
        return {"changedPixels":0,"changedPercent":0,"meanAbsRGB":0}
    changed=total=0
    for i in range(0,len(x),3):
        d=abs(x[i]-y[i])+abs(x[i+1]-y[i+1])+abs(x[i+2]-y[i+2])
        total+=d
        changed+=d!=0
    return {"changedPixels":changed,"changedPercent":round(100*changed/pixels,6),"meanAbsRGB":round(total/(3*pixels),6)}

for size in ("1280x800","1440x900","1920x1080"):
    old=before/size; new=after/size
    frames={}
    report["sizes"][size]=frames
    required=["01-world","02-district","04-combat","05-combat-motion","09-town-motion","12-room-market","14-room-resident"]
    names=set(required)|{p.stem for p in old.glob("*.png") if (new/p.name).is_file()}
    for name in sorted(names):
        try:
            stats=compare(old/(name+".png"),new/(name+".png"))
            frames[name]=stats
            if name in ("01-world","04-combat") and stats["changedPixels"]!=0:
                report["errors"].append(f"{size}/{name}: changed protected frame")
            # Combat motion is time-dependent; preserve metrics without asserting exact equality.
        except (OSError,ValueError,subprocess.CalledProcessError) as e:
            report["errors"].append(f"{size}/{name}: {e}")
report["status"]="failed" if report["errors"] else "passed"
(after/"character-comparison.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report))
raise SystemExit(bool(report["errors"]))
