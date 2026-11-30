"""Real HTTP-origin stage progression, actual attack/drop collection, and persisted reload."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,time,platform
p=Path(__file__).parent;out=p/'qa18';out.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(p)))
Thread(target=server.serve_forever,daemon=True).start()
checks=[];errors=[];stages=[]
def check(n,r):
 assert r,n
 checks.append(n)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded')
  check('real HTTP origin serves candidate',q.locator('#menu').count()==1)
  q.get_by_text('Играть',exact=False).first.click();q.get_by_role('button',name='Начать',exact=True).first.click()
  q.wait_for_function('playing')
  for stage in [1,2,3,4]:
   q.evaluate(f'''()=>{{hero.stage={stage};hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{{x:235,y:145,hp:1,max:1,cd:9,type:"guard"}}];drops=[];fx=[];cool=0;attackWind=0;dodgeTime=0;dodgeCD=0;facing=0;save()}}''')
   q.keyboard.press('Space')
   q.wait_for_function('foes.length===1&&foes[0].hp===0',timeout=10000)
   check(f'stage {stage}: real attack input defeats target',q.evaluate('foes[0].hp===0&&hero.kills>=1'))
   q.keyboard.down('ArrowRight')
   try:q.wait_for_function('drops.length===0',timeout=10000)
   finally:q.keyboard.up('ArrowRight')
   q.wait_for_function('!playing&&document.querySelector("#menu").textContent.includes("Поселение пало")',timeout=10000)
   check(f'stage {stage}: loot collection triggers stage completion',q.evaluate('drops.length===0&&document.querySelector("#menu").textContent.includes("Поселение пало")'))
   stages.append(stage)
   if stage<4:
    q.get_by_role('button',name='Продолжить поход',exact=True).click()
    q.wait_for_function(f'playing&&hero.stage==={stage+1}',timeout=10000)
    check(f'stage {stage+1}: actual Continue transition advances campaign',q.evaluate(f'playing&&hero.stage==={stage+1}'))
  saved=q.evaluate('({stage:hero.stage,kills:hero.kills,gold:hero.gold})')
  q.reload();q.get_by_text('Играть',exact=False).first.click();q.get_by_role('button',name='Продолжить',exact=True).first.click()
  q.wait_for_function('playing&&hero.stage===4',timeout=10000)
  restored=q.evaluate('({stage:hero.stage,kills:hero.kills,gold:hero.gold})')
  check('real reload restores progressed stage, kills and collected gold',restored==saved)
  check('no JavaScript page errors',not errors)
  report={'status':'passed','browser':b.version,'platform':platform.platform(),'stages':stages,'saved':saved,'restored':restored,'checks':checks,'errors':errors,'limitations':['Each stage uses a one-enemy controlled fixture to exercise the real attack, loot, completion, Continue and save paths.','This is a progression-path test, not a full unassisted campaign playthrough or physical-phone test.']}
  (out/'campaign18.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));b.close()
except Exception as e:
 (out/'campaign18.json').write_text(json.dumps({'status':'failed','checks':checks,'errors':errors,'error':str(e)},indent=2));raise
finally:
 server.shutdown()
