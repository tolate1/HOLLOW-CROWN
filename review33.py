from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review33';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'index.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,value)=>out.push({name,pass:!!value});
function setup(t=2){hero={x:214,y:145,stage:t,hp:100,weapon:0,talent:0,kills:0,xp:0,level:1,gold:0,bag:[0]};playing=true;foes=[];drops=[];fx=[];cool=attackWind=dodgeCD=dodgeTime=0;facing=0;reset32();settings.volume=0}
function enemy(type,x,y,side=1){return {type,tactic33:type,side33:side,x,y,hp:20,max:20,wind:0,cd:0,angle:0}}
check('stage one exact',JSON.stringify(spawnStage(1))===JSON.stringify(spawnBefore33(1)));
for(let t of [2,3,4,8]){const a=spawnStage(t),old=spawnBefore33(t);check('roster preserved '+t,a.length===old.length&&a.every((f,i)=>f.hp===old[i].hp&&f.type===old[i].type&&f.elite23===old[i].elite23));check('ordinary roles '+t,a.every(f=>f.elite23?!f.tactic33:validTactic33(f)))}
setup();foes=[enemy('guard',232,145),enemy('guard',196,145)];combatStep(.01);check('one simultaneous wind city',foes.filter(f=>f.wind>0).length===1);
let first=foes[0],second=foes[1];first.wind=.01;combatStep(.02);check('normal damage retained',hero.hp===93);check('waiting enemy gets turn',second.wind>0);
setup(4);foes=[enemy('guard',232,145),enemy('guard',196,145),enemy('scout',214,163)];combatStep(.01);check('citadel two wind cap',foes.filter(f=>f.wind>0).length===2);
setup();let s=enemy('scout',232,145);s.cd=.7;foes=[s];let dist=Math.hypot(s.x-hero.x,s.y-hero.y);for(let i=0;i<8;i++)combatStep(.025);check('scout retreat',Math.hypot(s.x-hero.x,s.y-hero.y)>dist+1&&!s.wind&&!blocked(s.x,s.y));
setup();let k=enemy('knight',232,145);k.cd=.7;foes=[k];combatStep(.05);check('knight holds in recovery',k.x===232&&k.y===145&&!k.wind);
setup();let g1=enemy('guard',232,145),q=enemy('guard',196,145);g1.wind=.4;foes=[g1,q];let y=q.y;combatStep(.05);check('waiting guard flanks',q.y!==y&&!q.wind&&!blocked(q.x,q.y));
setup();let f=enemy('guard',232,145);foes=[f];combatStep(.01);check('lone enemy attacks',f.wind>0);f.wind=.05;activateParry32();combatStep(.06);check('tagged attack parry integration',hero.hp===100&&parry32.charge>0);
setup();let old=enemy('guard',232,145);delete old.tactic33;foes=[old];combatStep(.01);check('legacy enemy unchanged',old.wind===.48);
setup();let wall=enemy('guard',232,145);foes=[wall];const original=clearLine;clearLine=()=>false;try{combatStep(.05);check('wall cannot initiate wind',wall.wind===0)}finally{clearLine=original}
setup();let dead=enemy('guard',232,145);dead.hp=0;foes=[dead,enemy('guard',196,145)];combatStep(.01);check('dead never occupies slot',foes[1].wind>0);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('start(0);hero.stage=2;hero.x=214;hero.y=145;hero.hp=100;foes=[{x:232,y:145,hp:20,max:20,type:"guard",tactic33:"guard",side33:1,cd:0,wind:0},{x:196,y:145,hp:20,max:20,type:"scout",tactic33:"scout",side33:-1,cd:0,wind:0}];drops=[];fx=[];combatStep(.01);scene();combatArt();updateHUD()')
  q.bring_to_front();q.screenshot(path=str(out/f'formation_{w}.png'))
  check('save preserves tactics',q.evaluate('save();start(0);foes.every(f=>validTactic33(f))'))
  q.evaluate('for(let i=0;i<40;i++)combatStep(.025);scene();combatArt();updateHUD()')
  check('positions remain finite and clear',q.evaluate('foes.every(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)&&!blocked(f.x,f.y))'))
  q.screenshot(path=str(out/f'recovery_{w}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review33',len(checks),'passed')
