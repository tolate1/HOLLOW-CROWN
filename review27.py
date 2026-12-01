import json,base64,io
from pathlib import Path
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review27';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text());return q
def raster(q):return Image.open(io.BytesIO(base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1]))).convert('RGB')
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
  a=make(b,p/'base27.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:page.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;foes=[];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
   check(f'{w} tier {t} state/nav identity',assert_compatible_state(a,q))
   d=ImageChops.difference(raster(a),raster(q));changed=sum(v!=(0,0,0) for v in d.getdata())
   check(f'{w} tier {t} intended scope',changed==0 if t==1 else changed>100)
   pairs.append({'viewport':w,'tier':t,'changed':changed})
   for name,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{name}_{t}_{w}.png'))
   check('warm render deterministic and pure',q.evaluate('''()=>{let s=JSON.stringify({hero,foes,drops,fx}),a=c.toDataURL();scene();combatArt();return a===c.toDataURL()&&s===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1}'''))
  for page in [a,q]:
   page.evaluate('hero.stage=2;hero.contract25={stage:2,id:"road",visited:[],kills:0,target:null,need:0,claimed:false};let p=roadPlan25(2)[0];hero.x=p.x;hero.y=p.y;foes=[];hold25={site:0,time:.6};scene();combatArt();updateHUD()')
  for name,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{name}_capture_{w}.png'))
  check('capture UI shows real 50 percent',q.evaluate('contractHUD25.v.textContent==="50%"'))
  check('capture state unchanged',assert_compatible_state(a,q))
  q.evaluate('foes=[{x:hero.x+5,y:hero.y,hp:3,max:3,type:"guard",cd:9}];scene();combatArt();updateHUD()')
  check('threat shown rather than false progress',q.evaluate('contractHUD25.v.textContent==="Угроза"'))
  q.screenshot(path=str(out/f'threat_{w}.png'))
  for t in [2,3,4]:
   check(f'{t}: mounted lights valid',q.evaluate(f'lamps27({t}).length>=2&&lamps27({t}).some(p=>p.kind!=="inlay")&&lamps27({t}).every(p=>!solidAt(p.x,p.y,{t},1))'))
  check('static shadows bounded',q.evaluate('shadeCache27.size<=3&&lampCache27.size<=3'))
  a.close();q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'errors':errors},indent=2));print('review27',len(checks),'passed')
