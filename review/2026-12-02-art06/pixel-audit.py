"""Audit real screenshots from Art 05.2 and Art 06.1. Requires Pillow and NumPy."""
import sys,json,hashlib
from pathlib import Path
from PIL import Image
import numpy as np
old,new=map(Path,sys.argv[1:3])
out={}
for size in ('1280x800','1440x900','1920x1080'):
 folder=new/size
 v=json.loads((folder/'capture-validation.json').read_text())
 r=json.loads((folder/'runtime-report.json').read_text())
 assert v['status']=='passed' and len(v['frames'])==11 and r['pointerApproachVerified']
 for name,m in v['frames'].items():
  assert hashlib.sha256((folder/(name+'.png')).read_bytes()).hexdigest()==m['sha256']
 phases=[]
 for name in ('09-capital','10-dusk','11-night'):
  im=Image.open(folder/(name+'.png')).convert('RGB');w,h=im.size
  a=np.asarray(im.crop((int(w*.12),int(h*.30),int(w*.62),int(h*.73))),dtype=np.float64)
  phases.append(round(float((a @ [0.2126,0.7152,0.0722]).mean()),3))
 assert phases[0]>phases[1]>phases[2] and phases[2]<phases[0]*.85
 diffs={}
 for name in ('04-combat','05-combat-motion','09-capital'):
  a=np.asarray(Image.open(old/size/(name+'.png')).convert('RGB')).astype('int16')
  b=np.asarray(Image.open(folder/(name+'.png')).convert('RGB')).astype('int16')
  diffs[name]=round(float(np.any(a!=b,axis=2).mean()*100),5)
 assert diffs['04-combat']==0
 out[size]={'phaseLuma':phases,'changedPixelsPercent':diffs}
print(json.dumps(out,indent=2))
