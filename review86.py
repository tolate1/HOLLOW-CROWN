from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review86';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':960,'height':640});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(const dir of ['east','west','north','south']){
 for(let d=0;d<32;d+=.25){
 const p=gaitPose86(d,true,dir);
 if(p.legs.filter(l=>l.stance).length!==1||p.legs.some(l=>l.stance&&l.lift!==0||l.lift<0||l.lift>3))throw Error('contact');
 if(JSON.stringify(p)!==JSON.stringify(gaitPose86(d+16,true,dir)))throw Error('cycle');
 if(dir==='east'&&d%16<7){const a=p.legs[0],b=gaitPose86(d+1,true,dir).legs[0];if(a.x-b.x!==1)throw Error('stance drift')}
 }
 out.push(dir)
 }return out}""")
 assert len(result)==4
 q.evaluate("""()=>{g.fillStyle='#414737';g.fillRect(0,0,W,H);for(let i=0;i<8;i++)[0,Math.PI/2,Math.PI,-Math.PI/2].forEach((a,j)=>drawPerson47(30+i*58,48+j*75,{angle:a,moving:true,distance:i*2,weapon:-1}))}""")
 q.locator('canvas').first.screenshot(path=str(out/'gait_atlas.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'directions':result,'sampled_poses':512}))
print('review86 stance and swing cycle checked')
