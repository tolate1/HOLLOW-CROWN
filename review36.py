from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review36';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base37.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
for(const r of links36){
 const a=roadGate36(r,0),b=roadGate36(r,1);
 check(r.id+' route clear',!roadBlocked36(r,a.x,a.y)&&!roadBlocked36(r,b.x,b.y)&&Array.from({length:151},(_,i)=>-220+i*5).every(x=>!roadBlocked36(r,x,roadY36(r,x))));
 check(r.id+' deterministic trees',roadPlan36(r)===roadPlan36(r)&&roadPlan36(r).trees.length>20)
}
check('distinct geography',new Set(links36.map(r=>JSON.stringify(roadPlan36(r).trees))).size===3);
saves[0]=null;startWorld35(0);foes=[{x:100,y:145,hp:0,max:5,type:'guard'}];drops=[{x:120,y:145,gold:19,item:null}];let p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;
check('enter physical road',interact35()&&road36()?.id==='ash-road'&&hero.stage===1&&foes.length===0&&drops.length===0);
let r=road36(),a=roadGate36(r,0),b=roadGate36(r,1);
hero.x=100;hero.y=roadY36(r,100);check('no remote travel',!interact35());save();start(0);check('road reload position',road36()?.id==='ash-road'&&hero.x===100);
hero.x=b.x;hero.y=b.y;check('reach next region',interact35()&&!road36()&&hero.stage===2&&foes.length>0);
foes=[];drops=[];p=worldPlan35(2).west;hero.x=p.x;hero.y=p.y;check('reverse road',interact35()&&road36()?.id==='ash-road');
hero.x=a.x;hero.y=a.y;check('backtrack preserves loot/dead foes',interact35()&&hero.stage===1&&!road36()&&foes[0].hp===0&&drops[0].gold===19);
check('discovery persisted',world35().visited36['ash-road']===true);
check('legacy no road',!road36({stage:1}));
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=worldPlan35(1).east.x;hero.y=worldPlan35(1).east.y;updateHUD()')
  q.locator('#interact35').click();check('actual button enters road',q.evaluate('!!road36()'))
  for j in range(3):
   q.evaluate(f'world35().road36=links36[{j}].id;hero.x=140;hero.y=roadY36(road36(),140);scene();combatArt();updateHUD()')
   q.screenshot(path=str(out/f'road_{j}_{w}.png'))
  check('bounded tile cache',q.evaluate('roadTiles36.size<=192'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review36',len(checks),'passed')
