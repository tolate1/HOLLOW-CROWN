import json, threading, tempfile, functools, shutil
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
out=p/'review19';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(name,r):
 checks.append({'name':name,'pass':bool(r)})
 assert r,name
def snap(q,name):
 q.screenshot(path=str(out/(name+'.png')))
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(p)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
   q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
   q.goto(f'http://127.0.0.1:{server.server_port}/index.html')
   check(f'{w}x{h} home nav',q.locator('nav button').count()==5)
   snap(q,f'home_{w}x{h}')
   q.get_by_role('button',name='Настройки',exact=True).click()
   q.locator('#volume19').fill('37');q.locator('#motion19').uncheck()
   check('settings persist',q.evaluate('JSON.parse(localStorage.getItem("hc.settings")).volume===37&&!JSON.parse(localStorage.getItem("hc.settings")).motion'))
   snap(q,f'settings_{w}x{h}')
   q.get_by_role('button',name='Назад').click();q.get_by_role('button',name='Играть',exact=True).click()
   snap(q,f'chronicles_{w}x{h}')
   q.get_by_role('button',name='Начать',exact=True).first.click()
   q.evaluate('hero.gold=400;hero.stage=2;hero.bag=[0,1,2];foes=[{x:470,y:145,hp:999,max:999,cd:999,type:"guard"}];safeSpawn(foes[0]);hero.hp=50;save()')
   q.get_by_role('button',name='Сумка').click();snap(q,f'gear_{w}x{h}')
   q.get_by_role('button',name='Надеть',exact=True).last.click()
   check('equip',q.evaluate('hero.weapon===2&&!playing'))
   q.get_by_role('button',name='Кузница',exact=True).click()
   snap(q,f'forge_{w}x{h}')
   check('all 3 upgrade actions',q.locator('.hc19-purchase').count()==3)
   check('purchase first rank',q.evaluate('purchase19("edge")&&hero.gold===355&&rank19("edge")===1'))
   check('second rank price',q.evaluate('quote19("edge").cost===90'))
   check('two more ranks cap',q.evaluate('purchase19("edge")&&purchase19("edge")&&hero.gold===130&&rank19("edge")===3&&!purchase19("edge")'))
   check('stride purchase',q.evaluate('purchase19("stride")&&hero.gold===80'))
   check('vow purchase',q.evaluate('purchase19("vow")&&hero.gold===20'))
   check('insufficient money and invalid id',q.evaluate('!purchase19("vow")&&!purchase19("invalid")&&hero.gold===20'))
   snap(q,f'forge_upgraded_{w}x{h}')
   q.get_by_role('button',name='Вернуться в бой').click()
   check('reject combat purchase',q.evaluate('!purchase19("stride")'))
   check('actual damage bonus',q.evaluate('''()=>{let f={x:hero.x+40,y:hero.y,hp:10,max:10,type:'guard'};damageFoe(f,2);return f.hp===5}'''))
   check('actual heal on kill, no duplicate',q.evaluate('''()=>{hero.hp=50;hero.xp=0;hero.level=1;let f={x:hero.x+40,y:hero.y,hp:1,max:1,type:'guard'};damageFoe(f,2);let hp=hero.hp;damageFoe(f,2);return hp===52&&hero.hp===hp}'''))
   check('actual dodge cooldown',q.evaluate('dodgeCD=0;attackWind=0;dodge();Math.abs(dodgeCD-1.4)<.001'))
   q.evaluate('drops=[];save()');q.reload();q.get_by_role('button',name='Играть',exact=True).click();q.get_by_role('button',name='Продолжить',exact=True).first.click()
   check('real save migration persistence',q.evaluate('rank19("edge")===3&&rank19("stride")===1&&rank19("vow")===1&&hero.gold===20'))
   q.get_by_role('button',name='Сумка').click();q.get_by_role('button',name='Кузница',exact=True).click()
   check('back returns to battle',q.get_by_role('button',name='Назад в бой').count()==1);q.get_by_role('button',name='Назад в бой').click()
   check('playing again',q.evaluate('playing'))
   q.get_by_role('button',name='Пауза').click();check('forge cannot reopen from home',q.evaluate('inventory19("forge");!inventoryOpen19&&!forgeOpen19'));check('legacy save default ranks',q.evaluate('rank19("edge",{})===0&&quote19("stride",{stage:1,gold:999}).ok===false'))
   q.close()
  b.close()
 check('no JS page errors',not errors)
finally:
 server.shutdown();(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2))
print(json.dumps({'passed':sum(c['pass'] for c in checks),'total':len(checks)},ensure_ascii=False))
