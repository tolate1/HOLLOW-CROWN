from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review38';out.mkdir(exist_ok=True)
checks=[];errors=[];metrics=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'index.html').read_text())
  a=q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
for(const r of links36){
 const a=roadGate36(r,0),b=roadGate36(r,1);
 check(r.id+' full route passable',b.x-a.x===2390&&Array.from({length:479},(_,i)=>a.x+i*5).every(x=>!roadBlocked36(r,x,roadY36(r,x))));
 const all=treesIn38(r,-240,-320,2190,620);
 check(r.id+' unique stable tree IDs',all.length>400&&new Set(all.map(t=>t.id)).size===all.length);
 const a1=JSON.stringify(treesIn38(r,120,100,270,240));chunkCache38.clear();const a2=JSON.stringify(treesIn38(r,120,100,270,240));check(r.id+' deterministic regeneration',a1===a2);
 check(r.id+' collision tree trunk',all.slice(0,20).every(t=>roadBlocked36(r,t.x+3,t.y)));
}
check('chunk budget after full exploration',chunkCache38.size<=MAX_CHUNKS38);
check('local collision candidate bound',spatialStats38.maxCollisionCandidates<=4);
const old={stage:1,x:155,y:roadY36(links36[0],155),world35:{v:1,road36:'ash-road',regions:{}}};
check('old road migration preserves half progress',migrateSpatial38(old)&&old.x===975&&Math.abs(worldPosition37(old).x-.5)<1e-8&&!roadBlocked36(links36[0],old.x,old.y));
check('migration idempotent',!migrateSpatial38(old)&&old.x===975);
saves[0]=null;check('start new world',startWorld35(0)&&world35().spatial38===1);
foes=[];drops=[{x:35,y:145,gold:13,item:null}];let p=worldPlan35(1).east;hero.x=p.x;hero.y=p.y;
check('enter expanded road',interact35()&&road36()?.id==='ash-road');
let r=road36();hero.x=1000;hero.y=roadY36(r,1000);moveUnit(hero,3,0);clampWorld38();check('movement beyond previous clamp',hero.x===1003);
save();start(0);check('expanded road reload unchanged',hero.x===1003&&road36()?.id==='ash-road');
hero.x=530;hero.y=roadY36(r,530);check('old exit no longer teleports',!action35());
p=roadGate36(r,1);hero.x=p.x;hero.y=p.y;check('expanded endpoint works',interact35()&&hero.stage===2&&!road36());
foes=[];p=worldPlan35(2).west;hero.x=p.x;hero.y=p.y;check('reverse extended route',interact35()&&hero.x===2170);p=roadGate36(r,0);hero.x=p.x;hero.y=p.y;check('return preserves local data',interact35()&&hero.stage===1&&drops[0].gold===13);
hero.x=1000;hero.y=700;clampWorld38();check('legacy bounds unaffected',hero.x===600&&hero.y===500);
return {out,stats:{...spatialStats38},chunks:chunkCache38.size};}""")
  for row in a['out']:check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=worldPlan35(1).east.x;hero.y=worldPlan35(1).east.y;interact35();hero.x=1000;hero.y=roadY36(road36(),1000);last=1000;keys={ArrowRight:true};frame(1050);keys={}')
  check('real frame crosses old bounds',q.evaluate('hero.x>1000&&hero.x<1004'))
  for x in [-220,650,1450,2170]:
   q.evaluate(f'hero.x={x};hero.y=roadY36(road36(),hero.x);scene();combatArt();updateHUD()')
   q.screenshot(path=str(out/f'road_{x}_{w}.png'))
  metrics.append(q.evaluate('''()=>{let a=[];for(let x=-220;x<=2170;x+=30){hero.x=x;hero.y=roadY36(road36(),x);let t=performance.now();scene();g.getImageData(0,0,1,1);a.push(performance.now()-t)}a.sort((a,b)=>a-b);return {width:innerWidth,median:a[Math.floor(a.length/2)],p95:a[Math.floor(a.length*.95)],chunks:chunkCache38.size,tiles:roadTiles36.size}}'''))
  check('bounded caches during traversal',metrics[-1]['chunks']<=72 and metrics[-1]['tiles']<=192)
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors,'metrics':metrics},indent=2))
print('review38',len(checks),'passed',json.dumps(metrics))
