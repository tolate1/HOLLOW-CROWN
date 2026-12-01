from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent
checks=[]; errors=[]
def check(name,result):
 assert result,name
 checks.append(name)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 def load(file):
  q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+file.read_text());q.evaluate('start(0);clock=0;last=0;scene()');return q
 a=load(p/'base16.html');q=load(p/'index.html');a.bring_to_front();a.evaluate('actor=()=>{};scene()');import base64; (p/'village_before.png').write_bytes(base64.b64decode(a.evaluate('c.toDataURL()').split(',')[1]));q.bring_to_front();q.evaluate('window.restoreActor08=actor;actor=()=>{};scene()');(p/'village_after.png').write_bytes(base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1]));from PIL import Image,ImageChops;diff=ImageChops.difference(Image.open(p/'village_before.png').convert('RGB'),Image.open(p/'village_after.png').convert('RGB'));print('village pixel bounds',diff.getbbox());check('village scenery pixel regression (actors suppressed)',diff.getbbox() is None);q.evaluate('actor=window.restoreActor08');check('village state regression',a.evaluate('JSON.stringify({hero,foes,drops})')==q.evaluate('JSON.stringify({hero,foes,drops})'))
 for stage in [2,3,4,12]:
  q.evaluate(f'hero.stage={stage};hero.x=214;hero.y=145;foes=spawnStage(hero.stage);foes.forEach(safeSpawn);drops=[];scene();combatArt();updateHUD()')
  check(f'tier {stage}: spawn clear',q.evaluate('foes.every(f=>!blocked(f.x,f.y))&&!blocked(hero.x,hero.y)'))
  check(f'tier {stage}: wall and gates',q.evaluate('blocked(38,60)&&blocked(100,5)&&blocked(436,250)&&!blocked(38,145)&&!blocked(214,5)&&!blocked(436,145)&&!blocked(214,321)'))
  check(f'tier {stage}: path through gates',q.evaluate('[[15,145],[214,-20],[470,145],[214,350]].every(([x,y])=>{let r=pathTo(x,y,214,145,hero.stage);return r.length>0&&r.every(p=>!blocked(p.x,p.y))&&Math.hypot(r.at(-1).x-214,r.at(-1).y-145)<8})'))
  check(f'tier {stage}: connected navigation grid',q.evaluate('''(()=>{let {w,h,solid}=navGrid(hero.stage),i=Math.round((145-BOUNDS.y0)/CELL)*w+Math.round((214-BOUNDS.x0)/CELL),todo=[i],seen=new Set(todo);for(let j=0;j<todo.length;j++){let z=todo[j],x=z%w,y=Math.floor(z/w);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,c=y+dy,k=c*w+a;if(a>=0&&a<w&&c>=0&&c<h&&!solid[k]&&!seen.has(k)){seen.add(k);todo.push(k)}}}return solid.every((v,k)=>v||seen.has(k))})()'''))
  if stage==2:q.screenshot(path=str(p/'city_center.png'))
  if stage==4:q.screenshot(path=str(p/'citadel.png'))
 q.evaluate('hero.stage=3;hero.x=70;hero.y=40;drops=[{x:70,y:40,gold:17,item:null}];foes=[{x:70,y:40,hp:3,max:3,type:"guard"}];save();start(0)');check('legacy save relocation incl loot',q.evaluate('!blocked(hero.x,hero.y)&&foes.every(f=>!blocked(f.x,f.y))&&drops.every(d=>!blocked(d.x,d.y))&&drops[0].gold===17'))
 q.evaluate('hero.stage=3;hero.x=214;hero.y=145;foes=spawnStage(3);foes.forEach(safeSpawn);scene();combatArt();updateHUD()');q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.bring_to_front();q.wait_for_timeout(200);q.evaluate('scene();combatArt()');q.wait_for_timeout(200);q.screenshot(path=str(p/'city_mobile.png'));check('mobile controls fit',q.evaluate('[...document.querySelectorAll("#controls button")].every(b=>{let r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})'))
 check('no JS errors',not errors);b.close()
(p/'tests_city.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2));print(len(checks),checks)
