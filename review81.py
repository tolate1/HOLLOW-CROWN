from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review81';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':390,'height':844});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];hero.stage=3;const g=watch80(3,true);const p=[[12,0],[-12,0],[0,12],[0,-12]].map(([x,y])=>({x:g.x+x,y:g.y+y})).find(p=>segment77(g,p,3));hero.x=p.x;hero.y=p.y;law79(3,hero,true).bounty=40;hero.hp=100;tickWatch80(.05);scene();combatArt();updateHUD()}""")
 assert q.evaluate("phaseWatch81(3).wind===.75&&hero.hp===100")
 q.screenshot(path=str(out/'wind.png'))
 assert q.evaluate("()=>{for(let i=0;i<15;i++)tickWatch80(.05);return hero.hp<100&&phaseWatch81(3).recover===1.2}")
 q.evaluate("()=>{hero.hp=100;phaseWatch81(3).recover=0;tickWatch80(.05);dodgeTime=1;for(let i=0;i<15;i++)tickWatch80(.05);dodgeTime=0}")
 assert q.evaluate("hero.hp===100")
 q.evaluate("()=>{phaseWatch81(3).recover=0;tickWatch80(.05);law79(3).bounty=0;tickWatch80(.05)}")
 assert q.evaluate("hero.hp===100&&!watchCombat81.has(3)")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'passed':True}))
print('review81 guard telegraph, hit, dodge and cancellation checked')
