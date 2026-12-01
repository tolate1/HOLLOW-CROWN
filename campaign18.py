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
  q.locator('nav button').first.click();q.get_by_role('button',name='Начать',exact=True).first.click()
  q.wait_for_function('playing')
  for stage in [1,2,3,4]:
   check(f'stage {stage}: actual stage active before fixture',q.evaluate(f'playing&&hero.stage==={stage}'))
   if stage==4:
    saved=q.evaluate('({stage:hero.stage,kills:hero.kills,gold:hero.gold,level:hero.level})')
    q.reload();q.locator('nav button').first.click();q.get_by_role('button',name='Продолжить',exact=True).first.click()
    q.wait_for_function('playing&&hero.stage===4',timeout=10000)
    restored=q.evaluate('({stage:hero.stage,kills:hero.kills,gold:hero.gold,level:hero.level})')
    check('real reload restores active stage, kills, level and gold',restored==saved)
   previous=q.evaluate('({kills:hero.kills,gold:hero.gold})')
   q.evaluate('''()=>{let point=[[214,145],[190,145],[100,140],[214,160]].find(([x,y])=>!blocked(x,y)&&!blocked(x+27,y)&&clearLine(x,y,x+27,y));if(!point)throw Error("no open encounter lane");let [x,y]=point;hero.x=x;hero.y=y;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{x:x+27,y,hp:1,max:1,cd:9,type:"guard"}];drops=[];fx=[];cool=0;attackWind=0;dodgeTime=0;dodgeCD=0;facing=0;save()}''')
   q.keyboard.press('Space')
   q.wait_for_function(f'hero.kills==={previous["kills"]+1}',timeout=10000)
   check(f'stage {stage}: real attack input defeats target',q.evaluate('foes[0].hp===0'))
   if q.evaluate('drops.length>0'):
    q.keyboard.down('ArrowRight')
    try:q.wait_for_function('drops.length===0',timeout=10000)
    finally:q.keyboard.up('ArrowRight')
   if stage==2:
    check('new siege does not auto-complete after ordinary loot',q.evaluate('playing&&mission34()&&progress34()===0'))
    for j in range(2):
     q.evaluate(f'hero.x=plan34()[{j}].x;hero.y=plan34()[{j}].y')
     q.wait_for_function(f'progress34()==={j+1}',timeout=10000)
    q.evaluate('hero.x=plan34()[2].x;hero.y=plan34()[2].y')
   q.wait_for_function('!playing&&document.querySelector("#menu").textContent.includes("Поселение пало")',timeout=10000)
   check(f'stage {stage}: loot collection increases gold and completes stage',q.evaluate(f'drops.length===0&&hero.gold>{previous["gold"]}'))
   stages.append(stage)
   if stage<4:
    q.get_by_role('button',name='Продолжить поход',exact=True).click()
    q.wait_for_function(f'playing&&hero.stage==={stage+1}',timeout=10000)
    check(f'stage {stage+1}: actual Continue transition advances campaign',q.evaluate(f'playing&&hero.stage==={stage+1}'))
  check('no JavaScript page errors',not errors)
  report={'status':'passed','browser':b.version,'platform':platform.platform(),'stages':stages,'saved':saved,'restored':restored,'checks':checks,'errors':errors,'limitations':['Each stage uses a one-enemy controlled fixture to exercise the real attack, loot, completion, Continue and save paths.','This is a progression-path test, not a full unassisted campaign playthrough or physical-phone test.']}
  (out/'campaign18.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));b.close()
except Exception as e:
 (out/'campaign18.json').write_text(json.dumps({'status':'failed','checks':checks,'errors':errors,'error':str(e)},indent=2));raise
finally:
 server.shutdown()
