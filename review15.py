from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import base64, json, hashlib, subprocess, io
p=Path(__file__).parent; out=p/'review';out.mkdir(exist_ok=True)
errors=[];results={}; pairs=[]; occupancy=[]
def hashblob(f):return subprocess.check_output(['git','hash-object',str(f)],text=True).strip()
def bytes_canvas(q,selector='c'):
 return base64.b64decode(q.evaluate(selector+'.toDataURL()').split(',')[1])
def fixture(q,t):
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);drops=[];clock=500;scene();combatArt();updateHUD()')
def make(b,file,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+file.read_text());return q
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   frames=[]; states=[]
   for name,page in [('014',a),('015',q)]:
    fixture(page,t);page.bring_to_front();page.wait_for_timeout(150);page.evaluate('scene();combatArt();updateHUD()');page.wait_for_timeout(100)
    raw=bytes_canvas(page);(out/f'{name}_tier{t}_{w}_canvas.png').write_bytes(raw);page.screenshot(path=str(out/f'{name}_tier{t}_{w}.png'));frames.append(Image.open(io.BytesIO(raw)).convert('RGB'));states.append(page.evaluate('JSON.stringify({hero,foes,drops})'))
   diff=ImageChops.difference(*frames);changed=sum(x!=(0,0,0) for x in diff.getdata());assert states[0]==states[1];assert (changed==0 if t==1 else changed>0),(t,w,changed);diff.save(out/f'diff_tier{t}_{w}.png');pairs.append({'tier':t,'viewport':[w,h],'changed_canvas_pixels':changed,'total_canvas_pixels':frames[0].width*frames[0].height,'same_state':True})
  a.close();q.close()
 q=make(b,p/'index.html',1280,800);fixture(q,4)
 # Actual building output, not an opacity check on a prefilled background.
 for variant in ['cathedral','chapel','keep','hall','market','smith','inn','townhouse','guild','cottage','granary']:
  raw=q.evaluate('''v=>{c.width=100;c.height=100;g.imageSmoothingEnabled=false;building({x:20,y:52,w:43,h:31,variant:v,kind:2});let data=c.toDataURL();c.width=W;c.height=H;g.imageSmoothingEnabled=false;return data}''',variant)
  buf=base64.b64decode(raw.split(',')[1]);im=Image.open(io.BytesIO(buf)).convert('RGBA');n=sum(a>0 for *_,a in im.getdata());assert n>200,(variant,n);(out/f'asset_{variant}.png').write_bytes(buf);occupancy.append({'variant':variant,'pixels':n,'sha256':hashlib.sha256(buf).hexdigest()})
 assert len({x['sha256'] for x in occupancy})==len(occupancy)
 # Negative control: a removed renderer must produce no occupancy.
 empty=q.evaluate('''()=>{let keep=building;building=()=>{};c.width=100;c.height=100;building({x:20,y:52,w:43,h:31,variant:'cathedral',kind:2});let a=g.getImageData(0,0,100,100).data,n=0;for(let i=3;i<a.length;i+=4)n+=a[i]>0;building=keep;c.width=W;c.height=H;g.imageSmoothingEnabled=false;return n}''');assert empty==0
 # Dispatch coverage from actual scene calls, one city per tier.
 dispatch={}
 for t in [2,3,4]:
  fixture(q,t); dispatch[t]=q.evaluate('''()=>{let f=building,seen=[];building=h=>{seen.push(h.variant);f(h)};try{scene()}finally{building=f}return [...new Set(seen)].sort()}''');assert dispatch[t]
 q.evaluate('home();artLab()');q.bring_to_front();q.wait_for_timeout(200);q.locator('#menu').screenshot(path=str(out/'component_lab.png'));q.close();b.close()
assert not errors,errors
results={'baseline_blob':hashblob(p/'base.html'),'candidate_blob':hashblob(p/'index.html'),'paired_canvas_frames':pairs,'asset_occupancy':occupancy,'negative_control_empty_pixels':empty,'scene_dispatch':dispatch,'errors':errors,'limitations':['RAF disabled for deterministic frames','mock storage','not normal gameplay recording','not performance benchmark']}
(out/'review15.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
