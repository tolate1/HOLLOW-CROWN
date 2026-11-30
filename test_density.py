from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 for tier,count in [(2,19),(3,23),(4,25)]:
  q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);clock=500;scene();combatArt();updateHUD()')
  check(f'tier {tier} has {count} physical buildings',q.evaluate(f'cityPlan({tier}).houses.length==={count}&&cityPlan({tier}).houses.every(h=>solidAt(h.x+h.w/2,h.y+h.h/2,{tier}))'))
  check(f'tier {tier} no overlapping footprints',q.evaluate('cityPlan(hero.stage).houses.every((a,i,arr)=>arr.slice(i+1).every(b=>a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y))'))
  check(f'tier {tier} suburb fronts accessible',q.evaluate('cityPlan(hero.stage).houses.filter(h=>h.suburb12).every(h=>{let x=h.x+h.w/2,y=h.y+h.h+13;return !blocked(x,y)&&pathTo(x,y,214,145,hero.stage).length>0})'))
  check(f'tier {tier} suburb apron paved',q.evaluate('cityPlan(hero.stage).houses.filter(h=>h.suburb12).every(h=>roadDistance10(h.x+h.w/2,h.y+h.h+5,hero.stage)<=0)'))
  q.screenshot(path=str(p/f'urban_{tier}.png'))
 q.evaluate('hero.x=-16;hero.y=145;scene();combatArt();updateHUD()');q.screenshot(path=str(p/'western_district.png'))
 q.evaluate('home();artLab()');check('suburb lab shared renderer',q.evaluate("(()=>{let a=$('#district12');return a.width===240&&a.height===104&&a.getContext('2d').getImageData(120,50,1,1).data[3]===255&&c.width===W&&c.height===H})()"));(p/'district_atlas.png').write_bytes(base64.b64decode(q.evaluate("$('#district12').toDataURL()").split(',')[1]));check('no JS errors',not errors);b.close()
(p/'tests_density.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
