import json, base64, io
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review22';out.mkdir(exist_ok=True);checks=[];errors=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text())
 return q
def fixture(q):
 q.evaluate('start(0);hero.stage=4;hero.x=214;hero.y=145;hero.level=5;hero.gold=123;hero.hp=100;hero.bag=[0,1,2];foes=(typeof spawnBefore23==="function"?spawnBefore23:spawnStage)(4);foes.forEach(safeSpawn);drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  a=make(b,p/'base22.html',w,h);q=make(b,p/'index.html',w,h)
  for page in [a,q]:fixture(page)
  old22=make(b,p/'base23.html',w,h);fixture(old22)
  check(f'{w}x{h} historical 0.22 canvas unchanged',a.evaluate('c.toDataURL()')==old22.evaluate('c.toDataURL()'));old22.close()
  for label,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{label}_{w}x{h}.png'))
  check('all touch targets fit and >=44px',q.evaluate('''()=>[...document.querySelectorAll('#controls button,#hud>button')].filter(e=>!e.hidden).every(e=>{let r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1})'''))
  check('no control overlap',q.evaluate('''()=>{let r=[...document.querySelectorAll('#controls button,#hud>button,#stats')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());return r.every((a,i)=>r.slice(i+1).every(b=>a.right<=b.left+.1||b.right<=a.left+.1||a.bottom<=b.top+.1||b.bottom<=a.top+.1))}'''))
  check('health and gold match state',q.evaluate('refs22.nodes.gold.textContent==="123"&&refs22.nodes.health.getAttribute("aria-valuenow")==="100"'))
  check('HUD nodes stable across frames',q.evaluate('''()=>{let e=refs22.nodes.hp,b=refs22.strike.firstElementChild;for(let i=0;i<60;i++)updateHUD();return e===refs22.nodes.hp&&e.isConnected&&b===refs22.strike.firstElementChild}'''))
  q.evaluate('hero.hp=22;foes[0].hp=0;dodgeCD=1.1;updateHUD()')
  check('critical and cooldown state',q.evaluate('refs22.stats.classList.contains("hc22-critical")&&refs22.nodes.health.getAttribute("aria-valuenow")==="22"&&refs22.evade.disabled&&refs22.evade.querySelector("span").textContent==="1.1 с"'))
  check('actual enemy progress',q.evaluate('refs22.nodes.count.textContent===(foes.length-1)+" / "+foes.length'))
  q.screenshot(path=str(out/f'critical_{w}x{h}.png'))
  q.evaluate('foes.forEach(f=>f.hp=0);drops=[{x:245,y:145,gold:10,item:null}];updateHUD()')
  check('loot objective',q.evaluate('refs22.nodes.objective.textContent==="Соберите добычу"&&refs22.nodes.count.textContent==="1"&&refs22.nodes.progress.getAttribute("aria-valuenow")==="100"'))
  q.evaluate('drops=[];dodgeCD=0;updateHUD()')
  check('cleared objective and restored dodge',q.evaluate('refs22.nodes.objective.textContent==="Область очищена"&&!refs22.evade.disabled'))
  q.evaluate('foes=[{x:234,y:145,hp:8,max:8,cd:9,type:"guard"}];hero.hp=100;hero.talent=0;hero.weapon=0;cool=0;attackWind=0;dodgeTime=0;updateHUD()')
  q.get_by_role('button',name='Удар',exact=True).click();q.evaluate('updateHUD()');check('real strike button triggers wind',q.evaluate('attackWind>0&&foes[0].hp===8&&refs22.evade.disabled&&refs22.strike.getAttribute("aria-disabled")==="true"'))
  q.evaluate('combatStep(.14);updateHUD()');check('real strike applies existing damage',q.evaluate('foes[0].hp===6'))
  check('three weapon recovery meters use actual cooldowns',q.evaluate('''()=>{let ok=[.46,.53,.67].every((max,i)=>{hero.weapon=i;cool=max/2;updateHUD();return refs22.strike.style.getPropertyValue('--charge22')==='0.50'});hero.weapon=0;cool=0;updateHUD();return ok}'''))
  q.get_by_role('button',name='Уклонение',exact=True).click();q.evaluate('updateHUD()');check('real dodge button triggers cooldown',q.evaluate('dodgeCD>0&&refs22.evade.disabled'))
  q.get_by_role('button',name='Сумка',exact=True).click();check('three live weapon icons',q.locator('.hc22-item-art svg').count()==3);q.screenshot(path=str(out/f'gear_{w}x{h}.png'))
  q.get_by_role('button',name='Вернуться в бой').click();check('inventory returns to play',q.evaluate('playing'))
  q.get_by_role('button',name='Пауза',exact=True).click();check('pause returns to home',q.get_by_role('button',name='Играть',exact=True).is_visible())
  a.close();q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print('review22',len(checks),'passed')
