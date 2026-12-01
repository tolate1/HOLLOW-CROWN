from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review54';out.mkdir(exist_ok=True)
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
saves[0]=null;startWorld35(0);foes=[];
const plans=townPlans54get();check('four validated city routes',plans.length===4&&plans.every(p=>p.route.slice(1).every((q,i)=>segmentTown54(p.route[i],q))));
check('city absent in village',visibleTown54().length===0);
const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;check('enter road normally',interact35()&&!!road36());
const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;check('arrive city',interact35()&&hero.stage===2&&!road36());
check('two outskirts enemies only',foes.length===2&&foes.every(f=>f.x>=525&&f.wild40&&!f.alert40));
const t=town54();check('town state valid',validTown54(t)&&visibleTown54().length===4);
const first=plans[0],distance=t.people[first.id];world35().life42.minute=480;tickTown54(.05);check('daily schedule advances',t.people[first.id]>distance);
for(let i=0;i<1000;i++)tickTown54(.05);
check('all at work',visibleTown54().every(a=>a.v.working));
const baker=plans.find(p=>p.shop==='food');hero.x=baker.work.x;hero.y=baker.work.y;hero.gold=12;
check('food merchant action',action35()?.kind==='talk54'&&action35()?.shop==='food');
check('merchant opens inventory',interact35()&&!playing&&foodShop54&&inventoryOpen19);
check('purchase ration',buyFood54()&&hero.gold===7&&t.food===7&&rationCount40()===1);
hero.gold=0;check('reject insufficient gold',!buyFood54()&&t.food===7);
hero.gold=20;resume();hero.x=35;hero.y=145;inventory19('gear');check('reject remote buy',!buyFood54());resume();
const smith=plans.find(p=>p.shop==='armor');hero.x=smith.work.x;hero.y=smith.work.y;hero.gold=70;
check('smith shop',action35()?.shop==='armor'&&interact35()&&shop46);
check('armor purchase uses existing system',buyGear46('mail')&&hero.gold===5&&gear46().owned.includes('mail'));resume();
world35().life42.minute=1200;for(let i=0;i<1000;i++)tickTown54(.05);check('closed overnight',visibleTown54().length===0&&!nearShop54('armor'));
world35().life42.minute=480;tickTown54(.05);check('daily stock replenished',t.food===8);
t.food=3;save();start(0);check('town state persists',town54().food===3&&hero.stage===2&&foes.length===2);
const bad=structuredClone(saves[0]);bad.world35.town54.food=999;check('invalid town state rejected',!validSlot45(bad));
saves[1]=null;start(1);check('legacy untouched',!town54()&&foes.length===9);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('start(0);foes=[];world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);hero.x=214;hero.y=145;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'city_{w}x{h}.png'))
  q.evaluate('let p=townPlans54get().find(p=>p.shop==="food");hero.x=p.work.x;hero.y=p.work.y;hero.gold=10;scene();combatArt();updateHUD()')
  q.locator('#interact35').click()
  q.screenshot(path=str(out/f'market_{w}x{h}.png'))
  q.get_by_role('button',name='5 мон.',exact=True).click()
  check('actual buy click',q.evaluate('hero.gold===5&&town54().food===2'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review54',len(checks),'passed')
