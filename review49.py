from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review49';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'index.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);foes=[];hero.x=214;hero.y=145;
check('iron baseline',weapon49(0).wind===.13&&weapon49(0).cool===.46);
check('steel wide',weapon49(1).cone<weapon49(0).cone&&weapon49(1).wind>.13);
check('dusk narrow long',weapon49(2).reach===38&&weapon49(2).cone>.25&&weapon49(2).cool>.58);
const x=hero.x,y=hero.y,a=0,tx=x+Math.cos(1.38)*20,ty=y+Math.sin(1.38)*20;
check('wide strike reaches side target',hitGeometry49(x,y,a,tx,ty,weapon49(1))&&!hitGeometry49(x,y,a,tx,ty,weapon49(0))&&!hitGeometry49(x,y,a,tx,ty,weapon49(2)));
check('long blade reaches distant target',hitGeometry49(x,y,a,x+36,y,weapon49(2))&&!hitGeometry49(x,y,a,x+36,y,weapon49(1)));
for(let id=0;id<3;id++){
 hero.weapon=id;hero.bag=[0,1,2];cool=0;attackWind=0;facing=0;foes=[{x:x+20,y,hp:20,max:20,type:'guard',cd:9,wind:0}];hero.talent=0;
 attack();const p=weapon49(id);check('weapon '+id+' real timing',attackWind===p.wind&&cool===p.cool);
 combatStep(p.wind-.02);check('weapon '+id+' no early hit',foes[0].hp===20);
 combatStep(.021);check('weapon '+id+' impact damage',foes[0].hp===20-items[id].power);
}
foes=[];hero.weapon=2;const l=law43();l.guard.x=x+20;l.guard.y=y;const hp=l.guard.hp;attackFacing=Math.PI;swing();check('local actor respects attack direction',l.guard.hp===hp);
attackFacing=0;swing();check('local guard takes same weapon base damage',l.guard.hp===hp-items[2].power);
const h=layout(1)[0];check('wall occludes weapon',!hitGeometry49(h.x-8,h.y+8,0,h.x+20,h.y+8,weapon49(2)));
trace49({x,y,a:0,t:.12,weapon08:2});check('trace executes',true);
saves[1]=null;start(1);check('legacy sword timing intact',weapon49(1).wind===.13&&weapon49(1).cool===.53&&weapon49(2).cone===.25);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  for i in range(3):
   q.evaluate('i=>{saves[0]=null;startWorld35(0);foes=[];hero.x=214;hero.y=145;hero.weapon=i;hero.bag=[0,1,2];facing=0;cool=0;attack();scene();combatArt();updateHUD()}',i)
   q.screenshot(path=str(out/f'wind_{i}_{w}x{h}.png'))
   q.evaluate('combatStep(weapon49().wind+.01);scene();combatArt();updateHUD()')
   check('actual swing trace event',q.evaluate('fx.some(e=>e.kind==="arc"&&e.weapon08===hero.weapon)'))
   q.screenshot(path=str(out/f'impact_{i}_{w}x{h}.png'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review49',len(checks),'passed')
