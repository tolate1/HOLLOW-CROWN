from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);pages=[]
 for name,file in [('before','base16.html'),('after','index.html')]:
  q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/file).read_text());q.evaluate('settings.volume=0;start(0);hero.x=70;hero.y=145;hero.weapon=0;foes=[{x:91,y:145,hp:8,max:8,cd:9,type:"guard"}];cool=0;attackWind=0;dodgeTime=0;facing=0;attack();combatStep(.14);fx.forEach(v=>v.t-=.08);updateHUD();scene();combatArt()');q.bring_to_front();q.screenshot(path=str(p/f'compare_{name}.png'));pages.append(q)
 def sim(q):
  return q.evaluate('''(()=>{let states=[];for(let i=0;i<120;i++){if(i%25===0)attack();battleTick(.02);states.push(JSON.stringify({hero,foes,drops,playing,cool,attackWind,dodgeTime}))}return states})()''')
 assert sim(pages[0])==sim(pages[1]);assert not errors; b.close()
(p/'tests_compare.json').write_text(json.dumps({'checks':['120 matched combat snapshots, same fixture'],'errors':errors},indent=2));print('120 matched snapshots')
