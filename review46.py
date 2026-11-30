from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review46';out.mkdir(exist_ok=True)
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
saves[0]=null;startWorld35(0);let e=gear46();
check('starts without armor',e.owned.length===0&&defense46()===0&&hero.weapon===-1);
check('cannot equip unowned',!equipGear46('mail'));
let f=foes.find(f=>f.type==='scout');damageFoe(f,999);check('bandit grants leather once',e.owned.includes('leather')&&!grantGear46('leather'));
f=foes.find(f=>f.type==='guard');damageFoe(f,999);check('second bandit grants helm',e.owned.includes('helmet'));
check('not automatically equipped',defense46()===0);
playing=false;inventoryOpen19=true;check('equip leather',equipGear46('leather')&&defense46()===15);
check('equip helmet separate',equipGear46('helmet')&&defense46()===25);
check('guard damage reduced',hurtAmount46(9)===7);
check('unequip body',equipGear46('leather')&&defense46()===10);
playing=true;foes=[];for(let i=0;i<1000;i++)tickResidents42(.05);const p=residentsPlan42().find(p=>p.id==='keeper'),v=residentPose42(p);
hero.x=v.x;hero.y=v.y;hero.gold=64;check('merchant proximity',merchantNear46());
playing=false;shop46=true;check('insufficient coins rejected',!buyGear46('mail')&&hero.gold===64);
hero.gold=80;check('buy mail',buyGear46('mail')&&hero.gold===15&&e.owned.includes('mail'));
check('buy duplicate rejected',!buyGear46('mail')&&hero.gold===15);
check('equip mail',equipGear46('mail')&&defense46()===40);
check('body replacement mutually exclusive',equipGear46('leather')&&e.body==='leather'&&defense46()===25);
equipGear46('mail');check('buy charm',buyGear46('amulet')&&hero.gold===0);check('equip charm cap',equipGear46('amulet')&&defense46()===45&&hurtAmount46(9)===5);
check('damage minimum',hurtAmount46(1)===1);
save();start(0);check('equipment persists',gear46().body==='mail'&&gear46().head==='helmet'&&gear46().charm==='amulet'&&defense46()===45);
const bad=structuredClone(saves[0]);bad.gear46.head='mail';check('invalid slot rejected',!validSlot45(bad));
check('snapshot valid',validSlot45(saves[0]));
hero.x=35;hero.y=145;playing=false;inventoryOpen19=true;shop46=true;check('remote purchase blocked',!merchantNear46()&&!buyGear46('leather'));
saves[1]=null;start(1);check('old campaign unaffected',!gear46()&&hurtAmount46(9)===9);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];grantGear46("leather");grantGear46("helmet");grantGear46("mail");grantGear46("amulet");scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'cloth_{w}x{h}.png'))
  q.evaluate('inventory19("gear")')
  q.screenshot(path=str(out/f'gear_{w}x{h}.png'))
  q.locator('.hc46-piece').filter(has_text='Кольчуга').get_by_role('button',name='Надеть').click()
  check('actual mail equipped',q.evaluate('gear46().body==="mail"&&defense46()===30'))
  q.locator('.hc46-piece').filter(has_text='Железный шлем').get_by_role('button',name='Надеть').click()
  q.get_by_role('button',name='Вернуться в бой').click();q.evaluate('scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'armored_{w}x{h}.png'))
  check('actual defense',q.evaluate('defense46()===40&&hurtAmount46(9)===5'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review46',len(checks),'passed')
