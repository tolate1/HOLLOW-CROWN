from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review43';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base44.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
function fresh(){saves[0]=null;startWorld35(0);foes=[]}
function enter(r){hero.x=r.door.x;hero.y=r.door.y;return interact35()}
function chest(r){const p=chestPoint41(r);hero.x=p.x;hero.y=p.y}
function leaveRoom(){hero.x=78;hero.y=116;return interact35()}
fresh();let l=law43(),r=houses41()[0];
check('initial law neutral',l.bounty===0&&l.thefts===0&&l.pending.length===0&&guardVisible43());
const g0=l.guard.x;for(let i=0;i<40;i++)tickLaw43(.05);check('neutral guard patrols',l.guard.x>g0&&!solidAt(l.guard.x,l.guard.y,1));
hero.x=worldPlan35(1).cache.x;hero.y=worldPlan35(1).cache.y;check('free sword not theft',interact35()&&l.thefts===0&&l.bounty===0);
check('enter empty daytime house',enter(r)&&!!room41());chest(r);
check('warning before taking property',action35()?.label.includes('кража'));
check('unseen theft gives no report',witnesses43().length===0&&interact35()&&l.thefts===1&&l.pending.length===0&&l.bounty===0);
check('duplicate loot no second crime',!interact35()&&l.thefts===1);leaveRoom();
fresh();l=law43();r=houses41()[0];world35().life42.minute=1200;for(const p of residentsPlan42())world35().life42.people[p.id].distance=0;
check('occupied home',enter(r)&&visibleResidents42().length===1);chest(r);
check('actual witness line of sight',witnesses43().length===1);
check('witnessed theft queues report',interact35()&&l.pending.length===1&&l.bounty===0&&talk42?.message.includes('страже'));
for(let i=0;i<40;i++)tickLaw43(.05);check('not instant omniscience',l.bounty===0&&l.pending.length===1);
save();start(0);l=law43();check('pending report survives reload',l.pending.length===1&&room41()?.id===r.id);
for(let i=0;i<41;i++)tickLaw43(.05);check('delayed report creates local bounty',l.bounty===25&&l.pending.length===0&&l.reported===1);
check('guard not in interior',!guardVisible43());leaveRoom();
l.guard.x=214;l.guard.y=145;l.guard.route=[];l.guard.wait=0;hero.x=240;hero.y=145;
tickLaw43(.05);check('local visible pursuit',l.guard.mode==='pursuit'&&l.guard.last.x===240&&l.guard.x>214);
hero.x=35;hero.y=145;tickLaw43(.05);check('loss of sight searches last known position',l.guard.mode==='search'&&l.guard.last.x===240);
const gate=worldPlan35(1).east;hero.x=gate.x;hero.y=gate.y;check('can leave with bounty',interact35()&&road36()?.id==='ash-road'&&l.bounty===25&&!guardVisible43());
const back=roadGate36(road36(),0);hero.x=back.x;hero.y=back.y;interact35();l=law43();check('return retains bounty',l.bounty===25&&guardVisible43());
l.guard.x=240;l.guard.y=145;hero.x=245;hero.y=145;hero.gold=0;
check('fine available only near guard',action35()?.kind==='fine43');
check('insufficient funds rejected',!interact35()&&l.bounty===25&&hero.gold===0);
hero.gold=30;check('pay fine once',interact35()&&l.bounty===0&&hero.gold===5&&l.guard.mode==='patrol');
check('no duplicate fine',action35()?.kind!=='fine43');
save();start(0);check('paid fine persists',law43().bounty===0&&hero.gold===5);
fresh();l=law43();r=houses41()[1];world35().life42.minute=1200;for(const p of residentsPlan42())world35().life42.people[p.id].distance=0;enter(r);chest(r);
check('furniture blocks witness',visibleResidents42().length===1&&witnesses43().length===0&&interact35()&&l.pending.length===0);
saves[1]=null;start(1);check('legacy untouched',!law43()&&!guardVisible43());
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];world35().life42.minute=1200;hero.x=houses41()[0].door.x;hero.y=houses41()[0].door.y;interact35();hero.x=chestPoint41(room41()).x;hero.y=chestPoint41(room41()).y;scene();updateHUD()')
  q.screenshot(path=str(out/f'property_{w}x{h}.png'))
  q.locator('#interact35').click();q.evaluate('scene();updateHUD()')
  check('witness message visible',q.locator('#talk42').is_visible());q.screenshot(path=str(out/f'witness_{w}x{h}.png'))
  q.evaluate('for(let i=0;i<81;i++)tickLaw43(.05);hero.x=78;hero.y=116;interact35();law43().guard.x=240;law43().guard.y=145;hero.x=245;hero.y=145;hero.gold=30;scene();combatArt();updateHUD()')
  check('actual fine shown',q.locator('#interact35').is_visible());q.screenshot(path=str(out/f'fine_{w}x{h}.png'))
  q.locator('#interact35').click();check('actual fine paid',q.evaluate('law43().bounty===0&&hero.gold===5'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review43',len(checks),'passed')
