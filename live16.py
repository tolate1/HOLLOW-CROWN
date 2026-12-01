"""Short real RAF + real keyboard input under set_content/mock storage. Not HTTP persistence or performance."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;checks=[];errors=[]
def check(n,r):
 assert r,n
 checks.append(n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.get_by_text('Играть',exact=False).first.click();q.get_by_role('button',name='Начать',exact=True).first.click()
 for tier in [2,3,4]:
  q.set_viewport_size({'width':1280 if tier==3 else 390,'height':800 if tier==3 else 844});q.evaluate(f'hero.stage={tier};hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{{x:235,y:145,hp:8,max:8,cd:9,type:"guard"}}];fx=[];drops=[];cool=0;attackWind=0;dodgeTime=0;dodgeCD=0;facing=0');q.evaluate('scene();combatArt()');q.keyboard.press('Space');q.wait_for_function('foes[0].hp<8&&last>0',timeout=10000);check(f'tier {tier} real RAF attack damages foe',q.evaluate('foes[0].hp<8&&last>0'));q.evaluate('hero.x=214;hero.y=145;foes=[{x:214,y:180,hp:8,max:8,cd:9,type:"guard"}];cool=0;attackWind=0');q.keyboard.down('ArrowUp');
  try:q.wait_for_function('hero.y<140',timeout=10000)
  finally:q.keyboard.up('ArrowUp')
  check(f'tier {tier} keyboard movement remains clear',q.evaluate('hero.y<140&&!blocked(hero.x,hero.y)&&c.width===W&&c.height===H'));q.evaluate('''()=>{let h=cityPlan(hero.stage).houses[0];hero.x=h.x+h.w/2;hero.y=h.y-15;let old=building,alpha=[];building=h=>{if(hero.x>=h.x-5&&hero.x<=h.x+h.w+13&&hero.y>=h.y-36&&hero.y<h.y+5)alpha.push(g.globalAlpha);old(h)};try{scene()}finally{building=old}window.alpha16=alpha}''');check(f'tier {tier} roof occlusion and canvas restoration',q.evaluate('!blocked(hero.x,hero.y)&&alpha16.some(x=>x<1)&&g.globalAlpha===1'));q.screenshot(path=str(p/'review16'/f'live_tier{tier}.png'))
 check('no JS page errors',not errors);b.close()
(p/'review16'/'live16.json').write_text(json.dumps({'checks':checks,'errors':errors,'limitations':['set_content and mock storage','short real RAF and keyboard inputs, not 60 second benchmark']},indent=2));print(len(checks),checks)
