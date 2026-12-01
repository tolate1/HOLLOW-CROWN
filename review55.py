from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review55';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)));q.add_init_script('window.requestAnimationFrame=()=>0')
  q.goto(url)
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);foes=[];
const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];
const l=cityLaw55(),g=l.guard;check('city law starts neutral',l.bounty===0&&g.hp===24&&validCityLaw55(l));
for(let i=0;i<1000;i++)tickTown54(.05);
const baker=townPlans54get().find(p=>p.shop==='food'),v=townPose54(baker);
hero.x=v.x-8;hero.y=v.y;attackFacing=Math.PI;swing();check('wrong direction misses resident',townState55(baker.id).hp===10);
attackFacing=0;swing();check('actual attack injures resident',townState55(baker.id).hp===9&&townState55(baker.id).fear>0);
check('witness or guard reports',l.pending.length>0||l.bounty>0);
const before=town54().people[baker.id];tickTown54(.05);check('injured resident flees work',town54().people[baker.id]<before);
for(let i=0;i<81;i++)tickCityLaw55(.05);check('delayed city bounty',l.bounty>=60&&law43().bounty===0);
check('wanted player cannot trade',!nearShop54('food')&&!nearShop54('armor'));
g.x=214;g.y=145;g.wind44=0;g.recover44=0;hero.x=229;hero.y=145;hero.hp=100;tickCityLaw55(.05);check('city watch telegraphs',g.wind44===.65);
for(let i=0;i<14;i++)tickCityLaw55(.05);check('guard damage unchanged',hero.hp===91&&g.recover44>0);
g.wind44=.01;g.angle=0;dodgeTime=.2;tickCityLaw55(.05);check('dodge avoids city guard',hero.hp===91);dodgeTime=0;
g.wind44=0;hero.gold=l.bounty;check('pay local fine',action35()?.kind==='fine55'&&interact35()&&l.bounty===0&&hero.gold===0&&law43().bounty===0);
hero.x=g.x-8;hero.y=g.y;attackFacing=0;swing();check('attack watch instant bounty',g.hp===23&&l.bounty===60);
const s=townState55(baker.id);s.hp=0;s.corpse={x:v.x,y:v.y};check('dead town resident absent',townPose54(baker)===null&&!nearShop54('food'));
save();check('full city snapshot validates',validSlot45(saves[0])&&loadChronicles45().slots[0]?.world35?.law55?.bounty===60);
start(0);check('reload persistent city law',cityLaw55().bounty===60&&townState55(baker.id).hp===0);
const west=worldPlan35(2).west;hero.x=west.x;hero.y=west.y;foes=[];check('leave city with bounty',interact35()&&!!road36()&&cityLaw55().bounty===60);
const exit=roadGate36(road36(),0);hero.x=exit.x;hero.y=exit.y;check('village unaffected',interact35()&&hero.stage===1&&law43().bounty===0);
const bad=structuredClone(saves[0]);bad.world35.law55.people[baker.id].hp=999;check('corrupt city law rejected',!validSlot45(bad));
saves[1]=null;start(1);check('legacy untouched',!cityLaw55());
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.reload()
  check('fresh browser boot restores city law',q.evaluate('!saveStatus45.locked&&saves[0]?.world35?.law55?.bounty===60&&saves[0]?.world35?.town54?.v===1'))
  q.evaluate('start(0);foes=[];let p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();let e=roadGate36(road36(),1);hero.x=e.x;hero.y=e.y;interact35();foes=[];let a=cityLaw55().guard;Object.assign(a,{x:214,y:145,wind44:0,recover44:0});hero.x=229;hero.y=145;tickCityLaw55(.05);scene();combatArt();updateHUD()')
  check('city watch actual wind',q.evaluate('cityLaw55().guard.wind44===.65'))
  q.screenshot(path=str(out/f'watch_{w}x{h}.png'))
  q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review55',len(checks),'passed')
