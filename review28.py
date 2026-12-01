import json,base64,io
from pathlib import Path
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review28';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text());return q
def raster(q,expr='c.toDataURL()'):return Image.open(io.BytesIO(base64.b64decode(q.evaluate(expr).split(',')[1]))).convert('RGB')
def state(q):return q.evaluate('JSON.stringify({hero,foes,drops,fx,layout:layout(hero.stage),nav:Array.from(navGrid(hero.stage).solid),route:roadPlan25(hero.stage)})')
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
  a=make(b,p/'base28.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:page.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;foes=[];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
   check(f'{w} tier {t} state/nav identity',assert_compatible_state(a,q))
   d=ImageChops.difference(raster(a),raster(q));changed=sum(v!=(0,0,0) for v in d.getdata())
   check(f'{w} tier {t} intended scope',changed==0 if t==1 else changed>500)
   pairs.append({'viewport':w,'tier':t,'changed':changed})
   for name,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{name}_{t}_{w}.png'))
   check('warm render deterministic and pure',q.evaluate('''()=>{let s=JSON.stringify({hero,foes,drops,fx}),a=c.toDataURL();scene();combatArt();return a===c.toDataURL()&&s===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1}'''))
  for t in [2,3,4]:
   for name,page in [('before',a),('after',q)]:raster(page,f'renderDistrict18({t}).toDataURL()').save(out/f'{name}_district_{t}_{w}.png')
   check(f'{t}: precinct cache identity',q.evaluate(f'precinctLayer28({t})===precinctLayer28({t})'))
   check(f'{t}: no scattered props on paved courts',q.evaluate(f'props20({t}).every(p=>{{let z=precinctAt28({t},p.x,p.y);return !z||z.kind==="garden"||z.kind==="earth"}})'))
   check(f'{t}: curb accents excluded from paved courts',q.evaluate(f'gutterPlan26({t}).every(p=>!paved28({t},p.x,p.y))'))
   check(f'{t}: distinct authored precinct count',q.evaluate(f'precincts28[{t}].length==={t+2}'))
  check('bounded precinct cache',q.evaluate('precinctCache28.size===3'))
  a.close();q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'errors':errors},indent=2));print('review28',len(checks),'passed')
