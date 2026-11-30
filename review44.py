from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review44';out.mkdir(exist_ok=True)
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
function fresh(){saves[0]=null;startWorld35(0);foes=[]}
function strikeAt(v){hero.x=v.x-8;hero.y=v.y;attackFacing=0;swing()}
fresh();let l=law43(),p=residentsPlan42()[0],s=residentState44(p);
check('initial neutral stats',s.hp44===10&&l.guard.hp===18&&!l.violent44);
for(let i=0;i<1000;i++)tickResidents42(.05);
let v=residentPose42(p);hero.x=v.x-8;hero.y=v.y;attackFacing=Math.PI;swing();
check('facing away cannot injure civilian',s.hp44===10&&l.assaults44===0);
strikeAt(v);check('actual fist injures resident',s.hp44===9&&l.assaults44===1&&s.fear44>0);
check('victim or guard reports violence',l.pending.some(q=>q.violent)||l.violent44);
const old=s.distance;tickResidents42(.05);check('fear reverses work route',s.distance<old);
for(let i=0;i<81;i++)tickLaw43(.05);
check('armed wanted state',l.bounty>=60&&l.violent44);
save();start(0);l=law43();s=residentState44(p);check('injury fear and bounty persist',s.hp44===9&&s.fear44>0&&l.violent44);
fresh();l=law43();let g=l.guard;hero.x=g.x-8;hero.y=g.y;attackFacing=0;swing();
check('attack guard directly escalates',g.hp===17&&l.bounty===60&&l.violent44);
hero.x=g.x-15;hero.y=g.y;tickViolence44(.05);check('guard telegraphs',g.wind44>0&&hero.hp===100);
for(let i=0;i<14;i++)tickViolence44(.05);
check('guard strikes after windup',hero.hp===91&&g.recover44>0);
g.wind44=.01;g.angle=Math.PI;dodgeTime=.2;tickViolence44(.05);check('dodge avoids guard hit',hero.hp===91);dodgeTime=0;
g.wind44=.01;g.angle=Math.PI;parry32.window=.2;parry32.face=0;tickViolence44(.05);check('parry avoids guard hit',hero.hp===91&&parry32.window===0&&parry32.charge>0);
g.wind44=0;hero.x=g.x-8;hero.y=g.y;hero.gold=l.bounty;check('fine ends armed pursuit',action35()?.kind==='fine43'&&interact35()&&!l.violent44&&l.bounty===0);
fresh();l=law43();g=l.guard;g.hp=1;strikeAt(g);
check('guard death persists, no instant respawn',g.hp===0&&g.replacement44>0&&l.fatal44===1);
check('dead guard cannot take fine',action35()?.kind!=='fine43');
save();start(0);l=law43();g=l.guard;check('fallen guard reload',g.hp===0&&g.replacement44>0);
hero.x=35;hero.y=145;g.replacement44=.01;tickViolence44(.05);check('delayed reinforcement',g.hp===18&&l.reinforcements44===1&&l.bounty>0);
fresh();l=law43();p=residentsPlan42()[0];s=residentState44(p);world35().life42.minute=1200;s.distance=0;s.hp44=1;const room=houses41()[0];hero.x=room.door.x;hero.y=room.door.y;interact35();v=residentPose42(p);strikeAt(v);
check('isolated fatal civilian attack',s.hp44===0&&residentPose42(p)===null&&l.fatal44===1);
check('no magical report without witness',l.pending.length===0&&l.bounty===0);
save();start(0);check('dead resident remains absent',residentPose42(p)===null&&residentState44(p).corpse44.place===place37());
saves[1]=null;start(1);check('legacy unaffected',!law43());
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=law43().guard.x-8;hero.y=law43().guard.y;facing=0;scene();combatArt();updateHUD()')
  q.get_by_role('button',name='Удар',exact=True).click()
  q.evaluate('combatStep(.14);scene();combatArt();updateHUD()')
  check('real attack on guard',q.evaluate('law43().guard.hp===17&&law43().violent44'))
  q.evaluate('tickViolence44(.05);scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'guard_wind_{w}x{h}.png'))
  check('actual guard telegraph',q.evaluate('law43().guard.wind44>0'))
  q.evaluate('for(let i=0;i<14;i++)tickViolence44(.05);scene();combatArt();updateHUD()')
  check('actual guard damage',q.evaluate('hero.hp===91'))
  q.screenshot(path=str(out/f'guard_hit_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review44',len(checks),'passed')
