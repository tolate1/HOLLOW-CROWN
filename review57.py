from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review57';out.mkdir(exist_ok=True)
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
check('initial market valid',validMarket57(market57()));
const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();
foes=[];world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);
const smith=townPlans54get().find(p=>p.shop==='armor');hero.x=smith.work.x;hero.y=smith.work.y;hero.gold=200;
check('open smith shop',interact35()&&cityTrade57());
check('purchase steel',transact57('w1','buy')&&hero.gold===142&&hero.bag.includes(1)&&market57().stock.w1===0&&market57().purse===158);
check('duplicate purchase denied',!transact57('w1','buy')&&hero.gold===142);
equip(1);check('equipped sword protected',!transact57('w1','sell')&&hero.bag.includes(1));
check('buy iron',transact57('w0','buy')&&hero.gold===118);equip(0);
check('sell spare sword',transact57('w1','sell')&&hero.gold===147&&!hero.bag.includes(1)&&market57().stock.w1===1);
check('no double sale',!transact57('w1','sell')&&hero.gold===147);
check('spread loses money',transact57('w1','buy')&&hero.gold===89);
check('armor stock same purchase API',buyGear46('mail')&&hero.gold===24&&market57().stock.mail===0&&gear46().owned.includes('mail'));
equipGear46('mail');check('equipped armor protected',!transact57('mail','sell'));equipGear46('mail');
check('sell spare armor',transact57('mail','sell')&&hero.gold===56&&!gear46().owned.includes('mail'));
market57().purse=0;check('merchant cash limit',!transact57('w1','sell'));market57().purse=100;
market57().stock.w1=6;check('merchant stock limit',!transact57('w1','sell'));market57().stock.w1=0;
hero.gold=0;check('insufficient funds',!transact57('w2','buy'));hero.gold=150;
market57().stock.w2=0;check('out of stock',!transact57('w2','buy'));
save();const before=JSON.stringify(saves[0]),write=writeChronicles45;writeChronicles45=()=>false;
check('failed storage no mutation',!transact57('helmet','buy')&&hero.gold===150&&!gear46().owned.includes('helmet')&&JSON.stringify(saves[0])===before);writeChronicles45=write;
resume();check('not trading outside shop',!transact57('w1','sell'));
world35().life42.minute=1200;restock57();world35().life42.minute=480;restock57();check('daily restock',market57().stock.w2===1&&market57().stock.w1===1);
market57().stock.w2=0;market57().purse=73;save();start(0);check('ledger persists',market57().stock.w2===0&&market57().purse===73&&hero.gold===150);
const bad=structuredClone(saves[0]);bad.world35.market57.stock.w0=-1;check('invalid ledger rejected',!validSlot45(bad));
saves[1]=null;start(1);check('old campaign no ledger',!market57());
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.reload();check('real browser boot ledger',q.evaluate('!saveStatus45.locked&&saves[0]?.world35?.market57?.purse===73'))
  q.evaluate('start(0);foes=[];world35().life42.minute=480;for(let i=0;i<1000;i++)tickTown54(.05);let p=townPlans54get().find(p=>p.shop==="armor");hero.x=p.work.x;hero.y=p.work.y;interact35()')
  q.screenshot(path=str(out/f'market_{w}x{h}.png'))
  q.locator('.hc57-row').filter(has_text='Железный шлем').get_by_role('button',name='Купить · 30',exact=True).click()
  check('actual buy click',q.evaluate('hero.gold===120&&gear46().owned.includes("helmet")'))
  q.locator('.hc57-row').filter(has_text='Железный шлем').get_by_role('button',name='Продать · 15',exact=True).click()
  check('actual sell click',q.evaluate('hero.gold===135&&!gear46().owned.includes("helmet")'))
  q.screenshot(path=str(out/f'after_{w}x{h}.png'));q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review57',len(checks),'passed')
