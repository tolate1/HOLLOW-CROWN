from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review58';out.mkdir(exist_ok=True)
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
check('new journal valid',validQuests58(journal58()));
const q=()=>journal58();world35().life42.minute=480;
for(let i=0;i<1000;i++)tickResidents42(.05);
const n=npc58('carpenter');hero.x=n.v.x;hero.y=n.v.y;inventory19('quests58');
check('journal preserves menu state',inventoryOpen19&&questOpen58&&!playing);
check('cannot accept remote quest',!questCommit58('survey','accept'));
check('accept letter',questCommit58('letter','accept')&&q().states.letter===1);
check('no repeat acceptance',!questCommit58('letter','accept'));
check('wrong recipient no reward',!questCommit58('letter','claim')&&hero.gold===0);
resume();
const k=npc58('keeper');hero.x=k.v.x;hero.y=k.v.y;inventory19('quests58');
check('accept supply task',questCommit58('food','accept')&&q().states.food===1);
check('need actual food',!questCommit58('food','claim'));
world35().rations40=3;check('deliver consumes two',questCommit58('food','claim')&&rationCount40()===1&&hero.gold===16);
check('no repeat reward',!questCommit58('food','claim')&&hero.gold===16);
resume();const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];
world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);
const s=npc58('scribe54');hero.x=s.v.x;hero.y=s.v.y;inventory19('quests58');
check('delivery persists across regions',q().states.letter===1&&questCommit58('letter','claim')&&hero.gold===40);
check('accept survey',questCommit58('survey','accept')&&q().states.survey===1);
check('cannot claim before survey',!questCommit58('survey','claim'));
resume();const west=worldPlan35(2).west;hero.x=west.x;hero.y=west.y;interact35();
check('survey road correct',road36()?.id==='ash-road');
const pt=surveyPoint58();hero.x=pt.x;hero.y=pt.y;
check('survey point accessible',!blocked(pt.x,pt.y));
for(let i=0;i<10;i++)surveyTick58(.05);check('partial survey not enough',!q().surveyed&&holdSurvey58>0);
hero.x+=30;surveyTick58(.05);check('leaving resets progress',holdSurvey58===0);
hero.x=pt.x;for(let i=0;i<16;i++)surveyTick58(.05);
check('survey verified persisted',q().surveyed&&saves[0].world35.quests58.surveyed);
save();start(0);check('reload on road retains survey',q().surveyed&&road36()?.id==='ash-road');
const back=roadGate36(road36(),1);hero.x=back.x;hero.y=back.y;interact35();foes=[];
const ns=npc58('scribe54');hero.x=ns.v.x;hero.y=ns.v.y;inventory19('quests58');
const writer=writeChronicles45;writeChronicles45=()=>false;
check('failed write no reward',!questCommit58('survey','claim')&&hero.gold===40&&q().states.survey===1);writeChronicles45=writer;
check('survey reward exactly once',questCommit58('survey','claim')&&hero.gold===68&&q().states.survey===2&&!questCommit58('survey','claim'));
resume();save();const bad=structuredClone(saves[0]);bad.world35.quests58.states.letter=3;check('invalid journal rejected',!validSlot45(bad));
saves[1]=null;start(1);check('legacy untouched',!journal58());
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.reload();check('real browser boot journal',q.evaluate('!saveStatus45.locked&&saves[0]?.gold===68&&Object.values(saves[0].world35.quests58.states).every(v=>v===2)'))
  q.evaluate('start(0);inventory19("gear")')
  q.get_by_role('button',name='Поручения жителей · 0',exact=True).click()
  q.screenshot(path=str(out/f'completed_{w}x{h}.png'))
  q.evaluate('saves[2]=null;startWorld35(2);foes=[];for(let i=0;i<1000;i++)tickResidents42(.05);let n=npc58("carpenter");hero.x=n.v.x;hero.y=n.v.y;inventory19("gear")')
  q.get_by_role('button',name='Поручения жителей · 0',exact=True).click()
  q.locator('.hc58-quest').filter(has_text='Письмо плотника').get_by_role('button',name='Принять поручение').click()
  check('actual accept click',q.evaluate('journal58().states.letter===1'))
  q.screenshot(path=str(out/f'accepted_{w}x{h}.png'));q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review58',len(checks),'passed')
