from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review66';out.mkdir(exist_ok=True)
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
  q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];world35().life42.minute=480;for(let i=0;i<1000;i++)tickResidents42(.05);const n=npc58('keeper');hero.x=n.v.x;hero.y=n.v.y;hero.gold=30;world35().rations40=2;updateHUD()}""")
  check('open contextual conversation '+str(w),q.evaluate("openDialogue65('keeper')"))
  check('only local quest',q.locator('.hc65-actions .hc58-quest').count()==1)
  q.screenshot(path=str(out/f'initial_{w}x{h}.png'))
  q.get_by_role('button',name='Принять поручение',exact=True).click()
  check('accepted via click',q.evaluate("journal58().states.food===1&&dialogueNpc65==='keeper'"))
  check('feedback visible',q.get_by_role('status').filter(has_text='Поручение принято').is_visible())
  q.screenshot(path=str(out/f'accepted_{w}x{h}.png'))
  q.get_by_role('button',name='Оплатить закупку · 10 мон.',exact=True).click()
  check('donation transaction',q.evaluate("journal58().states.food===2&&hero.gold===20&&rationCount40()===2"))
  check('completion feedback',q.get_by_role('status').filter(has_text='Закупка оплачена').is_visible())
  check('no repeat donation',q.locator('.hc65-actions .hc58-quest').count()==0)
  q.screenshot(path=str(out/f'completed_{w}x{h}.png'))
  q.get_by_role('button',name='Закончить разговор',exact=True).click()
  check('resume clears context',q.evaluate("playing&&dialogueNpc65===null&&dialogueNotice66===''"))
  q.reload()
  check('persisted donation',q.evaluate("!saveStatus45.locked&&saves[0]?.world35?.quests58?.foodResolution64==='donation'&&saves[0]?.gold===20"))
  q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review66',len(checks),'passed')
