from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64, wave, struct
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0);hero.x=70;hero.y=145;hero.weapon=0;foes=[{x:91,y:145,hp:8,max:8,cd:9,type:"guard"}];cool=0;attackWind=0;dodgeTime=0;facing=0;attack();combatStep(.14);updateHUD();scene();combatArt()')
 check('hit effect tagged with weapon and angle',q.evaluate('fx.some(v=>v.kind==="hit"&&v.weapon===0&&v.angle===0)&&foes[0].hp===6'))
 for t in [.36,.24,.10]:
  q.evaluate(f'fx.find(v=>v.kind==="hit").t={t};scene();combatArt()');q.screenshot(path=str(p/f'impact_{t}.png'))
 check('recoil and spark drawing pure',q.evaluate('(()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();combatArt();return a===JSON.stringify({hero,foes,drops,fx})})()'))
 check('three distinct impact phases',q.evaluate('(()=>{let e=fx.find(v=>v.kind==="hit");return new Set([.36,.24,.10].map(t=>{e.t=t;scene();combatArt();return c.toDataURL()})).size===3})()'))
 check('motion setting reduces effect density',q.evaluate('(()=>{settings.motion=true;scene();combatArt();let a=c.toDataURL();settings.motion=false;scene();combatArt();let b=c.toDataURL();settings.motion=true;return a!==b})()'))
 q.evaluate('foes[0].hp=1;damageFoe(foes[0],2);updateHUD();scene();combatArt()');check('kill creates visual fall and original loot',q.evaluate('foes[0].hp===0&&fx.some(v=>v.kind==="fall")&&drops.length===1&&hero.kills===1'));q.screenshot(path=str(p/'fall.png'))
 q.evaluate('fx=[];foes=[{x:85,y:145,hp:4,max:4,cd:0,type:"knight",wind:.04,angle:Math.PI}];hero.hp=100;combatStep(.05);scene();combatArt();updateHUD()');check('enemy impact uses distinct hurt cue',q.evaluate('hero.hp===88&&fx.some(v=>v.kind==="hurt")'));q.screenshot(path=str(p/'hurt.png'))
 q.evaluate('fx=[];dodgeCD=0;dodgeTime=0;dodge();fx[0].t=.15;scene();combatArt()');check('dodge dust retains direction',q.evaluate('fx.some(v=>v.kind==="dust"&&v.angle===facing+Math.PI)'));q.screenshot(path=str(p/'dodge.png'))
 check('all audio samples finite and bounded',q.evaluate('[125,126,127,90,390,190,310,540,660,240].every(k=>{let a=sample09(k);return a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&a.some(x=>Math.abs(x)>.01)&&a[0]===0&&Math.abs(a.at(-1))<.01})'))
 check('audio cues distinct and deterministic',q.evaluate('new Set([125,126,127,90,390,190,310,540,660,240].map(k=>JSON.stringify([...sample09(k)]))).size===10&&JSON.stringify([...sample09(125)])===JSON.stringify([...sample09(125)])'))
 q.evaluate('settings.volume=0');check('mute avoids sample allocation',q.evaluate('(()=>{let a=audioCache09.size;sound(125);return a===audioCache09.size})()'))
 q.evaluate('home();artLab()');check('lab effect preview and audio controls',q.locator('#feel09').count()==1 and q.locator('[data-cue]').count()==6);q.locator('#feel09').scroll_into_view_if_needed();q.screenshot(path=str(p/'lab.png'));q.evaluate('settings.volume=45');q.locator('[data-cue="125"]').click();q.wait_for_timeout(250);check('audio context runs and caches cue after click',q.evaluate("audio?.state==='running'&&audioCache09.size>0"))
 check('no JS errors',not errors);b.close()
(p/'tests_feel.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print(len(checks),checks)
