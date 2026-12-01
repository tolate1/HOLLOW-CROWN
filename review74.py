from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review74';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>[2,3,4].map(t=>{const p=cityPlan(t),a=p.houses.filter(h=>h.outer74);return {tier:t,count:a.length,solid:a.every(h=>solidAt(h.x+h.w/2,h.y+h.h/2,t)),approach:a.every(h=>!solidAt(h.x+h.w/2,h.y+h.h+15,t,2)&&pathTo(35,145,h.x+h.w/2,h.y+h.h+15,t).length>0),gates:!!worldPlan35(t).west&&!!worldPlan35(t).east}})""")
 assert [r['count'] for r in result]==[0,6,12],result
 for r in result:assert r['solid'] and r['approach'] and r['gates'],r
 q.evaluate("()=>{saves[0]=null;startWorld35(0);foes=[];hero.stage=4;hero.x=-100;hero.y=-70;scene();combatArt();updateHUD()}")
 for w,h in [(1280,800),(390,844)]:
  q.set_viewport_size({'width':w,'height':h})
  for name,x,y in [('northwest',-100,-70),('southwest',-100,440),('northeast',410,-70),('southeast',420,440)]:
   q.evaluate("([x,y])=>{hero.x=x;hero.y=y;resize();scene();combatArt();updateHUD()}",[x,y])
   q.screenshot(path=str(out/f'{name}_{w}x{h}.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review74 outer districts checked',result)
