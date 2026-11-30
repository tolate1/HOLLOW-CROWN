from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review35';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base36.html').read_text())
  q.get_by_role('button',name='Играть',exact=True).click()
  q.get_by_role('button',name='Открытый мир',exact=True).first.click()
  check('real UI starts unarmed',q.evaluate('playing&&hero.weapon===-1&&hero.bag.length===0&&!!world35()'))
  q.evaluate('scene();combatArt();updateHUD()');q.bring_to_front();q.screenshot(path=str(out/f'begin_{w}x{h}.png'))
  q.evaluate('foes=[];hero.x=worldPlan35(1).cache.x;hero.y=worldPlan35(1).cache.y;scene();combatArt();updateHUD()')
  check('real interaction visible',q.locator('#interact35').is_visible())
  q.screenshot(path=str(out/f'cache_{w}x{h}.png'));q.locator('#interact35').click()
  check('button picks up weapon',q.evaluate('hero.weapon===0&&world35().cacheTaken'))
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
for(let t=1;t<=4;t++){let p=worldPlan35(t);check('gate reachability '+t,!!p.west&&!!p.east&&!solidAt(p.west.x,p.west.y,t,8)&&!solidAt(p.east.x,p.east.y,t,8))}
saves[0]=null;check('new world starts',startWorld35(0));check('unarmed and empty',hero.weapon===-1&&hero.bag.length===0&&hero.gold===0&&!!world35());
check('cannot overwrite',!startWorld35(0));check('unarmed parry unavailable',!activateParry32());
let p=worldPlan35(1);check('cache exists',!!p.cache);foes=[];hero.x=p.cache.x;hero.y=p.cache.y;check('real pickup',interact35()&&hero.weapon===0&&hero.bag.length===1&&world35().cacheTaken);
check('no duplicate cache',!interact35()&&hero.bag.length===1);
foes=[{x:100,y:145,hp:0,max:5,type:'guard'}];drops=[{x:120,y:145,gold:19,item:null}];hero.x=p.east.x;hero.y=p.east.y;check('travel without clear',interact35()&&hero.stage===2&&foes.length>0);
let q=worldPlan35(2);foes=[];drops=[];hero.x=q.west.x;hero.y=q.west.y;check('backtrack',interact35()&&hero.stage===1&&foes[0].hp===0&&drops[0].gold===19);
check('cache remains collected',world35().cacheTaken&&hero.bag.length===1);
save();start(0);check('world state persists',world35().cacheTaken&&hero.stage===1&&drops[0].gold===19);
foes=[];drops=[];check('world does not auto clear',!finishReady34());
hero.weapon=-1;hero.bag=[];hero.x=214;hero.y=145;foes=[{x:225,y:145,hp:8,max:8,type:'guard',cd:9}];cool=0;attackWind=0;attack();combatStep(.14);check('unarmed damage',foes[0].hp===7);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review35',len(checks),'passed')
