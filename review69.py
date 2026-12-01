from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review69';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 result=q.evaluate("""()=>{const prev=g,c=document.createElement('canvas');c.width=96;c.height=64;g=c.getContext('2d');const out=[];
 try{for(const p of [['#51352d','#80513e','#9b654b','#be8a65'],['#303b49','#45596e','#5b748d','#8597a5']]){
  const pts=[[12,12],[72,12],[65,48],[20,48]];
  const draw=lit=>{g.clearRect(0,0,96,64);roofSurface15(pts,p,lit);return [...g.getImageData(0,0,96,64).data]};
  const a=draw(true),same=draw(true),dark=draw(false);
  let litSum=0,darkSum=0,outside=true,colors=new Set();
  for(let y=0;y<64;y++)for(let x=0;x<96;x++){const i=(y*96+x)*4;if(a[i+3]){litSum+=a[i]+a[i+1]+a[i+2];darkSum+=dark[i]+dark[i+1]+dark[i+2];colors.add(a.slice(i,i+3).join(','));if(x<12||x>=72||y<12||y>=48)outside=false}}
  out.push({stable:a.every((v,i)=>v===same[i]),clipped:outside,lit:litSum>darkSum,colors:colors.size});
 }}finally{g=prev}return out}""")
 for r in result:assert r['stable'] and r['clipped'] and r['lit'] and r['colors']>8,r
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];const p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;interact35();const gate=roadGate36(road36(),1);hero.x=gate.x;hero.y=gate.y;interact35();foes=[];hero.x=214;hero.y=145;scene();combatArt();updateHUD()}""")
 q.screenshot(path=str(out/'city_desktop.png'))
 q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.screenshot(path=str(out/'city_mobile.png'))
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps(result,indent=2))
print('review69 roof checks passed',len(result))
