from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0);hero.stage=4;hero.x=214;hero.y=145;foes=spawnStage(4);foes.forEach(safeSpawn);clock=500;scene();combatArt();updateHUD()')
 q.screenshot(path=str(p/'landmark_city.png'))
 check('city landmark types present',q.evaluate("['cathedral','keep','guild','smith'].every(v=>cityPlan(4).houses.some(h=>h.variant===v))"))
 check('animated smoke changes render',q.evaluate('(()=>{clock=0;scene();let a=c.toDataURL();clock=800;scene();return a!==c.toDataURL()})()'))
 check('motion off locks city smoke',q.evaluate('(()=>{settings.motion=false;clock=0;scene();let a=c.toDataURL();clock=800;scene();return a===c.toDataURL()})()'))
 check('shadow and smoke preserve drawing alpha',q.evaluate('g.globalAlpha===1'))
 check('new scene layers do not mutate state',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();return a===JSON.stringify({hero,foes,drops,fx})})()'))
 q.evaluate('home();artLab()');check('landmark lab rendered',q.evaluate("(()=>{let a=$('#landmarks11');return a.width===240&&a.height===104&&a.getContext('2d').getImageData(120,50,1,1).data[3]===255&&c.width===W&&c.height===H})()"));(p/'landmark_atlas.png').write_bytes(base64.b64decode(q.evaluate("$('#landmarks11').toDataURL()").split(',')[1]));check('no JS errors',not errors);b.close()
(p/'tests_landmarks.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
