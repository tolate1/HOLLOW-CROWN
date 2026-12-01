import json,base64,io,hashlib
from pathlib import Path
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review26';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text());return q
def img(q,expr='c.toDataURL()'):
 return Image.open(io.BytesIO(base64.b64decode(q.evaluate(expr).split(',')[1]))).convert('RGBA')
def world(q,t):
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.gold=0;foes=[];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
def state(q):return q.evaluate('JSON.stringify({hero,foes,drops,fx,layout:layout(hero.stage),nav:Array.from(navGrid(hero.stage).solid),routes:roadPlan25(hero.stage)})')
# Compare historical geometry exactly, allowing only new outer-house collision cells.
def assert_compatible_state(a,q):
 old,new=json.loads(state(a)),json.loads(state(q))
 extras=q.evaluate('layout(hero.stage).filter(h=>h.outer74)')
 new['layout']=[h for h in new['layout'] if not h.get('outer74')]
 if len(old['nav'])!=len(new['nav']):return False
 bounds=q.evaluate('({x:BOUNDS.x0,y:BOUNDS.y0,cell:CELL,w:navGrid(hero.stage).w})')
 for i,(before,after) in enumerate(zip(old['nav'],new['nav'])):
  x=bounds['x']+(i%bounds['w'])*bounds['cell'];y=bounds['y']+(i//bounds['w'])*bounds['cell']
  expected=bool(before) or any(h['x']-9<x<h['x']+h['w']+17 and h['y']-8<y<h['y']+h['h']+10 for h in extras)
  if bool(after)!=expected:return False
 new['nav']=old['nav']
 return old==new
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base26.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:world(page,t)
   check(f'{t} {w}: exact simulation and navigation',assert_compatible_state(a,q))
   aa,bb=img(a),img(q);diff=ImageChops.difference(aa.convert('RGB'),bb.convert('RGB'));count=sum(v!=(0,0,0) for v in diff.getdata())
   check(f'{t} {w}: intended scope',count==0 if t==1 else count>100)
   pairs.append({'tier':t,'viewport':w,'changed_pixels':count})
   for name,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{name}_{t}_{w}.png'))
   check(f'{t} {w}: rendering pure and deterministic',q.evaluate('''()=>{let st=JSON.stringify({hero,foes,drops,fx}),a=c.toDataURL();scene();combatArt();return a===c.toDataURL()&&st===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1}'''))
  for name,page in [('before',a),('after',q)]:
   for phase,hp,timer in [('wind',30,.40),('recover',30,.50),('phase2',15,.24)]:
    page.evaluate(f'hero.stage=4;hero.x=214;hero.y=145;foes=[elite23({{x:240,y:145}},"marshal",4)];foes[0].hp={hp};foes[0].eFace23=Math.PI;foes[0].eState23="{("recover" if phase=="recover" else "wind")}";foes[0].eTimer23={timer};foes[0].ePattern23=pattern23(foes[0]);scene();combatArt();updateHUD()')
    page.bring_to_front();page.screenshot(path=str(out/f'{name}_marshal_{phase}_{w}.png'))
  check(f'{w}: boss state unchanged',assert_compatible_state(a,q))
  a.close();q.close()
 q=make(b,p/'index.html',1280,800);world(q,4)
 for t in [2,3,4]:
  check(f'{t}: road edge markers clear',q.evaluate(f'gutterPlan26({t}).length>20&&gutterPlan26({t}).every(p=>!solidAt(p.x,p.y,{t},4)&&roadDistance10(p.x,p.y,{t})<=0)'))
  q.evaluate(f'g.clearRect(0,0,W,H);drawPlaza18({t},{{x:60,y:60,w:58,h:46}})');im=img(q).crop((27,33,93,87));im.save(out/f'plaza_{t}.png')
 check('three distinct plaza rasters',len({hashlib.sha256((out/f'plaza_{t}.png').read_bytes()).hexdigest() for t in [2,3,4]})==3)
 hashes=[]
 for hp in [30,15]:
  for angle in [0,1.57079632679,3.14159265359,-1.57079632679]:
   for phase in ['approach','wind','recover']:
    q.evaluate('''([hp,a,phase])=>{g.clearRect(0,0,W,H);let f=elite23({x:80,y:80},'marshal',4);f.hp=hp;f.eFace23=a;f.eState23=phase;f.eTimer23=.25;f.ePattern23=pattern23(f);marshal26(80,80,f)}''',[hp,angle,phase])
    im=img(q);bb=im.getchannel('A').getbbox();check(f'boss {hp} {angle} {phase}: valid bounds',bb is not None and bb[0]>15 and bb[1]>15 and bb[2]<145 and bb[3]<100)
    crop=im.crop((15,15,145,100));hashes.append(hashlib.sha256(crop.tobytes()).hexdigest());crop.save(out/f'boss_{hp}_{len(hashes)}.png')
 check('24 phase/direction/health rasters distinct',len(set(hashes))==24)
 check('distinct locked thrust vs sweep pose',q.evaluate('''()=>{let f=elite23({x:80,y:80},"marshal",4);f.eState23="wind";f.eTimer23=.25;f.eMode23="sweep";g.clearRect(0,0,W,H);marshal26(80,80,f);let a=c.toDataURL();f.eMode23="thrust";g.clearRect(0,0,W,H);marshal26(80,80,f);return a!==c.toDataURL()}'''))
 check('gutter cache bounded to three layers',q.evaluate('gutterLayers26.size<=3'))
 q.close();b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'errors':errors},indent=2));print('review26',len(checks),'passed')
