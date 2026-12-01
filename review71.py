from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review71';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>[2,3,4].map(t=>{const p=thresholdPlan71(t),a=thresholdLayer71(t);return {tier:t,count:p.length,stable:JSON.stringify(p)===JSON.stringify(thresholdPlan71(t)),cached:a===thresholdLayer71(t),valid:p.every(s=>s.len>=4&&s.len<=12&&!solidAt(s.x,s.y,t,0)&&!solidAt(s.x,s.y+s.len,t,0))}})""")
 for r in result:assert r['stable'] and r['cached'] and r['valid'],r
 assert sum(r['count'] for r in result)>0,result
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];hero.x=214;hero.y=145;scene();combatArt();updateHUD()}""")
 q.screenshot(path=str(out/'city_desktop.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.screenshot(path=str(out/'city_mobile.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review71 street threshold checks passed',result)
