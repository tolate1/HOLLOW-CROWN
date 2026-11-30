from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review39';out.mkdir(exist_ok=True)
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
function fresh(){saves[0]=null;startWorld35(0);foes=[];drops=[];keys={};cool=dodgeCD=dodgeTime=attackWind=0;reset32()}
function cross(g){const x0=g.p.x-g.dx*2,y0=g.p.y-g.dy*2;hero.x=g.p.x+g.dx;hero.y=g.p.y+g.dy;return walkTransition39(x0,y0)}
fresh();let g1=exits39().find(g=>g.target===2);
check('outbound east crossing',crosses39(g1,g1.p.x-2,g1.p.y,g1.p.x+1,g1.p.y));
check('inbound crossing rejected',!crosses39(g1,g1.p.x+2,g1.p.y,g1.p.x-1,g1.p.y));
check('off axis rejected',!crosses39(g1,g1.p.x-2,g1.p.y+14,g1.p.x+1,g1.p.y+14));
hero.x=g1.p.x;hero.y=g1.p.y;check('standing at gate no transition',!walkTransition39(hero.x,hero.y));
foes=[{x:g1.p.x,y:g1.p.y,hp:8,max:8,type:'guard',cd:0}];check('threat prevents automatic travel',!cross(g1)&&!road36());foes=[];
attackWind=.1;check('attack prevents crossing',!cross(g1));attackWind=0;
dodgeTime=.1;check('dodge prevents crossing',!cross(g1));dodgeTime=0;
drops=[{x:35,y:145,gold:21,item:null}];keys={ArrowRight:true};dodgeCD=.8;cool=.3;parry32.cd=1.1;
check('automatic east departure',cross(g1)&&road36()?.id==='ash-road'&&hero.x>-220&&hero.x<=-206);
check('held input and cooldowns retained',keys.ArrowRight&&dodgeCD===.8&&cool===.3&&parry32.cd===1.1);
check('arrival offset clear',!blocked(hero.x,hero.y));
check('no bounce with continuing motion',!walkTransition39(hero.x-1,hero.y)&&road36()?.id==='ash-road');
let g2=exits39().find(g=>g.target===2);
check('automatic far road exit',cross(g2)&&hero.stage===2&&!road36()&&hero.x>worldPlan35(2).west.x);
foes=[];g2=exits39().find(g=>g.target===1);check('reverse automatic road entry',cross(g2)&&hero.x<2170&&road36()?.id==='ash-road');
g2=exits39().find(g=>g.target===1);check('return keeps loot',cross(g2)&&hero.stage===1&&drops[0].gold===21);
fresh();let branch=exits39().find(g=>g.target===3);check('south branch walk',cross(branch)&&road36()?.id==='river-path'&&!blocked(hero.x,hero.y));
let exit=exits39().find(g=>g.target===3);check('branch destination clear',cross(exit)&&hero.stage===3&&!road36()&&!blocked(hero.x,hero.y));
check('branch entry inward',hero.y>branchGate37(branches37[0],3).y);
save();start(0);check('arrival persists',hero.stage===3&&!road36()&&!blocked(hero.x,hero.y));
fresh();let e=exits39().find(g=>g.target===2);hero.x=e.p.x;hero.y=e.p.y;check('manual E fallback unchanged',interact35()&&hero.x===-220);
delete hero.world35;check('legacy no auto exits',exits39().length===0&&!walkTransition39(hero.x-1,hero.y));
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=worldPlan35(1).east.x-1;hero.y=worldPlan35(1).east.y;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'gate_{w}x{h}.png'));q.keyboard.down('ArrowRight');q.evaluate('last=1000;frame(1050)')
  check('real keyboard frame crosses gate',q.evaluate('road36()?.id==="ash-road"&&keys.ArrowRight'))
  q.evaluate('frame(1100)');check('continued movement',q.evaluate('hero.x>-206&&road36()?.id==="ash-road"'))
  q.keyboard.up('ArrowRight');q.screenshot(path=str(out/f'road_{w}x{h}.png'))
  q.evaluate('hero.x=roadGate36(road36(),1).x-1;hero.y=roadGate36(road36(),1).y')
  q.keyboard.down('ArrowRight');q.evaluate('frame(1150)');q.keyboard.up('ArrowRight')
  check('real keyboard reaches city',q.evaluate('hero.stage===2&&!road36()'))
  q.screenshot(path=str(out/f'city_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review39',len(checks),'passed')
