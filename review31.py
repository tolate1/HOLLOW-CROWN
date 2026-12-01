from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
import json,base64,io
p=Path(__file__).parent;out=p/'review31';out.mkdir(exist_ok=True)
checks=[];errors=[];pairs=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text());return q
def decode(s):return Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')
def img(q):return decode(q.evaluate('c.toDataURL()'))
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
  a=make(b,p/'base31.html',w,h);q=make(b,p/'index.html',w,h)
  for t in (1,2,3,4):
   for page in (a,q):page.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;foes=[];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
   check(f'{w} {t} unchanged state/nav',assert_compatible_state(a,q))
   before,after=img(a),img(q);n=sum(v!=(0,0,0) for v in ImageChops.difference(before,after).getdata())
   check(f'{w} {t} village unchanged or city visible change',n==0 if t==1 else n>10)
   for label,page in [('before',a),('after',q)]:
    page.bring_to_front();page.screenshot(path=str(out/f'{label}_{t}_{w}.png'))
   if t>1:
    plan=q.evaluate('(t)=>{const p=streetPlan31(t);return {marks:p.marks,signs:p.signs.length,safe:p.marks.every(m=>!solidAt(m.x,m.y,t,9)&&[[-8,-6],[8,-6],[-8,6],[8,6]].every(([dx,dy])=>precinctAt28(t,m.x+dx,m.y+dy)?.id===m.id)),mounted:p.signs.every(s=>solidAt(s.x,s.y,t,0)),cache:streetLayer31(t)===streetLayer31(t)}}',t)
    check(f'{w} {t} safe authored placements',plan['safe'] and plan['mounted'] and len(plan['marks'])>=2 and plan['signs']>=3)
    check(f'{w} {t} cached layer',plan['cache'])
    check(f'{w} {t} state restoration',q.evaluate('g.globalAlpha===1'))
    q.evaluate('scene();combatArt()');check(f'{w} {t} deterministic warm raster',img(q).tobytes()==after.tobytes())
    for label,page in [('before',a),('after',q)]:
     decode(page.evaluate(f'renderDistrict18({t}).toDataURL()')).save(out/f'district_{label}_{t}_{w}.png')
    pairs.append({'viewport':w,'tier':t,'changed_pixels':n,'plan':plan})
  a.close();q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'errors':errors},indent=2))
print('review31',len(checks),'passed')
