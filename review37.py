from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review37';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base38.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
check('five unique roads',links36.length===5&&new Set(links36.map(r=>r.id)).size===5);
for(const r of branches37)for(const stage of [r.a,r.b]){
 const p=branchGate37(r,stage),base=worldPlan35(stage);
 check(r.id+' gate '+stage,!!p&&!solidAt(p.x,p.y,stage,8)&&[base.west,base.east].every(q=>Math.hypot(p.x-q.x,p.y-q.y)>35))
}
for(const r of branches37)check(r.id+' passable',Array.from({length:151},(_,i)=>-220+i*5).every(x=>!roadBlocked36(r,x,roadY36(r,x))));
saves[0]=null;check('start',startWorld35(0));check('initial discovery',world35().discovered37['settlement:1']===true);
let r=branches37[0],p=branchGate37(r,1);foes=[];drops=[{x:35,y:145,gold:17,item:null}];hero.x=p.x;hero.y=p.y;
check('branch action',action35()?.target===3);
check('enter branch',interact35()&&place37()==='road:river-path'&&world35().discovered37['road:river-path']);
hero.x=155;hero.y=roadY36(r,155);let pos=worldPosition37();check('world coordinate interpolation',pos.x===0&&Math.abs(pos.y-.5)<1e-8);
save();start(0);check('reload in branch',place37()==='road:river-path'&&hero.x===155);
let end=roadGate36(r,1);hero.x=end.x;hero.y=end.y;check('arrival at branch gate',interact35()&&hero.stage===3&&hero.x===branchGate37(r,3).x&&hero.y===branchGate37(r,3).y);
check('destination discovered',world35().discovered37['settlement:3']);
foes=[];check('reverse branch',interact35()&&road36()?.id==='river-path');end=roadGate36(r,0);hero.x=end.x;hero.y=end.y;check('persistent village',interact35()&&hero.stage===1&&drops[0].gold===17);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('foes=[];hero.x=branchGate37(branches37[0],1).x;hero.y=branchGate37(branches37[0],1).y;scene();combatArt();updateHUD()')
  check('branch interaction visible',q.locator('#interact35').is_visible())
  check('visible interact/control bounds',q.evaluate('''()=>[...document.querySelectorAll('#controls button,#hud>button')].filter(e=>!e.hidden).every(e=>{let r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1})'''))
  check('visible interact no overlap',q.evaluate('''()=>{let a=[...document.querySelectorAll('#controls button,#hud>button,#stats')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());return a.every((r,i)=>a.slice(i+1).every(s=>r.right<=s.left+.1||s.right<=r.left+.1||r.bottom<=s.top+.1||s.bottom<=r.top+.1))}'''))
  q.screenshot(path=str(out/f'gate_{w}x{h}.png'));q.locator('#interact35').click();check('actual branch button',q.evaluate('place37()==="road:river-path"'))
  q.evaluate('hero.x=140;hero.y=roadY36(road36(),140);scene();combatArt();updateHUD()');q.screenshot(path=str(out/f'branch_{w}x{h}.png'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review37',len(checks),'passed')
