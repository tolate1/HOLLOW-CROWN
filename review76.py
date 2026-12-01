from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review76';out.mkdir(exist_ok=True)
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':390,'height':844});q.add_init_script('window.requestAnimationFrame=()=>0')
 q.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
 q.evaluate("""()=>{saves[0]=null;startWorld35(0);foes=[];hero.stage=3;const r=roomsOuter75(3).find(r=>r.house.variant==='inn');hero.x=r.door.x;hero.y=r.door.y;interact35();hero.hp=30;world35().rations40=2;const p=restPoint76();hero.x=p.x;hero.y=p.y;scene();combatArt();updateHUD()}""")
 assert q.evaluate("restReady76()&&action35().kind==='rest76'")
 q.screenshot(path=str(out/'rest_before.png'))
 assert q.evaluate("()=>{const fn=writeChronicles45;try{writeChronicles45=()=>false;return !rest76()&&hero.hp===30&&rationCount40()===2}finally{writeChronicles45=fn}}")
 assert q.evaluate("interact35()&&hero.hp===75&&rationCount40()===1&&!rest76()")
 q.evaluate("scene();combatArt();updateHUD()");q.screenshot(path=str(out/'rest_after.png'))
 assert q.evaluate("validRested76(world35().rested76)&&!validRested76({'fake':true})")
 q.reload()
 assert q.evaluate("saves[0].hp===75&&saves[0].world35.rations40===1&&Object.values(saves[0].world35.rested76).length===1")
 q.close();b.close()
srv.shutdown()
(out/'report.json').write_text(json.dumps({'passed':True}))
print('review76 rest transaction checked')
