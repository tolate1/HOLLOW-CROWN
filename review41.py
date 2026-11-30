from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review41';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'base42.html').read_text())
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
saves[0]=null;startWorld35(0);const homes=houses41();
check('three distinct accessible doors',homes.length===3&&new Set(homes.map(r=>r.id)).size===3&&homes.every(r=>!solidAt(r.door.x,r.door.y,1,2)&&pathTo(35,145,r.door.x,r.door.y,1).length));
for(const r of homes){
 const seen=new Set(),q=[[78,101]];let found=false;
 for(let j=0;j<q.length;j++){const [x,y]=q[j];if(seen.has(x+','+y)||roomBlocked41(r,x,y))continue;seen.add(x+','+y);const p=chestPoint41(r);if(Math.hypot(x-p.x,y-p.y)<4)found=true;for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]])q.push([x+a,y+b])}
 check(r.name+' reachable chest and exit',found&&[...seen].some(k=>{const [x,y]=k.split(',').map(Number);return Math.hypot(x-78,y-116)<3}));
 check(r.name+' furniture collides',r.furniture.every(([k,x,y,w,h])=>roomBlocked41(r,x+w/2,y+h/2)))
}
foes=[{x:390,y:145,hp:3,max:3,type:'scout',wild40:true}];drops=[{x:330,y:145,gold:22,item:null}];let r=homes[0];hero.x=r.door.x;hero.y=r.door.y;
check('enter real interior',interact35()&&room41()?.id===r.id&&foes.length===0&&drops.length===0&&!blocked(hero.x,hero.y));
check('world exits disabled in room',exits39().length===0);
check('cannot loot from entrance',action35()?.kind!=='chest41');
let p=chestPoint41(r);hero.x=p.x;hero.y=p.y;check('open chest and obtain sword',interact35()&&hero.weapon===0&&world35().cacheTaken&&hero.gold===7);
check('no duplicate chest',!interact35()&&hero.gold===7);
save();start(0);check('interior reload',room41()?.id===r.id&&hero.x===p.x&&world35().rooms41[r.id].opened);
hero.x=78;hero.y=116;check('exit restores outdoors',interact35()&&!room41()&&hero.stage===1&&foes[0].hp===3&&drops[0].gold===22);
check('correct exterior door',Math.hypot(hero.x-r.door.x,hero.y-r.door.y)<=6&&!blocked(hero.x,hero.y));
foes=[];hero.x=r.door.x;hero.y=r.door.y;check('reenter persistent room',interact35()&&room41()?.id===r.id);hero.x=p.x;hero.y=p.y;check('chest still empty',!interact35());
hero.x=78;hero.y=116;interact35();r=homes[1];hero.x=r.door.x;hero.y=r.door.y;check('second room independent',interact35()&&room41()?.id===r.id);p=chestPoint41(r);hero.x=p.x;hero.y=p.y;check('second room loot',interact35()&&rationCount40()===2&&hero.gold===11);
check('discovery persisted',world35().discovered37['interior:'+r.id]===true);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=houses41()[0].door.x;hero.y=houses41()[0].door.y;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'door_{w}x{h}.png'));q.locator('#interact35').click()
  check('actual entry',q.evaluate('!!room41()'));q.evaluate('scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'room_{w}x{h}.png'))
  q.evaluate('hero.x=chestPoint41(room41()).x;hero.y=chestPoint41(room41()).y;scene();updateHUD()')
  q.locator('#interact35').click();check('actual chest',q.evaluate('hero.weapon===0'))
  q.evaluate('scene();updateHUD()');q.screenshot(path=str(out/f'chest_{w}x{h}.png'))
  q.evaluate('hero.x=78;hero.y=116;updateHUD()');q.locator('#interact35').click()
  check('actual exit',q.evaluate('!room41()'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review41',len(checks),'passed')
