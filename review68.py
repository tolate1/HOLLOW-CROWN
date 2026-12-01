from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review68';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const result=[];const previous=rect;try{
 for(const v of ['inn','cottage','townhouse','guild','granary']){
  const stone=v==='guild'||v==='granary',calls=[];
  rect=(...args)=>calls.push(args);
  facadeMaterial68(10,20,40,33,stone,v);
  const a=JSON.stringify(calls);calls.length=0;facadeMaterial68(10,20,40,33,stone,v);
  result.push({variant:v,stable:a===JSON.stringify(calls),bounds:calls.every(([x,y,w,h])=>x>=10&&y>=20&&x+w<=50&&y+h<=53&&w>0&&h>0),colors:new Set(calls.map(c=>c[4])).size});
 }
 }finally{rect=previous}return result}""")
 for r in result:assert r['stable'] and r['bounds'] and r['colors']>=4,r
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];hero.x=214;hero.y=145;scene();combatArt();updateHUD()}""")
 q.screenshot(path=str(out/'city_desktop.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.screenshot(path=str(out/'city_mobile.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review68 facade checks passed',len(result))
