from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 check('five distinct facade variants',q.evaluate('Object.keys(roofColors13).length===5'))
 for tier in [2,3,4]:
  q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);clock=500;scene();combatArt();updateHUD()')
  check(f'tier {tier} render pure',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops});scene();return a===JSON.stringify({hero,foes,drops})})()'))
  check(f'tier {tier} deterministic image',q.evaluate('(()=>{scene();let a=c.toDataURL();scene();return a===c.toDataURL()})()'))
  q.screenshot(path=str(p/f'architecture_{tier}.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.bring_to_front();q.wait_for_timeout(200);q.evaluate('scene();combatArt()');q.screenshot(path=str(p/'architecture_mobile.png'))
 q.evaluate('home();artLab()');check('shared facade atlas',q.evaluate("(()=>{let a=$('#facades13');return a.width===240&&a.height===160&&a.getContext('2d').getImageData(120,50,1,1).data[3]===255&&c.width===W&&c.height===H})()"));(p/'facades13.png').write_bytes(base64.b64decode(q.evaluate("$('#facades13').toDataURL()").split(',')[1]));check('no JS errors',not errors);b.close()
(p/'tests_arch13.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
