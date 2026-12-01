#!/usr/bin/env python3
"""Compare decoded RGB frames without resizing; never equate parity with art quality."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageChops

SIZES = ((1280,800),(1440,900),(1920,1080))
FRAMES = ('01-world','02-district','03-arrival','04-combat','05-combat-motion','06-returned')

def compare_frame(before, after, size, motion=False):
    with Image.open(before) as a, Image.open(after) as b:
        if a.format != 'PNG' or b.format != 'PNG' or a.size != size or b.size != size:
            raise ValueError(f'Expected two PNGs at {size}, got {a.size} and {b.size}')
        delta = ImageChops.difference(a.convert('RGB'), b.convert('RGB'))
    r,g,b = delta.split()
    maximum = ImageChops.lighter(ImageChops.lighter(r,g),b)
    count = size[0]*size[1]
    changed = count-maximum.histogram()[0]
    hist = delta.histogram()
    mean = sum((i%256)*v for i,v in enumerate(hist))/(3*count)
    percent = 100*changed/count
    bounds = maximum.getbbox()
    # Diagnostic only: a difference in the bottom status strip is not silently accepted.
    bottom_only = bool(bounds and bounds[1] >= size[1]-38)
    # Only the historical clock-driven motion frame gets an explicit tolerance.
    passed = (percent <= 1.0 and mean <= .5) if motion else changed == 0
    return {'changedPixels':changed,'changedPixelPercent':percent,
            'meanAbsoluteChannelDifference':mean,'passed':passed,'motionTolerance':motion,
            'differenceBounds':list(bounds) if bounds else None,'bottom38Only':bottom_only},delta

def compare(before,after,output,sizes=SIZES):
    output.mkdir(parents=True,exist_ok=True)
    records=[]
    for w,h in sizes:
        for name in FRAMES:
            rel=Path(f'{w}x{h}')/(name+'.png')
            item={'frame':str(rel)}
            try:
                result,delta=compare_frame(before/rel,after/rel,(w,h),name=='05-combat-motion')
                item.update(result)
                if result['changedPixels']:
                    target=output/'diff'/rel
                    target.parent.mkdir(parents=True,exist_ok=True)
                    delta.point(lambda v:min(v*4,255)).save(target)
            except (OSError,ValueError) as error:
                item.update(passed=False,error=str(error))
            records.append(item)
    return {'status':'passed' if all(r['passed'] for r in records) else 'failed',
            'frames':len(records),'identical':sum(r.get('changedPixels')==0 for r in records),
            'staticPolicy':'exact decoded RGB','motionPolicy':'<=1% pixels and <=0.5 mean channel difference',
            'scope':'visual regression only; not AAA approval','results':records}

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before',type=Path)
    parser.add_argument('after',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--baseline-run',required=True)
    parser.add_argument('--candidate-run',required=True)
    a=parser.parse_args()
    report=compare(a.before,a.after,a.output)
    report.update(baselineRun=a.baseline_run,candidateRun=a.candidate_run)
    text=json.dumps(report,indent=2,ensure_ascii=False)
    (a.output/'visual-comparison.json').write_text(text+'\n',encoding='utf-8')
    print(text)
    raise SystemExit(0 if report['status']=='passed' else 1)
