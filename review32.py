from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review32';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844),(320,568),(844,390)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
  q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+(p/'index.html').read_text())
  for row in q.evaluate("""()=>{
const results=[];const chk=(name,v)=>{results.push({name,pass:!!v})};
function fixture(){hero={x:214,y:145,stage:1,hp:100,weapon:0,talent:0,kills:0,xp:0,level:1,gold:0,bag:[0]};playing=true;foes=[];drops=[];fx=[];cool=attackWind=dodgeCD=dodgeTime=0;facing=0;reset32();settings.volume=0}
function guard(x=234,y=145){return {x,y,type:'guard',hp:20,max:20,wind:.05,angle:Math.atan2(145-y,214-x),cd:0}}
fixture();foes=[guard()];chk('activation',activateParry32());chk('duplicate blocked',!activateParry32());combatStep(.06);chk('normal impact blocked',hero.hp===100&&parry32.charge>0&&parry32.window===0);
foes=[guard(),guard(236,147)];for(let f of foes){f.wind=0;f.cd=9}attackFacing=0;swing();chk('counter once',foes[0].hp===15&&foes[1].hp===18&&parry32.charge===0);
fixture();foes=[guard()];combatStep(.06);chk('passive damage unchanged',hero.hp===93);
fixture();activateParry32();foes=[guard(194,145)];combatStep(.06);chk('rear strike not blocked',hero.hp===93&&parry32.charge===0);
fixture();activateParry32();attack();dodge();chk('no cancel during guard',!attackWind&&!dodgeTime);
fixture();activateParry32();combatStep(.3);foes=[guard()];combatStep(.06);chk('expiry takes damage',hero.hp===93&&!parry32.charge);
fixture();foes=[guard(),guard(235,146)];activateParry32();combatStep(.06);chk('one hit only',hero.hp===93&&parry32.charge>0);
fixture();let f=elite23(guard(),'raider',3);f.eState23='wind';f.eTimer23=.05;f.eFace23=Math.PI;f.ePattern23=pattern23(f);foes=[f];activateParry32();combatStep(.06);chk('elite actual impact blocked',hero.hp===100&&parry32.charge>0&&f.eState23==='recover');
fixture();foes=[guard()];activateParry32();combatStep(.06);foes=[];combatStep(2.6);chk('counter expires',parry32.charge===0&&parry32.cd===0);
fixture();cool=.1;chk('recovery cannot cancel',!activateParry32());
fixture();activateParry32();playing=false;chk('not outside combat',!activateParry32());reset32();chk('reset transient',!parry32.cd&&!parry32.window&&!parry32.charge);
return results;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('start(0);hero.stage=1;hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{x:234,y:145,type:"guard",hp:20,max:20,wind:.05,angle:Math.PI,cd:0}];drops=[];fx=[];reset32();scene();combatArt();updateHUD()')
  check('44px viewport bounds',q.evaluate('''()=>[...document.querySelectorAll('#controls button,#hud>button')].filter(e=>!e.hidden).every(e=>{let r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1})'''))
  check('no overlapping controls',q.evaluate('''()=>{let r=[...document.querySelectorAll('#controls button,#hud>button,#stats')].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());return r.every((a,i)=>r.slice(i+1).every(b=>a.right<=b.left+.1||b.right<=a.left+.1||a.bottom<=b.top+.1||b.bottom<=a.top+.1))}'''))
  q.bring_to_front();q.screenshot(path=str(out/f'ready_{w}x{h}.png'))
  q.get_by_role('button',name='Парирование',exact=True).click()
  q.evaluate('scene();combatArt();updateHUD()');check('real button window',q.evaluate('parry32.window>0&&refs22.evade.disabled'))
  q.screenshot(path=str(out/f'guard_{w}x{h}.png'))
  q.evaluate('combatStep(.06);scene();combatArt();updateHUD()');check('actual impact counter',q.evaluate('hero.hp===100&&parry32.charge>0'))
  q.screenshot(path=str(out/f'counter_{w}x{h}.png'))
  q.get_by_role('button',name='Удар',exact=True).click()
  q.evaluate('combatStep(.14);scene();combatArt();updateHUD()');check('actual counter damage',q.evaluate('foes[0].hp===15&&parry32.charge===0'))
  q.evaluate('reset32();cool=0;attackWind=0;dodgeTime=0;updateHUD()');q.keyboard.press('q');check('keyboard Q',q.evaluate('parry32.window>0'))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review32',len(checks),'passed')
