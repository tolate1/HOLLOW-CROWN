"""Semantic asset probes and real Chromium emulated touch (not a physical phone)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json,base64,io
p=Path(__file__).parent;out=p/'review17';checks=[];errors=[];assets=[]
def check(n,r):
 assert r,n
 checks.append(n)
def metrics(im):
 bb=im.getbbox(); data=list(im.getdata());return {'bounds':bb,'height':bb[3]-bb[1], 'blue':sum(a>240 and b>r+22 and b>g+12 for r,g,b,a in data),'orange':sum(a>240 and r>g+28 and g>b+12 for r,g,b,a in data)}
def semantic(role,m):
 if role=='nave':return m['blue']>200 and m['blue']>m['orange']*2 and m['height']>=85
 if role=='chapter':return m['orange']>150 and m['orange']>m['blue']*2 and 65<=m['height']<85
 return m['orange']>120 and m['orange']>m['blue']*2 and m['height']<58
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);q=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.evaluate('start(0);hero.stage=4')
 for role,wrong in [('nave','chapter'),('chapter','nave'),('cloister','chapter')]:
  # Probe actual outer dispatch. Wrong role is drawn on the SAME footprint, not an empty renderer.
  def probe(r):
   data=q.evaluate('''([role,r])=>{let h=cityPlan(4).houses.find(h=>h.precinct17===role);c.width=180;c.height=180;g.imageSmoothingEnabled=false;building({...h,x:40,y:80,precinct17:r});return c.toDataURL()}''',[role,r]);buf=base64.b64decode(data.split(',')[1]);return buf,metrics(Image.open(io.BytesIO(buf)).convert('RGBA'))
  buf,m=probe(role);_,bad=probe(wrong);print(role,m,wrong,bad);check(role+' semantic snapshot and wrong-dispatch negative control',semantic(role,m) and not semantic(role,bad));(out/f'precinct_{role}.png').write_bytes(buf);assets.append({'role':role,'metrics':m,'wrong_role':wrong,'wrong_metrics':bad})
 q.close();q=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+ (p/'index.html').read_text());q.get_by_text('Играть',exact=False).first.tap();q.get_by_role('button',name='Начать',exact=True).first.tap();q.evaluate('hero.stage=4;hero.x=214;hero.y=145;hero.hp=100;hero.weapon=0;hero.talent=0;foes=[{x:235,y:145,hp:8,max:8,cd:9,type:"guard"}];fx=[];drops=[];cool=0;attackWind=0;dodgeTime=0;dodgeCD=0;facing=0;scene()');q.locator('.strike').tap();q.wait_for_function('foes[0].hp<8',timeout=10000);check('emulated touch attack causes damage',q.evaluate('foes[0].hp<8'))
 q.evaluate('hero.x=214;hero.y=145;foes=[{x:214,y:180,hp:8,max:8,cd:9,type:"guard"}]');rect=q.locator('[data-key="ArrowUp"]').bounding_box();cdp=q.context.new_cdp_session(q);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':rect['x']+rect['width']/2,'y':rect['y']+rect['height']/2}]});
 try:q.wait_for_function('hero.y<140',timeout=10000)
 finally:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 check('emulated touch hold moves and releases direction',q.evaluate('hero.y<140&&!keys.ArrowUp&&!blocked(hero.x,hero.y)'));q.screenshot(path=str(out/'touch_390.png'));check('no JS page errors',not errors);b.close()
(out/'semantic17.json').write_text(json.dumps({'checks':checks,'assets':assets,'errors':errors,'limitations':['synthetic native pixel signatures; not art quality proof','desktop Chromium touch emulation with mock storage; not a physical phone']},indent=2));print(checks)
