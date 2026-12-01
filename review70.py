from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review70';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(let t=2;t<=4;t++){
 const a=shadowLayer70(t),b=shadowLayer70(t),ctx=a.canvas.getContext('2d'),im=ctx.getImageData(0,0,a.canvas.width,a.canvas.height).data;
 let max=0,painted=0;for(let i=3;i<im.length;i+=4){max=Math.max(max,im[i]);if(im[i])painted++}
 out.push({tier:t,cached:a===b,max,painted,bounded:a.canvas.width<1000&&a.canvas.height<600});
 }const low=shadowShape70({x:0,y:0,w:40,h:20}),high=shadowShape70({x:0,y:0,w:40,h:50});
 return {out,height:high.reach>low.reach}}""")
 assert result['height']
 for r in result['out']:assert r['cached'] and r['bounded'] and 0<r['max']<=105 and r['painted']>100,r
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];hero.x=214;hero.y=145;scene();combatArt();updateHUD()}""")
 q.screenshot(path=str(out/'city_desktop.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.screenshot(path=str(out/'city_mobile.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review70 shadow checks passed')
