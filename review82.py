from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review82';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':960,'height':640});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const result=[];for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
 const hashes=new Set();for(const role of Object.keys(civilianStyle82)){
 const draw=()=>{g.clearRect(0,0,W,H);drawPerson47(64,64,{role,angle:a,weapon:-1})};draw();const first=c.toDataURL();draw();if(first!==c.toDataURL())throw Error('nondeterministic');hashes.add(first)
 }result.push(hashes.size)
 }return result}""")
 assert result==[4,4,4,4],result
 q.evaluate("""()=>{g.fillStyle='#414737';g.fillRect(0,0,W,H);Object.keys(civilianStyle82).forEach((role,i)=>[0,Math.PI/2,Math.PI,-Math.PI/2].forEach((angle,j)=>drawPerson47(65+i*100,65+j*70,{role,angle,weapon:-1})))}""")
 q.locator('#world').screenshot(path=str(out/'profession_atlas.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'distinct_per_direction':result}))
print('review82 occupational raster diversity checked')
