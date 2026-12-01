from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review80';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':390,'height':844});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 q.evaluate("()=>{saves[0]=null;startWorld35(0);foes=[];hero.stage=3;hero.gold=100}")
 for t in [3,4]:
  q.evaluate("t=>{hero.stage=t;foes=[];const g=watch80(t,true);hero.x=g.x;hero.y=g.y;scene();combatArt();updateHUD()}",t)
  assert q.evaluate("patrol80(hero.stage).length===2&&action35()?.kind==='watchTalk80'")
  q.screenshot(path=str(out/f'watch_{t}.png'))
  assert q.evaluate("()=>{const g=watch80(),x=g.x,y=g.y;for(let i=0;i<80;i++){tickWatch80(.05);if(solidAt(g.x,g.y,hero.stage,1))return false}return Math.hypot(g.x-x,g.y-y)>10}")
  assert q.evaluate("()=>{const g=watch80();hero.x=g.x;hero.y=g.y;law79(hero.stage,hero,true).bounty=40;return action35()?.kind==='fine79'&&interact35()&&!wanted79()}")
 assert q.evaluate("hero.gold===20&&validWatch80(world35().watch80)&&!validWatch80({'2':{}})")
 q.reload()
 assert q.evaluate("saves[0].gold===20&&Object.keys(saves[0].world35.watch80).length===2")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'passed':True}))
print('review80 patrol, collision, fine and reload checked')
