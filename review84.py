from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review84';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':960,'height':640});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
 const hashes=new Set();for(const body of [null,'leather','mail'])for(const head of [null,'helmet']){
 const draw=()=>{g.clearRect(0,0,W,H);drawPerson47(64,64,{body,head,angle,weapon:-1})};draw();const first=c.toDataURL();draw();if(first!==c.toDataURL())throw Error('nondeterministic');hashes.add(first)
 }out.push(hashes.size)
 }return out}""")
 assert result==[6,6,6,6],result
 q.evaluate("""()=>{g.fillStyle='#414737';g.fillRect(0,0,W,H);[null,'leather','mail'].forEach((body,i)=>[0,Math.PI/2,Math.PI,-Math.PI/2].forEach((angle,j)=>drawPerson47(85+i*145,60+j*72,{body,head:i?'helmet':null,angle,weapon:0})))}""")
 q.locator('#world').screenshot(path=str(out/'armor_atlas.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'distinct_per_direction':result}))
print('review84 armor material raster diversity checked')
