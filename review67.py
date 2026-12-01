from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review67';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
checks=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h});q.add_init_script('window.requestAnimationFrame=()=>0')
  q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
  result=q.evaluate("""()=>{const out=[];for(let t=2;t<=4;t++){
   let colors=new Set(),valid=true,stable=true;for(let y=-12;y<36;y++)for(let x=-12;x<36;x++){
    const a=stonePixel20(x,y,t,-5),b=stonePixel20(x,y,t,-5);valid=valid&&a.length===3&&a.every(c=>Number.isInteger(c)&&c>=0&&c<=255);stable=stable&&String(a)===String(b);colors.add(String(a));
   }out.push({tier:t,valid,stable,colors:colors.size,outside:stonePixel20(0,0,t,2)===null});
  }return out}""")
  for r in result:
   assert r['valid'] and r['stable'] and r['outside'] and r['colors']>20,r
   checks.append(r)
  q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];hero.x=214;hero.y=145;scene();combatArt();updateHUD()}""")
  q.screenshot(path=str(out/f'city_{w}x{h}.png'))
  q.close()
 b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(checks,indent=2))
print('review67 material checks passed',len(checks))
