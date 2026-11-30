import json, io, base64, subprocess
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
out=p/'review20';out.mkdir(exist_ok=True)
checks=[];pairs=[];errors=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>const storage20=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>storage20.get(k)??null,setItem:(k,v)=>storage20.set(k,v)}});window.requestAnimationFrame=()=>0;</script>'+path.read_text(),wait_until='domcontentloaded')
 return q
def fixture(q,t):
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.gold=0;foes=[{{x:214,y:120,hp:3,max:3,cd:9,type:"guard"}},{{x:214,y:170,hp:3,max:3,cd:9,type:"knight"}}];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
def raw(q):
 return Image.open(io.BytesIO(base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1]))).convert('RGB')
def state(q,t):
 return q.evaluate(f'JSON.stringify({{hero,foes,drops,fx,layout:layout({t}),grid:Array.from(navGrid({t}).solid)}})')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base20.html',w,h);q=make(b,p/'base21.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:fixture(page,t)
   x,y=raw(a),raw(q);diff=ImageChops.difference(x,y)
   changed=sum(v!=(0,0,0) for v in diff.getdata());total=x.width*x.height
   check(f'{w} tier {t}: exact state and navigation equality',state(a,t)==state(q,t))
   check(f'{w} tier {t}: intended scope',changed==0 if t==1 else changed/total>.35)
   check(f'{w} tier {t}: deterministic cold/warm cache',q.evaluate('''()=>{let s=c.toDataURL();terrainCache20.clear();stoneCache20.clear();propCache20.clear();distanceCache20.clear();lightCache20=null;scene();combatArt();return s===c.toDataURL()&&g.globalAlpha===1}'''))
   if t>=2:
    check(f'{w} tier {t}: all decorations off roads and collision',q.evaluate('props20(hero.stage).every(a=>!solidAt(a.x,a.y,hero.stage,11)&&roadDistance10(a.x,a.y,hero.stage)>=7)'))
    check(f'{w} tier {t}: darker world value',ImageStat.Stat(y.convert('L')).mean[0]<ImageStat.Stat(x.convert('L')).mean[0]-10)
   pairs.append({'tier':t,'viewport':[w,h],'changed_pixels':changed,'total':total,'mean_before':ImageStat.Stat(x.convert('L')).mean[0],'mean_after':ImageStat.Stat(y.convert('L')).mean[0]})
   for label,page in [('before',a),('after',q)]:
    page.bring_to_front();page.screenshot(path=str(out/f'{label}_tier{t}_{w}.png'))
  q.evaluate('inventory19("forge")');check(f'{w}: return action outside scroll pane',q.evaluate('!document.querySelector(".panel").contains(document.querySelector(".hc20-stickyreturn"))'))
  check(f'{w}: return visible in viewport',q.evaluate('''()=>{let r=document.querySelector(".hc20-stickyreturn").getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0}'''))
  q.screenshot(path=str(out/f'forge_{w}.png'));a.close();q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'errors':errors},indent=2))
print(json.dumps({'checks':len(checks),'pairs':pairs},indent=2))
