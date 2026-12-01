from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review73';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const out=[];for(const r of links36){
 const a=tile36(r,-1,2),b=tile36(r,0,2),left=a.getContext('2d').getImageData(0,0,64,64).data,right=b.getContext('2d').getImageData(0,0,64,64).data;
 let match=true,colors=new Set();
 for(let y=0;y<64;y++)for(const [x,pix,offset] of [[-1,left,63],[0,right,0]]){
  const i=(y*64+offset)*4,expected=trailPixel73(r,x,128+y);match=match&&expected.every((v,k)=>v===pix[i+k])&&pix[i+3]===255;colors.add(expected.join(','));
 }
 out.push({id:r.id,match,colors:colors.size,signature:trailPixel73(r,20,roadY36(r,20)).join(',')});
 }return out}""")
 assert len(result)==5
 assert len(set(r['signature'] for r in result))==5,result
 for r in result:assert r['match'] and r['colors']>15,r
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();hero.x=400;hero.y=roadY36(road36(),400);scene();combatArt();updateHUD()}""")
 for w,h in [(1280,800),(390,844)]:
  q.set_viewport_size({'width':w,'height':h})
  for r in result:
   q.evaluate("""id=>{world35().road36=id;hero.x=400;hero.y=roadY36(road36(),400);resize();scene();combatArt();updateHUD()}""",r['id'])
   q.screenshot(path=str(out/f"{r['id']}_{w}x{h}.png"))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review73 five trail substrates checked')
