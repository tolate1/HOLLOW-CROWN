from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review52';out.mkdir(exist_ok=True)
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
saves[0]=null;startWorld35(0);foes=[];
check('daylight uses persistent clock',atmosphere52().dark===daylight52(480).dark);
check('noon clear midnight dark',daylight52(720).dark===0&&daylight52(0).dark===.48);
check('sunset warms ambient',daylight52(1080).rgb[0]>daylight52(1080).rgb[2]);
check('dawn transition smooth',Math.abs(daylight52(359.99).dark-daylight52(360.01).dark)<.001);
check('midnight seamless',Math.abs(daylight52(1439.99).dark-daylight52(.01).dark)<.001);
check('wrapped and invalid input safe',daylight52(-60).dark===daylight52(1380).dark&&daylight52(NaN).dark===daylight52(480).dark);
let max=0;for(let i=0;i<1440;i++){const d=daylight52(i);max=Math.max(max,d.dark);if(d.rgb.some(x=>x<0||x>255))throw Error('color range')}
check('bounded darkness',max<=.48);
const lights=exteriorLights52();check('village anchored lights',lights.length===3&&lights[0].x===houses41()[0].door.x+5);
const before=JSON.stringify(lights);hero.x+=30;check('lights not camera anchored',JSON.stringify(exteriorLights52())===before);
check('day lamps dormant',lightStrength52(lights[0],daylight52(720))===0);
check('night lamps active',lightStrength52(lights[0],daylight52(0))>0);
const rooms=houses41();const room=rooms[0];hero.x=room.door.x;hero.y=room.door.y;check('enter interior',interact35()&&!!room41());
check('hearth and day windows',interiorLights52(room,daylight52(720)).filter(l=>l.kind==='window').length===2&&interiorLights52(room,daylight52(0)).some(l=>l.kind==='hearth'));
check('night windows off',!interiorLights52(room,daylight52(0)).some(l=>l.kind==='window'));
check('storage has no invented hearth',!interiorLights52(rooms[2],daylight52(0)).some(l=>l.kind==='hearth'));
world35().life42.minute=1234;save();start(0);check('lighting persists via clock',world35().life42.minute===1234&&atmosphere52().dark===daylight52(1234).dark);
const hp=hero.hp;paintAtmosphere52(g,hero,atmosphere52(),390,422);check('render path no gameplay mutation',hero.hp===hp&&world35().life42.minute===1234);
saves[1]=null;start(1);check('legacy untouched',atmosphere52()===null);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=214;hero.y=145')
  means=[]
  for t,name in [(360,'dawn'),(720,'noon'),(1080,'sunset'),(0,'night')]:
   means.append(q.evaluate('t=>{world35().life42.minute=t;scene();const a=g.getImageData(0,0,W,H).data;let sum=0;for(let i=0;i<a.length;i+=4)sum+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];combatArt();updateHUD();return sum/(a.length/4)}',t))
   q.screenshot(path=str(out/f'{name}_{w}x{h}.png'))
  check('night raster darker than noon',means[3]<means[1]*.85)
  q.evaluate('hero.x=houses41()[0].door.x;hero.y=houses41()[0].door.y;interact35();scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'interior_night_{w}x{h}.png'))
  q.evaluate('world35().life42.minute=720;scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'interior_day_{w}x{h}.png'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review52',len(checks),'passed')
