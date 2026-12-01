from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;out=p/'review50';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'index.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);foes=[];hero.x=234;hero.y=145;
const f=elite23({x:214,y:145},'marshal',4),s=elite23({x:214,y:145},'sentinel',2),r=elite23({x:214,y:145},'raider',3);
check('sentinel recovery window',pattern23(s).recover===1.25);
check('raider retains reach and damage',pattern23(r).range===48&&pattern23(r).damage===9);
check('marshal phase one intact',pattern23(f).recover===1.05&&pattern23(f).damage===18);
f.hp=15;eliteTick23(f,.05,false);check('phase two sweep telegraph',f.eState23==='wind'&&f.ePattern23.shape==='cone'&&f.eTimer23===.57);
const a=f.eFace23;hero.y=165;eliteTick23(f,.05,false);check('locked orientation and pattern',f.eFace23===a&&f.ePattern23.shape==='cone');
hero.y=145;eliteTick23(f,1,false);check('sweep exact damage and brief interval',hero.hp===82&&f.eState23==='recover'&&f.eTimer23===.45);
check('combo label',elitePhaseText50(f)==='Готовит продолжение');
eliteTick23(f,.46,false);eliteTick23(f,.05,false);check('followup is line',f.eState23==='wind'&&f.ePattern23.shape==='line'&&f.eTimer23===.48);
hero.y=158;eliteTick23(f,.49,false);check('sidestep dodges narrow followup',hero.hp===82&&f.eTimer23===1.25);
check('long recovery label',elitePhaseText50(f)==='Открыт');
hero.y=145;hero.hp=100;eliteTick23(r,.05,false);eliteTick23(r,.65,true);check('dodge preserves health',hero.hp===100);
check('all elite silhouettes distinct',eliteOpt50(s).role==='sentinel50'&&eliteOpt50(r).weapon===5&&eliteOpt50(f).fierce);
for(const z of [s,r,f])for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const phase of ['idle','wind','swing','recover','hurt'])drawPerson47(40,60,{...eliteOpt50(z),angle,phase,progress:.5});
check('60 draw paths execute',true);
saves[1]=null;start(1);check('legacy patterns retained',pattern23(s).recover===1.05&&pattern23(f).recover===.80);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  data=q.evaluate("""()=>{saves[0]=null;startWorld35(0);const types=['sentinel','raider','marshal'].map(k=>elite23({x:214,y:145},k,4)),canvas=document.createElement('canvas');canvas.width=400;canvas.height=300;const old=g;g=canvas.getContext('2d');let hashes=[];try{for(let i=0;i<3;i++)for(let j=0;j<4;j++){drawPerson47(50+j*100,65+i*100,{...eliteOpt50(types[i]),angle:[0,Math.PI/2,Math.PI,-Math.PI/2][j],phase:'idle'});hashes.push(hash45(Array.from(g.getImageData(j*100,i*100,100,100).data).join(',')))}}finally{g=old}return {hashes,png:canvas.toDataURL()}}""")
  check('distinct 12 raster variations',len(set(data['hashes']))==12)
  (out/f'atlas_{w}x{h}.png').write_bytes(base64.b64decode(data['png'].split(',')[1]))
  q.evaluate('hero.x=234;hero.y=145;foes=[elite23({x:214,y:145},"marshal",4)];foes[0].hp=15;eliteTick23(foes[0],.05,false);scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'phase2_wind_{w}x{h}.png'))
  q.evaluate('eliteTick23(foes[0],.6,false);scene();combatArt();updateHUD()')
  check('actual sweep',q.evaluate('hero.hp===82&&foes[0].eTimer23===.45'))
  q.screenshot(path=str(out/f'phase2_sweep_{w}x{h}.png'))
  q.evaluate('fx=[];eliteTick23(foes[0],.46,false);eliteTick23(foes[0],.05,false);scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'phase2_thrust_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review50',len(checks),'passed')
