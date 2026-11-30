from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review42';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base43.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);const ps=residentsPlan42(),l=world35().life42;
check('three neutral residents',ps.length===3&&Object.keys(l.people).length===3&&foes.length===2);
check('unique homes',new Set(ps.map(p=>p.room)).size===3);
for(const p of ps){
 check(p.id+' connected route',p.route.every((q,i)=>i===0||segment42(p.route[i-1],q))&&p.length>20);
 check(p.id+' home clear',!roomBlocked41(houses41().find(r=>r.id===p.room),p.inside.x,p.inside.y))
}
check('daytime starts outdoors',visibleResidents42().length===3);
const pos=ps.map(p=>residentPose42(p));
for(let i=0;i<20;i++)tickResidents42(.05);
check('movement simulated',ps.every((p,i)=>Math.hypot(residentPose42(p).x-pos[i].x,residentPose42(p).y-pos[i].y)>5));
check('clock advances',Math.abs(l.minute-486)<1e-6);
for(let i=0;i<1000;i++)tickResidents42(.05);
check('reach workplaces',ps.every(p=>residentPose42(p).activity==='Работает'&&Math.hypot(residentPose42(p).x-p.work.x,residentPose42(p).y-p.work.y)<.01));
foes=[];let p=ps[0],v=residentPose42(p);hero.x=v.x;hero.y=v.y;
check('neutral dialogue available',action35()?.kind==='talk42');
check('talk contextual hint',interact35()&&talk42?.name===p.name&&talk42.message.includes('меч'));
l.minute=1081;for(let i=0;i<1000;i++)tickResidents42(.05);
check('all return to homes',ps.every(p=>residentPose42(p).place==='interior:'+p.room)&&visibleResidents42().length===0);
const room=houses41().find(r=>r.id===p.room);hero.x=room.door.x;hero.y=room.door.y;
check('enter occupied house',interact35()&&room41()?.id===room.id&&visibleResidents42().length===1);
const time=world35().life42.minute;save();start(0);
check('reload residents and clock',world35().life42.minute===time&&visibleResidents42().length===1&&room41()?.id===room.id);
hero.x=78;hero.y=116;interact35();check('exit occupied house',!room41());
world35().life42.minute=420;tickResidents42(.05);check('next morning leaves homes',visibleResidents42().length===3);
const before=world35().life42.minute;playing=false;tickResidents42(.05);check('pause freezes simulation',world35().life42.minute===before);
saves[1]=null;start(1);check('legacy campaign unaffected',!world35()&&visibleResidents42().length===0);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];for(let i=0;i<1000;i++)tickResidents42(.05);let v=residentPose42(residentsPlan42()[0]);hero.x=v.x;hero.y=v.y;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'work_{w}x{h}.png'));q.locator('#interact35').click()
  q.evaluate('updateHUD()');check('actual conversation visible',q.locator('#talk42').is_visible())
  q.screenshot(path=str(out/f'talk_{w}x{h}.png'))
  q.evaluate('world35().life42.minute=1081;for(let i=0;i<1000;i++)tickResidents42(.05);hero.x=houses41()[0].door.x;hero.y=houses41()[0].door.y;interact35();scene();combatArt();updateHUD()')
  check('actual occupied room',q.evaluate('visibleResidents42().length===1&&!!room41()'))
  q.screenshot(path=str(out/f'home_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review42',len(checks),'passed')
