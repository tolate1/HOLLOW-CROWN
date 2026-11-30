from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review34';out.mkdir(exist_ok=True)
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
function setup(){hero={x:35,y:145,stage:2,hp:100,weapon:0,talent:0,kills:0,xp:0,level:1,gold:100,bag:[0],mission34:{stage:2,captured:0}};playing=true;foes=[];drops=[];fx=[];cool=attackWind=dodgeCD=dodgeTime=0;hold34=0;reset32();settings.volume=0}
function go(p){hero.x=p.x;hero.y=p.y}
function hold(){for(let i=0;i<20;i++)captureTick34(.1)}
setup();const a=plan34();check('three reachable distinct points',a.length===3&&a.every(p=>!solidAt(p.x,p.y,2,12)&&pathTo(35,145,p.x,p.y,2).length>0)&&a.every((p,i)=>a.slice(i+1).every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=38)));
if(a.length!==3)return out;
check('no automatic victory on empty roster',!finishReady34());
go(a[0]);foes=[{x:a[0].x+3,y:a[0].y,hp:5,max:5,type:'guard'}];hold();check('contested prevents capture',progress34()===0&&hold34===0);
foes=[];for(let i=0;i<10;i++)captureTick34(.1);check('half hold incomplete',progress34()===0&&hold34>.9);
go(a[1]);captureTick34(.1);check('wrong point resets progress',hold34===0);
go(a[0]);hold();check('first point captured',progress34()===1);go(a[1]);hold();check('second point captured',progress34()===2);
go(a[2]);foes=[{x:a[0].x,y:a[0].y,hp:5,max:5,type:'knight',elite23:'sentinel'}];check('captain blocks exit',!finishReady34());
foes=[{x:a[0].x,y:a[0].y,hp:5,max:5,type:'guard'}];drops=[{x:a[0].x,y:a[0].y,gold:10,item:null}];check('loot blocks exit',!finishReady34());drops=[];
check('living distant ordinary enemy permits exit',finishReady34());
foes.push({x:a[2].x+3,y:a[2].y,hp:5,max:5,type:'guard'});check('contested exit prevents victory',!finishReady34());foes.pop();
hero.contract25={stage:2,id:'hunt',need:1,kills:1,claimed:false,target:'any'};check('contract pays once at exit',settleContract25()===55&&settleContract25()===0&&hero.gold===155);
go(a[0]);check('exit location required',!finishReady34());
delete hero.mission34;foes=[];check('legacy clear condition preserved',finishReady34());
setup();hero.mission34.captured=1;save();start(0);check('captured point persisted',progress34()===1&&hold34===0);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('start(0);hero.stage=1;hero.mission34=null;advance();foes=[];drops=[];hero.x=plan34()[0].x;hero.y=plan34()[0].y;scene();combatArt();updateHUD()')
  check('real advance activates siege',q.evaluate('mission34()&&progress34()===0&&playing'))
  q.bring_to_front();q.screenshot(path=str(out/f'capture_{w}x{h}.png'))
  q.evaluate('for(let i=0;i<20;i++)battleTick(.1)')
  check('actual tick captures point',q.evaluate('progress34()===1&&playing'))
  q.evaluate('hero.hp=0;battleTick(.01)')
  check('death resets objective',q.evaluate('progress34()===0&&!playing'))
  q.get_by_role('button',name='Возродиться',exact=True).click()
  q.evaluate('foes=[];drops=[];for(let p of plan34().slice(0,2)){hero.x=p.x;hero.y=p.y;for(let i=0;i<20;i++)battleTick(.1)};hero.x=plan34()[2].x;hero.y=plan34()[2].y;scene();combatArt();updateHUD()')
  check('exit ready',q.evaluate('exitReady34()&&playing'))
  q.screenshot(path=str(out/f'exit_{w}x{h}.png'))
  q.evaluate('battleTick(.01)');check('real result',q.get_by_text('Поселение пало',exact=True).is_visible())
  q.get_by_role('button',name='Продолжить поход',exact=True).click();check('next region clears siege',q.evaluate('hero.stage===3&&!mission34()&&playing'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review34',len(checks),'passed')
