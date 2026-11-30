"""Normal-origin, real RAF, persistence and 60 s browser traversal. No mocks."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json, time, platform, math
p=Path(__file__).parent; out=p/'runtime_evidence';out.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(p)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[];report={'status':'running','limitations':['Headless desktop Chromium, not a physical phone','Playwright recording has no audio','Input is scripted; not a subjective combat-feel assessment']}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);report['browser']=b.version;report['platform']=platform.platform()
  ctx=b.new_context(viewport={'width':390,'height':844},record_video_dir=str(out),record_video_size={'width':390,'height':844});q=ctx.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(f'http://127.0.0.1:{server.server_port}/index.html',timeout=15000)
  q.get_by_role('button',name='Настройки',exact=True).click();q.locator('input[aria-label="Громкость"]').fill('37');q.evaluate('home()');q.evaluate('start(0);hero.stage=4;hero.x=214;hero.y=145;foes=spawnStage(4);foes.forEach(safeSpawn);drops=[];save();leave()')
  q.reload();assert q.evaluate('settings.volume===37&&saves[0].stage===4');report['real_reload_save_and_settings']=True
  q.evaluate('start(0);window.timing15=[];window.active15=0;let prior15=performance.now();function watch15(t){let dt=t-prior15;prior15=t;timing15.push(dt);if(playing)active15+=dt;requestAnimationFrame(watch15)};requestAnimationFrame(watch15)')
  began=time.monotonic();i=0
  while time.monotonic()-began<60:
   if not q.evaluate('playing'):q.evaluate('resume()')
   direction=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][i%4];q.keyboard.down(direction)
   try:
    for _ in range(3):q.keyboard.press('Space');q.wait_for_timeout(200)
   finally:q.keyboard.up(direction)
   if i%4==0:q.keyboard.press('Shift')
   i+=1
  metrics=q.evaluate('({samples:timing15.slice(1),active_ms:active15,stage:hero.stage,health:hero.hp,clock})');samples=sorted(metrics.pop('samples'));assert samples and metrics['active_ms']>30000
  report.update({'duration_wall_s':round(time.monotonic()-began,2),'frames':len(samples),'p50_ms':round(samples[math.floor((len(samples)-1)*.5)],2),'p95_ms':round(samples[math.floor((len(samples)-1)*.95)],2),**metrics});q.screenshot(path=str(out/'runtime_final.png'));report['errors']=errors;assert not errors,errors;report['status']='passed';video=q.video;ctx.close();report['video']=Path(video.path()).name;b.close()
except Exception as e:
 report['status']='blocked_or_failed';report['error']=str(e);report['errors']=errors;raise
finally:
 server.shutdown();(out/'runtime.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
