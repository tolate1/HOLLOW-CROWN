from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review60';out.mkdir(exist_ok=True)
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
const l=cityLaw55(),g=l.guard;
check('neutral standing',cityStanding60()===0&&l.notoriety60===0);
journal58().states.food=2;
check('completed quest grants goodwill',cityStanding60()===1&&purchasePrice59('helmet')===29);
const witness=townPlans54get().find(p=>p.shop==='food').id;
reportCity55(l,{kind:'resident'},{witness},false);
check('pending report not confirmed',l.pending.length===1&&l.notoriety60===0);
for(let i=0;i<81;i++)tickCityLaw55(.05);
check('living witness confirms report once',l.pending.length===0&&l.notoriety60===1&&l.bounty===60&&cityStanding60()===0);
reportCity55(l,{kind:'resident'},{guard:true},true);
check('confirmed fatal adds two',l.notoriety60===3&&l.bounty===160&&cityStanding60()===-2);
check('wanted trade blocked',!nearShop54('armor'));
Object.assign(g,{x:214,y:145,wind44:0,recover44:0});hero.x=229;hero.y=145;hero.gold=300;
check('pay actual local fine',action35()?.kind==='fine55'&&interact35()&&l.bounty===0&&hero.gold===140);
check('fine does not erase reputation',cityStanding60()===-2&&purchasePrice59('helmet')===33);
save();check('persistent state validates',validSlot45(saves[0]));
for(const value of [-1,7,1.5]){
 const bad=structuredClone(saves[0]);bad.world35.law55.notoriety60=value;
 check('reject invalid notoriety '+value,!validSlot45(bad));
}
const legacy=structuredClone(saves[0]);delete legacy.world35.law55.notoriety60;
check('old save without field valid',validSlot45(legacy));
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.reload()
  check('fresh browser persistent standing',q.evaluate('!saveStatus45.locked&&saves[0]?.world35?.law55?.notoriety60===3&&saves[0]?.gold===140'))
  q.evaluate('start(0);foes=[];world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);let p=townPlans54get().find(p=>p.shop==="armor");hero.x=p.work.x;hero.y=p.work.y;interact35()')
  check('market opens after fine',q.evaluate('cityTrade57()&&cityStanding60()===-2'))
  check('visible markup',q.locator('.hc57-market').get_by_text('Репутация в городе: -2 · Наценка 10%',exact=True).is_visible())
  q.screenshot(path=str(out/f'standing_{w}x{h}.png'))
  q.locator('.hc57-row').filter(has_text='Железный шлем').get_by_role('button',name='Купить · 33',exact=True).click()
  check('actual buy click at adjusted price',q.evaluate('hero.gold===107&&gear46().owned.includes("helmet")'))
  q.screenshot(path=str(out/f'purchase_{w}x{h}.png'))
  q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review60',len(checks),'passed')
