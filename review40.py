from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review40';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base41.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;check('new beginning',startWorld35(0)&&beginning40()&&hero.weapon===-1&&hero.bag.length===0&&hero.gold===0);
check('two localized bandits',foes.length===2&&foes.every(f=>f.wild40&&!f.alert40&&Math.hypot(f.x-hero.x,f.y-hero.y)>200));
const poses=foes.map(f=>[f.x,f.y]);for(let i=0;i<20;i++)combatStep(.05);
check('safe opening no pursuit',foes.every((f,i)=>f.x===poses[i][0]&&f.y===poses[i][1])&&hero.hp===100);
let f=foes[0];hero.x=f.x;hero.y=f.y;check('local threat activates',activeBandit40(f)&&f.alert40);
hero.x=35;hero.y=145;check('distant pursuit disengages',!activeBandit40(f)&&!f.alert40);
const a=supplies40();check('two reachable distinct supplies',a.length===2&&a.every(p=>!solidAt(p.x,p.y,1,8)&&pathTo(35,145,p.x,p.y,1).length>0)&&Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)>36);
for(const p of a){hero.x=p.x;hero.y=p.y;check('collect '+p.id,interact35()&&world35().taken40[p.id]);check('no duplicate '+p.id,!interact35())}
check('correct supplies and coins',rationCount40()===2&&hero.gold===18);
const p=worldPlan35(1).cache;hero.x=p.x;hero.y=p.y;check('sword still discovered',interact35()&&hero.weapon===0&&hero.bag.includes(0));
check('unarmored type palette exists',armor21.wanderer.ink===armor21.citizen.ink);
hero.hp=60;check('cannot heal outside inventory',!useRation40());playing=false;inventoryOpen19=true;
check('ration restores health',useRation40()&&hero.hp===85&&rationCount40()===1);
check('ration caps health',useRation40()&&hero.hp===100&&rationCount40()===0);
check('no free healing',!useRation40());
save();start(0);check('reload persists supplies',beginning40()&&rationCount40()===0&&hero.gold===18&&world35().taken40.food&&world35().cacheTaken);
foes=[];let g=worldPlan35(1).east;hero.x=g.x;hero.y=g.y;check('travel after exploration',interact35()&&road36()?.id==='ash-road');
g=roadGate36(road36(),0);hero.x=g.x;hero.y=g.y;check('return does not regenerate supplies',interact35()&&hero.stage===1&&world35().taken40.purse&&world35().cacheTaken);
saves[1]=null;start(1);check('legacy campaign unchanged',!beginning40()&&hero.weapon===0&&foes.length===9);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'begin_{w}x{h}.png'))
  q.evaluate('hero.x=supplies40()[0].x;hero.y=supplies40()[0].y;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'supply_{w}x{h}.png'));q.locator('#interact35').click()
  check('real supply button collects',q.evaluate('rationCount40()===2'))
  q.evaluate('hero.hp=60;updateHUD()');q.get_by_role('button',name='Сумка',exact=True).click()
  q.screenshot(path=str(out/f'gear_{w}x{h}.png'));q.get_by_role('button',name='Использовать',exact=True).click()
  check('real ration button heals',q.evaluate('hero.hp===85&&rationCount40()===1'))
  q.get_by_role('button',name='Вернуться в бой').click()
  q.evaluate('hero.x=worldPlan35(1).cache.x;hero.y=worldPlan35(1).cache.y;updateHUD()')
  q.locator('#interact35').click();q.evaluate('scene();combatArt();updateHUD()')
  check('real sword interaction',q.evaluate('hero.weapon===0&&beginning40()'))
  q.screenshot(path=str(out/f'armed_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review40',len(checks),'passed')
