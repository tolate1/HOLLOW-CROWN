from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 check('three distinct geometry plans',q.evaluate('new Set([2,3,4].map(t=>JSON.stringify(cityPlan(t).houses.map(h=>[h.x,h.y,h.w,h.h])))).size===3'))
 check('geometry caches isolated by tier',q.evaluate('cityPlan(2)===cityPlan(2)&&cityPlan(2)!==cityPlan(3)&&cityPlan(4)===cityPlan(12)'))
 check('all three roof types in actual city',q.evaluate('new Set(cityPlan(2).houses.map(h=>h.roof10)).size===3'))
 for tier in [2,3,4]:
  q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);drops=[];scene();combatArt();updateHUD()')
  check(f'tier {tier} deterministic cached paving',q.evaluate('(()=>{scene();let a=c.toDataURL();roadTiles10.clear();scene();return a===c.toDataURL()})()'))
  check(f'tier {tier} no state mutation',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();return a===JSON.stringify({hero,foes,drops,fx})})()'))
  q.screenshot(path=str(p/f'district_{tier}.png'))
 q.evaluate('home();artLab()');check('atlas uses new roof variants',q.evaluate('document.querySelector("#atlas")!==null&&roofMode10===null'));q.screenshot(path=str(p/'atlas.png'))
 check('no JS errors',not errors);b.close()
(p/'tests_living.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
