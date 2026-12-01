import json, io, base64, hashlib
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review21';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text())
 return q
def raw(q):
 return Image.open(io.BytesIO(base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1]))).convert('RGBA')
def fixture(q,t):
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{{x:234,y:145,hp:8,max:8,cd:9,type:"guard"}},{{x:204,y:169,hp:8,max:8,cd:9,type:"knight"}},{{x:200,y:119,hp:8,max:8,cd:9,type:"scout"}}];drops=[];fx=[];clock=500;cool=0;attackWind=0;dodgeCD=0;dodgeTime=0;facing=0;scene();combatArt();updateHUD()')
def state(q):return q.evaluate('JSON.stringify({hero,foes,drops,fx,attackWind,cool,dodgeTime,dodgeCD})')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base21.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:fixture(page,t)
   for phase,cmd in [('idle',''),('wind','attack()'),('impact','combatStep(.14)'),('decay','battleTick(.10)')]:
    for page in [a,q]:
     page.evaluate(cmd+';scene();combatArt();updateHUD()');page.bring_to_front();page.screenshot(path=str(out/f'{("before" if page==a else "after")}_{t}_{w}_{phase}.png'))
    check(f'{w} tier {t} {phase}: exact simulation equality',state(a)==state(q))
    check(f'{w} tier {t} {phase}: render changed',ImageChops.difference(raw(a).convert('RGB'),raw(q).convert('RGB')).getbbox() is not None)
   check(f'{w} tier {t}: render pure',q.evaluate('''()=>{let s=JSON.stringify({hero,foes,drops,fx});scene();combatArt();return s===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1}'''))
  a.close();q.close()
 q=make(b,p/'index.html',1280,800);q.evaluate('start(0);hero.stage=3;hero.x=60;hero.y=65;settings.motion=true')
 hashes={}
 for kind in ['hero','guard','scout','knight']:
  for direction in range(4):
   q.evaluate('''([kind,d])=>{g.clearRect(0,0,W,H);character21(60,65,kind,[0,Math.PI/2,Math.PI,-Math.PI/2][d],false,'idle',0,0,0)}''',[kind,direction])
   im=raw(q);bb=im.getchannel('A').getbbox();check(f'{kind} {direction}: native bounds',bb is not None and bb[0]>=20 and bb[2]<=105 and bb[1]>=20 and bb[3]<=85)
   crop=im.crop((20,20,105,85));crop.save(out/f'sprite_{kind}_{direction}.png');hashes[(kind,direction)]=hashlib.sha256(crop.tobytes()).hexdigest()
 check('16 directional class rasters distinct',len(set(hashes.values()))==16)
 check('six unique walk poses',q.evaluate('''()=>new Set([0,88,176,264,352,440].map(t=>{g.clearRect(0,0,W,H);character21(60,65,'hero',0,true,'idle',0,0,t);return c.toDataURL()})).size===6'''))
 check('three distinct weapon shapes',q.evaluate('''()=>new Set([0,1,2].map(i=>{g.clearRect(0,0,W,H);character21(60,65,'hero',0,false,'idle',0,i,0);return c.toDataURL()})).size===3'''))
 check('motion disabled walk is static',q.evaluate('''()=>{settings.motion=false;let frames=[0,88,176,264,352,440].map(t=>{g.clearRect(0,0,W,H);character21(60,65,'hero',0,true,'idle',0,0,t);return c.toDataURL()});settings.motion=true;return new Set(frames).size===1}'''))
 q.evaluate('home();artLab()');check('live class atlas exists',q.locator('#actor21atlas').count()==1);q.locator('#actor21atlas').scroll_into_view_if_needed();q.locator('#actor21atlas').screenshot(path=str(out/'atlas.png'))
 q.close();b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print('review21',len(checks),'passed')
