from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review83';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':960,'height':640});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(const role of Object.keys(physique83)){
 const rows=[];for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
 g.clearRect(0,0,W,H);drawPerson47(64,64,{role,angle,weapon:-1});
 const d=g.getImageData(32,16,64,64).data;let minX=64,minY=64,maxX=-1,maxY=-1,n=0;
 for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(d[(y*64+x)*4+3]>180){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);n++}
 rows.push({minX,minY,maxX,maxY,n});
 }out.push({role,rows})
 }return out}""")
 assert len(result)==4
 for r in result:
  for a in r['rows']:assert 0<a['minX']<a['maxX']<63 and 0<a['minY']<a['maxY']<63 and a['n']>100,a
 assert len(set(tuple((a['minX'],a['maxX'],a['minY']) for a in r['rows']) for r in result))>=3,result
 q.evaluate("""()=>{g.fillStyle='#414737';g.fillRect(0,0,W,H);Object.keys(physique83).forEach((role,i)=>[0,Math.PI/2,Math.PI,-Math.PI/2].forEach((angle,j)=>drawPerson47(65+i*100,65+j*70,{role,angle,weapon:-1,moving:true,distance:11})))}""")
 q.locator('#world').screenshot(path=str(out/'physique_atlas.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review83 native-pixel physique bounds checked')
