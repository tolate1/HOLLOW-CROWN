from pathlib import Path
from io import BytesIO
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 check('plaza and outside ground separation',q.evaluate('court15(214,140,4)===2&&court15(-100,0,4)===0'))
 for tier in [2,3,4]:
  q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);clock=500;scene();combatArt();updateHUD()')
  diag=q.evaluate('''(()=>{let before=c.toDataURL(),planBefore=JSON.stringify(cityPlan(hero.stage).houses),sizeBefore=courtTiles15.size,alphaBefore=g.globalAlpha;courtTiles15.clear();scene();combatArt();let after=c.toDataURL(),planAfter=JSON.stringify(cityPlan(hero.stage).houses);return {same:before===after,planSame:planBefore===planAfter,sizeBefore,sizeAfter:courtTiles15.size,alphaBefore,alphaAfter:g.globalAlpha,before,after}})()''')
  before=Image.open(BytesIO(base64.b64decode(diag['before'].split(',')[1]))).convert('RGB');after=Image.open(BytesIO(base64.b64decode(diag['after'].split(',')[1]))).convert('RGB')
  (p/'review18').mkdir(exist_ok=True)
  before.save(p/'review18'/f'court_cache_tier{tier}_before.png');after.save(p/'review18'/f'court_cache_tier{tier}_after.png')
  diff=ImageChops.difference(before,after);diff.save(p/'review18'/f'court_cache_tier{tier}_diff.png')
  print('COURT_CACHE_DIAG',json.dumps({k:v for k,v in diag.items() if k not in ('before','after')}),'bbox',diff.getbbox())
  check(f'tier {tier} courtyard cache deterministic',diag['same'])
  check(f'tier {tier} rendering leaves simulation intact',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();return a===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1})()'))
  q.screenshot(path=str(p/f'urban15_{tier}.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.wait_for_timeout(100);q.screenshot(path=str(p/'urban15_mobile.png'))
 for j in range(24):
  q.evaluate(f'clock={500+j*80};scene();combatArt()');q.screenshot(path=str(p/'video'/f'frame{j:03}.png'))
 q.evaluate('home();artLab()');check('shared roof atlas',q.evaluate("(()=>{let a=$('#roofLab15');return a.width===240&&a.height===100&&c.width===W&&c.height===H})()"));(p/'roofLab15.png').write_bytes(base64.b64decode(q.evaluate("$('#roofLab15').toDataURL()").split(',')[1]));check('no JS errors',not errors);b.close()
(p/'tests_urban15.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
