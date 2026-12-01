from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review87';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':390,'height':844});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const origins=new Set(),classes=new Set(),worlds=new Set();for(let i=0;i<256;i++){
 const a=generateSociety87(i),b=generateSociety87(i);
 if(JSON.stringify(a)!==JSON.stringify(b)||!validSociety87(a))throw Error('seed '+i);
 origins.add(a.origin);classes.add(a.classId);worlds.add(JSON.stringify(a.settlements));
 const before=a.day;societyDay87(a);if(a.day!==before+1||!validSociety87(a))throw Error('day '+i);
 }return {origins:origins.size,classes:classes.size,worlds:worlds.size}}""")
 assert result=={'origins':10,'classes':6,'worlds':256},result
 assert q.evaluate("()=>{saves[0]=null;return startSeeded87(0,12345)}")
 assert q.evaluate("()=>{const s=world35().society87,o=origins87.find(o=>o[0]===s.origin);return s.seed===12345&&hero.gold===o[2]&&rationCount40()===o[3]&&hero.weapon===-1}")
 q.evaluate("()=>{world35().life42.minute=1439.9;world35().society87.lastMinute=1439.9;battleTick(.05)}")
 assert q.evaluate("world35().society87.day===1")
 q.evaluate("inventory19('gear')")
 q.screenshot(path=str(out/'seeded_chronicle.png'))
 q.reload()
 assert q.evaluate("saves[0].world35.society87.seed===12345&&saves[0].world35.society87.day===1")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review87 seeded chronicle and society accounting checked')
