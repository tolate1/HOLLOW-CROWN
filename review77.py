from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review77';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];return [3,4].map(t=>({t,people:plans77(t).map(p=>({id:p.id,length:p.length,safe:p.route.slice(1).every((v,i)=>segment77(p.route[i],v,t))}))}))}""")
 assert [len(r['people']) for r in result]==[2,2],result
 for r in result:
  assert all(p['safe'] and p['length']>0 for p in r['people']),r
  q.evaluate("t=>{hero.stage=t;world35().life42.minute=600;for(let i=0;i<600;i++)tickOuter77(.05);foes=[];const a=visibleOuter77()[0];hero.x=a.v.x;hero.y=a.v.y;scene();combatArt();updateHUD()}",r['t'])
  assert q.evaluate("visibleOuter77().length===2")
  q.screenshot(path=str(out/f"residents_{r['t']}.png"))
  assert q.evaluate("action35()?.kind==='talk77'&&interact35()")
  assert q.evaluate("talk42?.name===visibleOuter77()[0].p.name")
 assert q.evaluate("validOuter77(world35().outer77)&&!validOuter77({'fake':{d:0,hp:10,fear:0}})")
 q.evaluate("()=>{const p=plans77(4)[0];outerState77(p).hp=0;save()}")
 assert q.evaluate("visibleOuter77().length===1")
 q.reload()
 assert q.evaluate("saves[0].world35.outer77.porter77.hp===0")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review77 outer inhabitants checked')
