from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
p=Path(__file__).parent
checks=[]; errors=[]
def check(name,result):
 assert result,name
 checks.append(name)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0)')
 q.evaluate('''window.spriteCheck=(type='hero',a=0,walk=false,phase='idle',progress=0,weapon=0,frame=0)=>{g.clearRect(0,0,W,H);character08(50,60,type,a,walk,phase,progress,weapon,frame);return c.toDataURL()}''')
 check('four class silhouettes distinct',q.evaluate("new Set(['hero','guard','knight','scout'].map(t=>spriteCheck(t))).size===4"))
 check('three equipped blade renders distinct',q.evaluate("new Set([0,1,2].map(w=>spriteCheck('hero',0,false,'idle',0,w))).size===3"))
 check('directional sprites differ',q.evaluate("new Set([0,Math.PI,Math.PI/2,-Math.PI/2].map(a=>spriteCheck('hero',a))).size===4"))
 check('walk has multiple frames',q.evaluate("new Set([0,100,200,300].map(t=>spriteCheck('hero',0,true,'idle',0,0,t))).size===4"))
 check('motion off freezes walk',q.evaluate("(()=>{settings.motion=false;let r=spriteCheck('hero',0,true,'idle',0,0,0)===spriteCheck('hero',0,true,'idle',0,0,300);settings.motion=true;return r})()"))
 check('attack poses distinct',q.evaluate("new Set(['idle','wind','swing','dodge'].map(t=>spriteCheck('hero',0,false,t,.5))).size===4"))
 q.evaluate('hero.x=70;hero.y=145;hero.weapon=0;foes=[{x:91,y:145,hp:8,max:8,cd:9,type:"guard"}];cool=0;attackWind=0;dodgeTime=0;facing=0;scene();combatArt();updateHUD()');q.screenshot(path=str(p/'stance.png'));q.evaluate('attack();scene();combatArt()');q.screenshot(path=str(p/'windup.png'));check('wind pose leaves target HP intact',q.evaluate('foes[0].hp===8'));q.evaluate('combatStep(.14);scene();combatArt()');q.screenshot(path=str(p/'swing.png'));check('attack still applies original damage',q.evaluate('foes[0].hp===6'))
 check('hero swing tagged independently of position',q.evaluate("fx.some(v=>v.owner08==='hero'&&v.weapon08===0)"));q.evaluate('hero.x+=2;scene();combatArt()');check('swing retained while moving',q.evaluate("fx.some(v=>v.owner08==='hero'&&v.x!==hero.x)"));q.evaluate('hero.bag=[0,1,2];hero.weapon=2;scene();combatArt()');q.screenshot(path=str(p/'duskblade.png'));check('render does not mutate live state',q.evaluate("(()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();combatArt();return a===JSON.stringify({hero,foes,drops,fx})})()"))
 q.evaluate('home();artLab()');check('character atlas added',q.locator('#actors08').count()==1);q.screenshot(path=str(p/'atlas.png'));check('no JS errors',not errors);b.close()
(p/'tests_actors.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2));print(len(checks),checks)
