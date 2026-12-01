from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review72';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(let t=2;t<=4;t++)for(let k=0;k<3;k++){
 const hashes=new Set();let clipped=false,cached=true;
 for(let s=0;s<12;s++){const a=treeSprite72(t,k,s);cached=cached&&a===treeSprite72(t,k,s);const d=a.getContext('2d').getImageData(0,0,48,52).data;let hash=0;for(let y=0;y<52;y++)for(let x=0;x<48;x++){const i=(y*48+x)*4;hash=(Math.imul(hash,31)+d[i]+d[i+1]*3+d[i+2]*7+d[i+3]*11)|0;if((x===0||x===47||y===0||y===51)&&d[i+3])clipped=true}hashes.add(hash)}
 out.push({tier:t,kind:k,variants:hashes.size,clipped,cached});
 }return {out,cache:treeSprites72.size}}""")
 assert result['cache']<=108,result
 for r in result['out']:assert r['cached'] and not r['clipped'] and r['variants']>=6,r
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();hero.x=400;hero.y=roadY36(road36(),400);scene();combatArt();updateHUD()}""")
 q.screenshot(path=str(out/'forest_desktop.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.screenshot(path=str(out/'forest_mobile.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review72 tree sprite checks passed',len(result['out']))
