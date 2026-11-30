from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 check('six civic renderers',q.evaluate('civic14.length===6&&new Set(civic14).size===6'))
 for tier in [2,3,4]:
  q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);clock=500;scene();combatArt();updateHUD()')
  check(f'tier {tier} state unchanged by rendering',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops});scene();return a===JSON.stringify({hero,foes,drops})})()'))
  check(f'tier {tier} canvas alpha restored',q.evaluate('g.globalAlpha===1'))
  q.screenshot(path=str(p/f'ensembles_{tier}.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.bring_to_front();q.wait_for_timeout(200);q.evaluate('scene();combatArt()');q.screenshot(path=str(p/'ensembles_mobile.png'))
 q.evaluate('home();artLab()');check('shared ensemble atlas',q.evaluate("(()=>{let a=$('#ensembles14');return a.width===270&&a.height===190&&a.getContext('2d').getImageData(120,50,1,1).data[3]===255&&c.width===W&&c.height===H})()"));(p/'ensembles14.png').write_bytes(base64.b64decode(q.evaluate("$('#ensembles14').toDataURL()").split(',')[1]));check('no JS errors',not errors);b.close()
(p/'tests_ensembles14.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
