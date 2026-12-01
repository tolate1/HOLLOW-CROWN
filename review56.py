from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review56';out.mkdir(exist_ok=True)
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
  rows=q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);foes=[];
const rooms=houses56();check('three real city doors',rooms.length===3&&rooms.every(r=>!solidAt(r.door.x,r.door.y,2,2)));if(rooms.length!==3)return out;
check('interior routes valid',rooms.every(r=>roomPath56(r,roomSpawn41,chestPoint41(r))&&roomPath56(r,roomSpawn41,roomExit41)));
check('village houses unchanged',houses41().length===3);
check('four town routes retained',townPlans54get().length===4);
const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();
const n=foes.length;world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);
const r=rooms[0];hero.x=r.door.x;hero.y=r.door.y;check('city door interaction',action35()?.kind==='roomEnter41'&&interact35()&&room41()?.id===r.id);if(!room41())return out;
check('outside actors preserved',foes.length===0&&world35().inside41.outside.foes.length===n);
check('stone surface',surface51()==='stone');
check('no exterior owner inside at work',!ownerInside56());
const cp=chestPoint41(r);hero.x=cp.x;hero.y=cp.y;const gold=hero.gold;check('loot once',interact35()&&hero.gold===gold+16&&world35().rooms41[r.id].opened);
check('no duplicate loot',!interact35()&&hero.gold===gold+16);
check('city theft not village',cityLaw55().thefts56===1&&law43().thefts===0&&cityLaw55().bounty===0);
save();start(0);check('saved city interior restores',room41()?.id===r.id&&world35().rooms41[r.id].opened&&validSlot45(saves[0]));
hero.x=78;hero.y=116;check('exit restores outside',interact35()&&!room41()&&hero.stage===2&&foes.length===n);
const baker=rooms[1];world35().life42.minute=1200;for(let i=0;i<1000;i++)tickTown54(.05);hero.x=baker.door.x;hero.y=baker.door.y;
check('enter occupied shop at night',interact35()&&ownerInside56()?.p.id==='baker54');
const owner=ownerInside56();if(!owner)return out;
hero.x=owner.v.x;hero.y=owner.v.y;check('indoor dialogue',action35()?.kind==='talk56'&&interact35());
const q=chestPoint41(baker);hero.x=q.x;hero.y=q.y;check('wood surface',surface51()==='wood');
const witness=clearLine(owner.v.x,owner.v.y,hero.x,hero.y);check('take food stock',interact35()&&rationCount40()===3&&cityLaw55().thefts56===2);
check('witness report if visible',cityLaw55().pending.length===(witness?1:0));
hero.x=78;hero.y=116;interact35();const s=rooms[2];hero.x=s.door.x;hero.y=s.door.y;check('third interior accessible',interact35()&&room41()?.id===s.id);
const bad=structuredClone(saves[0]);bad.stage=1;check('wrong stage interior rejected',!validSlot45(bad));
for(const rr of rooms)for(const f of rr.furniture)furniture41(f,false);check('new furniture draw paths execute',true);
save();return out;}""")
  check('all scenarios reached',len(rows)==21)
  for row in rows:check(str(w)+' '+row['name'],row['pass'])
  q.reload();check('real browser boot restores city room',q.evaluate('!saveStatus45.locked&&saves[0]?.world35?.inside41?.id?.startsWith("city-house:")'))
  q.evaluate('start(0);hero.x=78;hero.y=116;interact35();foes=[];world35().life42.minute=720')
  for i in range(3):
   q.evaluate('i=>{let r=houses56()[i];hero.x=r.door.x;hero.y=r.door.y;interact35();scene();combatArt();updateHUD()}',i)
   check('actual room '+str(i),q.evaluate('i=>room41()?.id===houses56()[i].id',i))
   q.screenshot(path=str(out/f'room_{i}_{w}x{h}.png'))
   q.evaluate('hero.x=78;hero.y=116;interact35()')
  q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review56',len(checks),'passed')
