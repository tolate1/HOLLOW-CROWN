"""0.18 semantic art mutation controls and mobile touch input (Chromium emulation)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import json,base64,io,hashlib
p=Path(__file__).parent;out=p/'review18';out.mkdir(exist_ok=True);checks=[];errors=[];assets=[]
def check(n,r):
 assert r,n
 checks.append(n)
def render(q,expr):
 data=q.evaluate(expr);buf=base64.b64decode(data.split(',')[1]);return buf,Image.open(io.BytesIO(buf)).convert('RGBA')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 q=b.new_page(viewport={'width':1280,'height':800});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text())
 q.evaluate('start(0);hero.stage=4')
 for role in ['timber','market','forge','guild','keep','granary']:
  actual,im=render(q,f'''()=>{{c.width=144;c.height=144;g.imageSmoothingEnabled=false;facade18({{x:34,y:76,w:48,h:36,facade18:"{role}"}});return c.toDataURL()}}''')
  missing,bad=render(q,f'''()=>{{c.width=144;c.height=144;g.imageSmoothingEnabled=false;let f=facade18;facade18=()=>{{}};try{{facade18({{x:34,y:76,w:48,h:36,facade18:"{role}"}})}}finally{{facade18=f}}return c.toDataURL()}}''')
  changed=ImageChops.difference(im.convert('RGB'),bad.convert('RGB')).getbbox()
  occupancy=sum(a>0 for *_,a in im.getdata())
  check(f'{role}: authored facade draws visible pixels and mutation control changes it',occupancy>80 and changed is not None)
  (out/f'facade_{role}.png').write_bytes(actual);assets.append({'facade':role,'pixels':occupancy,'sha256':hashlib.sha256(actual).hexdigest()})
 check('six facade treatments have distinct raster outputs',len({a['sha256'] for a in assets})==6)
 normal,normal_im=render(q,'''()=>{c.width=144;c.height=144;g.imageSmoothingEnabled=false;building({x:34,y:76,w:48,h:36,kind:0,variant:'cottage',facade18:'cottage'});return c.toDataURL()}''')
 mirrored,mirror_im=render(q,'''()=>{c.width=144;c.height=144;g.imageSmoothingEnabled=false;building({x:34,y:76,w:48,h:36,kind:0,variant:'cottage',facade18:'cottage',orientation18:'mirror'});return c.toDataURL()}''')
 check('mirrored side projection is a real distinct render',ImageChops.difference(normal_im.convert('RGB'),mirror_im.convert('RGB')).getbbox() is not None)
 connector,connector_im=render(q,'''()=>{c.width=144;c.height=144;g.imageSmoothingEnabled=false;building({x:60,y:70,w:8,h:18,connector18:true});return c.toDataURL()}''')
 check('shared arcade connector has visible non-background geometry',sum(a>0 for *_,a in connector_im.getdata())>50)
 dispatch=q.evaluate('''()=>{let seen=[],original=facade18;facade18=function(h){seen.push(h.facade18);return original(h)};try{let rows=[];for(let t of [2,3,4]){hero.stage=t;for(let h of cityPlan(t).houses.slice(0,15)){seen.length=0;c.width=256;c.height=256;g.imageSmoothingEnabled=false;building({...h,x:64,y:100});rows.push({tier:t,variant:h.variant,precinct:!!h.precinct17,roles:seen.slice(),png:c.toDataURL()})}}return rows}finally{facade18=original}}''')
 expected={'inn':'timber','market':'market','smith':'forge','guild':'guild','keep':'keep','granary':'granary','cathedral':'civic','chapel':'civic'}
 for i,row in enumerate(dispatch):
  role=expected.get(row['variant'],'cottage')
  check(f"tier {row['tier']} building {i}: outer dispatcher role",row['roles']==([] if row['precinct'] else [role]))
  im=Image.open(io.BytesIO(base64.b64decode(row['png'].split(',')[1]))).convert('RGBA')
  check(f"tier {row['tier']} building {i}: visible raster",im.getchannel('A').getbbox() is not None)
  (out/f"dispatch_{row['tier']}_{i}_{row['variant']}.png").write_bytes(base64.b64decode(row['png'].split(',')[1]))
 q.close()
 q=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text())
 q.locator('nav button').first.tap();q.get_by_role('button',name='Начать',exact=True).first.tap()
 q.evaluate('hero.stage=4;hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{x:235,y:145,hp:8,max:8,cd:9,type:"guard"}];fx=[];drops=[];cool=0;attackWind=0;dodgeTime=0;dodgeCD=0;facing=0;scene()')
 q.locator('.strike').tap();q.wait_for_function('foes[0].hp<8',timeout=10000)
 check('mobile emulated touch strike damages a real target',q.evaluate('foes[0].hp<8'))
 q.evaluate('hero.x=214;hero.y=145;foes=[{x:214,y:180,hp:8,max:8,cd:9,type:"guard"}]')
 rect=q.locator('[data-key="ArrowUp"]').bounding_box();cdp=q.context.new_cdp_session(q)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':rect['x']+rect['width']/2,'y':rect['y']+rect['height']/2}]})
 try:q.wait_for_function('hero.y<140',timeout=10000)
 finally:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 check('mobile emulated directional hold moves and releases cleanly',q.evaluate('hero.y<140&&!keys.ArrowUp&&!blocked(hero.x,hero.y)'))
 q.screenshot(path=str(out/'touch_018_mobile.png'))
 check('no JavaScript page errors',not errors);b.close()
(out/'semantic18.json').write_text(json.dumps({'checks':checks,'assets':assets,'errors':errors,'limitations':['Semantic pixel mutation tests validate renderer execution, not subjective art quality.','Touch is Chromium mobile emulation, not a physical device.']},indent=2));print(json.dumps({'checks':checks,'errors':errors},indent=2))
