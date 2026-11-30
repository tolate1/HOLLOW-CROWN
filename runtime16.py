"""Real HTTP origin, real UI/save/reload, active RAF measurement and continuous video.
Run in CI with no browser policy blocking localhost. Test fixtures seed city stages; normal input drives combat.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,time,platform,math,base64,os,subprocess
p=Path(__file__).parent;out=p/'runtime_evidence16';out.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(p)))
Thread(target=server.serve_forever,daemon=True).start()
errors=[];report={'status':'running','checks':[],'limitations':['Headless desktop Chromium, not a physical phone','Scripted input and seeded city fixtures, not a subjective combat-feel assessment','Canvas+WebAudio recording omits HTML HUD; separate full-page Playwright video is silent']}
def check(name,r):
 assert r,name
 report['checks'].append(name)
def click_play(q,label):
 q.get_by_text('Играть',exact=False).first.click();q.get_by_role('button',name=label,exact=True).first.click();q.wait_for_function('playing')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);report.update(browser=b.version,platform=platform.platform(),cpu=next((x.split(':',1)[1].strip() for x in Path('/proc/cpuinfo').read_text().splitlines() if x.startswith('model name')),platform.processor()) if Path('/proc/cpuinfo').exists() else platform.processor(),logical_cpu=os.cpu_count(),html_blob=subprocess.check_output(['git','hash-object',str(p/'index.html')],text=True).strip());video_opts={} if os.environ.get('HC_NO_FULL_PAGE_VIDEO')=='1' else {'record_video_dir':str(out),'record_video_size':{'width':390,'height':844}};ctx=b.new_context(viewport={'width':390,'height':844},**video_opts);q=ctx.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(f'http://127.0.0.1:{server.server_port}/index.html',timeout=15000);q.get_by_role('button',name='Настройки',exact=True).click();q.locator('input[aria-label="Громкость"]').fill('37');q.locator('input[aria-label="Движение фона"]').uncheck();check('settings DOM intact and localStorage committed',q.evaluate('!!document.getElementById("menu")&&JSON.parse(localStorage.getItem("hc.settings")).volume===37&&!JSON.parse(localStorage.getItem("hc.settings")).motion'));q.get_by_role('button',name='Назад').click();click_play(q,'Начать')
  q.evaluate('hero.stage=4;hero.x=214;hero.y=145;hero.gold=123;hero.bag=[0,1];foes=spawnStage(4);foes.forEach(safeSpawn);drops=[];save()');q.get_by_role('button',name='Пауза').click();q.reload();q.get_by_role('button',name='Настройки',exact=True).click();check('real reload restores settings',q.locator('input[aria-label="Громкость"]').input_value()=='37' and not q.locator('input[aria-label="Движение фона"]').is_checked());q.locator('input[aria-label="Движение фона"]').check();q.get_by_role('button',name='Назад').click();click_play(q,'Продолжить');check('real reload restores city save, gold and gear',q.evaluate('hero.stage===4&&hero.gold===123&&hero.bag.includes(1)'));q.wait_for_timeout(150)
  # Continuous canvas capture with actual WebAudio output. Mirror destination connections for QA only.
  q.evaluate('''async()=>{if(!audio)throw Error('audio not created');await audio.resume();let dest=audio.createMediaStreamDestination(),original=AudioNode.prototype.connect;AudioNode.prototype.connect=function(node,...args){if(node===audio.destination)original.call(this,dest);return original.call(this,node,...args)};let stream=c.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));let mime=['video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));let rec=new MediaRecorder(stream,{mimeType:mime});let chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};window.cap16={rec,chunks,original,stream,dest};rec.start(1000);let samples=[],active=0,prev=null,was=false;window.monitor16={samples,get active(){return active}};function tick(t){if(prev!==null&&playing&&was){let dt=t-prev;samples.push(dt);active+=dt}prev=t;was=playing;requestAnimationFrame(tick)}requestAnimationFrame(tick)}''')
  # At least 60 seconds of active game RAF, not wall time spent in menus. Resurrect via UI if needed.
  began=time.monotonic();i=0;deaths=0;report['active_tiers']=[]
  for tier in [2,3,4]:
   # Explicit fixture selection, no invulnerability or altered combat stats.
   q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;hero.hp=100;foes=spawnStage({tier});foes.forEach(safeSpawn);drops=[];save()')
   q.set_viewport_size({'width':390 if tier!=3 else 1280,'height':844 if tier!=3 else 800});q.wait_for_timeout(200);check(f'tier {tier} resize canvas and clear spawn',q.evaluate('c.width===W&&c.height===H&&foes.every(f=>!blocked(f.x,f.y))&&!blocked(hero.x,hero.y)'))
   # Sample roof occlusion using a legal position behind the first house; then return to plaza.
   q.evaluate('''()=>{let h=cityPlan(hero.stage).houses[0],x=h.x+h.w/2,y=h.y-15;if(blocked(x,y))throw Error('occlusion probe blocked');hero.x=x;hero.y=y;let original=building,alpha=[];building=h=>{if(hero.x>=h.x-5&&hero.x<=h.x+h.w+13&&hero.y>=h.y-36&&hero.y<h.y+5)alpha.push(g.globalAlpha);original(h)};try{scene()}finally{building=original}window.occlusion16=alpha;hero.x=214;hero.y=145}''');check(f'tier {tier} roof occlusion alpha',q.evaluate('occlusion16.some(a=>a<1)&&g.globalAlpha===1'))
   tier_start=q.evaluate('monitor16.active');goal=tier_start+20000
   while q.evaluate('monitor16.active')<goal:
    if time.monotonic()-began>150:raise RuntimeError('active gameplay timeout')
    if not q.evaluate('playing'):
     if q.get_by_role('button',name='Возродиться').is_visible():q.get_by_role('button',name='Возродиться').click();deaths+=1
     elif q.get_by_role('button',name='Продолжить поход').is_visible():q.get_by_role('button',name='Продолжить поход').click()
     else:raise RuntimeError('Unexpected inactive game screen')
    direction=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][i%4];q.keyboard.down(direction)
    try:
     for _ in range(3):q.keyboard.press('Space');q.wait_for_timeout(180)
    finally:q.keyboard.up(direction)
    if i%4==0:q.keyboard.press('Shift')
    i+=1
   report['active_tiers'].append({'tier':tier,'active_ms':q.evaluate('monitor16.active')-tier_start});q.screenshot(path=str(out/f'tier{tier}_active.png'))
  metrics=q.evaluate('({samples:monitor16.samples,active_ms:monitor16.active,stage:hero.stage,health:hero.hp,clock})');samples=sorted(metrics.pop('samples'));check('at least 60 seconds active RAF',len(samples)>0 and metrics['active_ms']>=60000);report.update(duration_wall_s=round(time.monotonic()-began,2),frames=len(samples),p50_ms=round(samples[math.floor((len(samples)-1)*.5)],2),p95_ms=round(samples[math.floor((len(samples)-1)*.95)],2),deaths=deaths,**metrics)
  # Save continuous stream; chunk transfer to avoid giant single protocol payload.
  capture=q.evaluate('''async()=>{let o=cap16;await new Promise(r=>{o.rec.onstop=r;o.rec.stop()});AudioNode.prototype.connect=o.original;let blob=new Blob(o.chunks,{type:o.rec.mimeType});window.record16=blob;return {size:blob.size,type:blob.type,audio:o.stream.getAudioTracks().length,video:o.stream.getVideoTracks().length}}''');check('continuous canvas+audio recording contains both tracks',capture['size']>10000 and capture['audio']==1 and capture['video']==1)
  with (out/'gameplay_audio.webm').open('wb') as f:
   for off in range(0,capture['size'],32768):
    data=q.evaluate('''async off=>{let b=record16.slice(off,off+32768);return await new Promise((ok,fail)=>{let r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=fail;r.readAsDataURL(b)})}''',off);chunk=base64.b64decode(data,validate=True);assert len(chunk)==min(32768,capture['size']-off);f.write(chunk)
  report['capture']=capture;check('no JS page errors',not errors);report['status']='passed';video=q.video;ctx.close();report['full_page_video']=Path(video.path()).name if video else None;b.close()
except Exception as e:
 report['status']='blocked_or_failed';report['error']=str(e);raise
finally:
 report['errors']=errors;server.shutdown();(out/'runtime.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
