import json
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;out=p/'review23';out.mkdir(exist_ok=True);checks=[];errors=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+ (p/'index.html').read_text())
 q.evaluate('start(0);hero.stage=4;hero.hp=100;hero.weapon=0;hero.talent=0;settings.volume=0')
 check('stage I exact spawn compatibility',q.evaluate('JSON.stringify(spawnStage(1))===JSON.stringify(spawnBefore23(1))'))
 for t,n in [(2,1),(3,2),(4,3),(7,3)]:
  check(f'tier {t} authored encounter mix and unchanged count',q.evaluate(f'spawnStage({t}).filter(f=>f.elite23).length==={n}&&spawnStage({t}).length===spawnBefore23({t}).length'))
 q.evaluate('''window.setup23=(kind)=>{hero.stage=4;hero.hp=100;hero.weapon=0;hero.talent=0;let pos=[[214,145],[190,145],[100,140],[214,160],[214,200]].find(([x,y])=>!blocked(x,y)&&!blocked(x+20,y)&&clearLine(x,y,x+20,y));if(!pos)throw Error('no lane');let [x,y]=pos;hero.x=x;hero.y=y;foes=[elite23({x:x+20,y},kind,4)];drops=[];fx=[];attackWind=0;cool=0;dodgeTime=0;dodgeCD=0;return foes[0]};void 0''')
 for kind in ['sentinel','raider','marshal']:
  q.evaluate('(k)=>setup23(k)',kind);q.evaluate('combatStep(.01);scene();combatArt();updateHUD()')
  check(kind+' wind locks and causes no instant damage',q.evaluate('foes[0].eState23==="wind"&&hero.hp===100'))
  q.screenshot(path=str(out/f'{kind}_wind.png'))
  check(kind+' renderer is pure',q.evaluate('''()=>{let s=JSON.stringify({hero,foes,fx,drops});scene();combatArt();return s===JSON.stringify({hero,foes,fx,drops})&&g.globalAlpha===1}'''))
  q.evaluate('combatStep(foes[0].eTimer23+.001);scene();combatArt();updateHUD()')
  check(kind+' actual impact and recovery',q.evaluate('hero.hp===100-foes[0].ePattern23.damage&&foes[0].eState23==="recover"'))
  q.screenshot(path=str(out/f'{kind}_recover.png'))
  q.evaluate('(k)=>setup23(k)',kind);q.evaluate('combatStep(.01);dodgeTime=.18;foes[0].eTimer23=.01;combatStep(.02)')
  check(kind+' evade avoids damage',q.evaluate('hero.hp===100&&foes[0].eState23==="recover"'))
  q.evaluate('(k)=>setup23(k)',kind);q.evaluate('combatStep(.01);hero.y+=70;combatStep(foes[0].eTimer23+.001)')
  check(kind+' locked direction permits escape',q.evaluate('hero.hp===100&&foes[0].eState23==="recover"'))
 q.evaluate('setup23("sentinel");combatStep(.01);damageFoe(foes[0],6)')
 check('sentinel frontal block',q.evaluate('foes[0].hp===foes[0].max-2'))
 q.evaluate('foes[0].eState23="recover";damageFoe(foes[0],6)')
 check('sentinel recovery full damage',q.evaluate('foes[0].hp===foes[0].max-8'))
 q.evaluate('setup23("sentinel");foes[0].eFace23=0;damageFoe(foes[0],6)')
 check('sentinel rear strike bypasses frontal armor',q.evaluate('foes[0].hp===foes[0].max-6'))
 check('exact line boundary and cone boundary',q.evaluate('''()=>{let f={x:0,y:0,eFace23:0};return hitZone23(f,48,7,{shape:"line",range:48,half:7})&&!hitZone23(f,48.1,7,{shape:"line",range:48,half:7})&&!hitZone23(f,20,7.1,{shape:"line",range:48,half:7})&&hitZone23(f,29,0,{shape:"cone",range:29,half:1.05})&&!hitZone23(f,-10,0,{shape:"cone",range:29,half:1.05})}'''))
 q.evaluate('setup23("raider");combatStep(.01);window.line23=clearLine;clearLine=()=>false;try{combatStep(foes[0].eTimer23+.001)}finally{clearLine=line23}')
 check('wall occludes even a telegraphed elite hit',q.evaluate('hero.hp===100&&foes[0].eState23==="recover"'))
 q.evaluate('setup23("marshal");combatStep(.01);let original23=foes[0].ePattern23.wind;foes[0].hp=15;window.locked23=original23===foes[0].ePattern23.wind;combatStep(foes[0].eTimer23+.001);combatStep(foes[0].eTimer23+.001);combatStep(.01)')
 check('marshal phase II faster alternate attack, no midwind timing shift',q.evaluate('locked23&&foes[0].eState23==="wind"&&foes[0].ePattern23.shape==="line"&&foes[0].ePattern23.wind===.48'))
 q.evaluate('scene();combatArt();updateHUD()');q.screenshot(path=str(out/'marshal_phase2.png'))
 check('boss bar reflects real HP',q.evaluate('!bossHUD23.el.hidden&&bossHUD23.bar.getAttribute("aria-valuenow")==="50"'))
 q.evaluate('save();start(0)')
 check('elite state persisted',q.evaluate('foes[0].elite23==="marshal"&&foes[0].hp===15&&foes[0].eState23==="wind"'))
 q.evaluate('let g23=hero.gold;damageFoe(foes[0],100);window.reward23=drops.at(-1).gold;let l23=drops.length;damageFoe(foes[0],100);window.once23=drops.length===l23')
 check('boss bonus granted once',q.evaluate('once23&&reward23===12+hero.stage*3+45'))
 for w,h in [(320,568),(844,390),(1280,800)]:
  q.set_viewport_size({'width':w,'height':h});q.evaluate('resize();setup23("marshal");combatStep(.01);scene();combatArt();updateHUD()')
  check(f'{w}x{h}: boss HUD and controls fit',q.evaluate('''()=>{let r=[...document.querySelectorAll('#stats,#hud>button,#controls button')].map(e=>e.getBoundingClientRect());return r.every(a=>a.top>=0&&a.left>=0&&a.right<=innerWidth+.1&&a.bottom<=innerHeight+.1)&&r.every((a,i)=>r.slice(i+1).every(b=>a.right<=b.left+.1||b.right<=a.left+.1||a.bottom<=b.top+.1||b.bottom<=a.top+.1))}'''))
  q.screenshot(path=str(out/f'marshal_{w}x{h}.png'))
 check('no JS errors',not errors);b.close()
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print('review23',len(checks),'passed')
