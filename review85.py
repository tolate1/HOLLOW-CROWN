from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review85';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':960,'height':640});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(const a of [0,Math.PI/4,Math.PI/2,Math.PI,-Math.PI/2]){
 const hashes=new Set();for(let id=0;id<6;id++){
 const draw=()=>{g.clearRect(0,0,W,H);id===5?spear50(64,64,a):blade21(64,64,a,id)};draw();const first=c.toDataURL();draw();if(first!==c.toDataURL())throw Error('nondeterministic');hashes.add(first)
 }out.push(hashes.size)
 }return out}""")
 assert result==[6,6,6,6,6],result
 q.evaluate("""()=>{g.fillStyle='#414737';g.fillRect(0,0,W,H);for(let id=0;id<6;id++)[0,Math.PI/4,Math.PI/2,Math.PI].forEach((a,j)=>{const x=48+id*76,y=55+j*76;id===5?spear50(x,y,a):blade21(x,y,a,id)})}""")
 q.locator('#world').screenshot(path=str(out/'weapon_atlas.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'distinct_per_direction':result}))
print('review85 six weapon silhouettes in five directions checked')
