from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review75';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];return [3,4].map(t=>({tier:t,rooms:roomsOuter75(t).map(r=>r.id)}))}""")
 assert [len(r['rooms']) for r in result]==[2,5],result
 for t in [3,4]:
  q.evaluate("t=>{hero.stage=t;foes=[];drops=[]}",t)
  for i,id in enumerate(result[t-3]['rooms']):
   q.evaluate("id=>{const r=roomsOuter75(hero.stage).find(r=>r.id===id);hero.x=r.door.x;hero.y=r.door.y}",id)
   assert q.evaluate("interact35()&&!!room41()"),id
   assert q.evaluate("validSlot45({...hero,foes,drops})"),id
   q.evaluate("()=>{scene();combatArt();updateHUD()}")
   q.screenshot(path=str(out/f'room_{t}_{i}.png'))
   assert q.evaluate("()=>{const p=chestPoint41(room41());hero.x=p.x;hero.y=p.y;const n=rationCount40();return interact35()&&rationCount40()>n&&!interact35()}")
   assert q.evaluate("()=>{hero.x=roomExit41.x;hero.y=roomExit41.y;return interact35()&&!room41()}")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review75 outer interiors checked')
