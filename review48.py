from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent;out=p/'review48';out.mkdir(exist_ok=True)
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
saves[0]=null;startWorld35(0);const scout=foes.find(f=>f.type==='scout'),bandit=foes.find(f=>f.type==='guard'),l=law43(),guard=l.guard;
check('three roles distinct',hostileOpt48(scout).role==='scout48'&&hostileOpt48(bandit).role==='bandit48'&&hostileOpt48(guard,true).role==='watch48');
check('equipment silhouettes distinct',hostileOpt48(scout).head==='hood48'&&hostileOpt48(bandit).body==='leather'&&hostileOpt48(guard,true).body==='mail');
track48(scout,scout.x,scout.y);check('idle bandit no walk',!hostileOpt48(scout).moving);
track48(scout,scout.x-2,scout.y);check('displacement drives walk',hostileOpt48(scout).moving&&hostileOpt48(scout).distance===2);
scout.wind=.16;scout.angle=Math.PI;check('locked attack pose',hostileOpt48(scout).phase==='wind'&&hostileOpt48(scout).angle===Math.PI&&hostileOpt48(scout).progress===.5&&!hostileOpt48(scout).moving);
scout.wind=0;track48(scout,scout.x-100,scout.y);check('teleport excluded',!hostileOpt48(scout).moving);
foes=[];guard.x=214;guard.y=145;hero.x=229;hero.y=145;guard.angle=0;l.violent44=true;l.bounty=60;
tickViolence44(.05);check('guard wind duration intact',guard.wind44===.65&&hero.hp===100);
check('guard sector max radius',guardReach48(guard.x,guard.y,0)===24);
guardSector48(guard);
for(let i=0;i<14;i++)tickViolence44(.05);
check('guard damage and recovery intact',hero.hp===91&&guard.recover44>0);
const arc=fx.find(e=>e.kind==='guardArc48');check('guard swing emitted even after impact',!!arc&&hostileOpt48(guard,true).phase==='swing');
guardTrail48(arc);
for(const f of [scout,bandit,guard])for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const phase of ['idle','wind','swing','hurt'])drawPerson47(40,60,{...hostileOpt48(f,f===guard),angle:a,phase,progress:.5});
check('48 draw paths execute',true);
const h=layout(1)[0];let x=h.x-12,y=h.y+8;
check('sector clips against building',guardReach48(x,y,0)<24);
save();start(0);check('transient gait not persisted',!gait48.has(law43().guard));
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  data=q.evaluate("""()=>{saves[0]=null;startWorld35(0);const types=[foes[0],foes[1],law43().guard],canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const old=g;g=canvas.getContext('2d');let hashes=[];try{for(let i=0;i<3;i++)for(let j=0;j<4;j++){drawPerson47(40+j*80,65+i*80,{...hostileOpt48(types[i],i===2),angle:[0,Math.PI/2,Math.PI,-Math.PI/2][j],phase:'idle'});hashes.push(hash45(Array.from(g.getImageData(j*80,i*80,80,80).data).join(',')))}}finally{g=old}return {hashes,png:canvas.toDataURL()}}""")
  check('12 distinct raster variations',len(set(data['hashes']))==12)
  (out/f'atlas_{w}x{h}.png').write_bytes(base64.b64decode(data['png'].split(',')[1]))
  q.evaluate('foes=[];let l=law43();l.bounty=60;l.violent44=true;l.guard.x=214;l.guard.y=145;hero.x=229;hero.y=145;tickViolence44(.05);scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'wind_{w}x{h}.png'))
  q.evaluate('for(let i=0;i<14;i++)tickViolence44(.05);scene();combatArt();updateHUD()')
  check('actual strike',q.evaluate('hero.hp===91&&fx.some(e=>e.kind==="guardArc48")'))
  q.screenshot(path=str(out/f'strike_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review48',len(checks),'passed')
