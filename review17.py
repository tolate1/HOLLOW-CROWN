"""Focused precinct regression: exact other-tier equality, local allowed mask, real lab drawing bounds."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageDraw
import io,base64,json,subprocess,hashlib
p=Path(__file__).parent;out=p/'review17';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[];bounds=[]
def check(n,r):
 assert r,n
 checks.append(n)
def raw(q):return base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1])
def fixture(q,t):q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.gold=0;foes=[{{x:214,y:120,hp:3,max:3,cd:9,type:"guard"}},{{x:214,y:160,hp:3,max:3,cd:9,type:"knight"}}];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
def make(b,f,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+f.read_text());return q
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);browser=b.version
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base17.html',w,h);q=make(b,p/'index.html',w,h)
  for t in [1,2,3,4]:
   frames=[];stats=[]
   for name,page in [('016',a),('017',q)]:
    fixture(page,t);page.bring_to_front();page.evaluate('scene();combatArt();updateHUD()');page.wait_for_timeout(80);data=raw(page);frames.append(Image.open(io.BytesIO(data)).convert('RGB'));page.screenshot(path=str(out/f'{name}_tier{t}_{w}.png'));page.evaluate('c.style.visibility="hidden"');stats.append(Image.open(io.BytesIO(page.locator('#stats').screenshot())).convert('RGB'));page.evaluate('c.style.visibility="visible"')
   diff=ImageChops.difference(*frames);box=diff.getbbox();mask=Image.new('L',diff.size);ox,oy=round(diff.width/2-214),round(diff.height/2-145)
   if t==4:ImageDraw.Draw(mask).rectangle((250+ox,-20+oy,435+ox,145+oy),fill=255)
   outside=Image.composite(Image.new('RGB',diff.size),diff,mask);check(f'tier {t} {w} local scope',outside.getbbox() is None and (box is not None if t==4 else box is None));check(f'tier {t} {w} stats identical',ImageChops.difference(*stats).getbbox() is None);diff.save(out/f'diff_{t}_{w}.png');mask.save(out/f'mask_{t}_{w}.png');pairs.append({'tier':t,'viewport':[w,h],'changed_pixels':sum(v!=(0,0,0) for v in diff.getdata()),'outside':outside.getbbox(),'diff_bbox':box})
  a.close();q.close()
 q=make(b,p/'index.html',1280,800);fixture(q,4)
 # Test actual precinct artwork on oversized transparent probe; exact bounds are measured, not inferred from footprint.
 for which,aw,ah,expr in [('blocks',300,260,'[...cityPlan(4).houses.slice(2,5).map(h=>({...h,x:h.x-243,y:h.y+13})),...cityPlan(4).houses.slice(5,7).map(h=>({...h,x:h.x-43,y:h.y-12}))]'),('precinct',200,184,'cityPlan(4).houses.slice(2,5).map(h=>({...h,x:h.x-248,y:h.y+36}))')]:
  q.evaluate(f'home();c.width={aw+128};c.height={ah+128};g.translate(64,64);for(let h of {expr})building(h);g.resetTransform()');im=Image.open(io.BytesIO(raw(q))).convert('RGBA');bb=im.getbbox();print(which,bb);check(f'{which}: actual artwork plus padding fits atlas',bb and bb[0]>=66 and bb[1]>=66 and bb[2]<=aw+62 and bb[3]<=ah+62);bounds.append({'atlas':which,'size':[aw,ah],'art_bounds':[v-64 for v in bb]})
 q.evaluate('resize();start(0);hero.stage=4;hero.x=214;hero.y=145');check('three authored roles and exact footprint connection',q.evaluate('''()=>{let [a,b,c]=cityPlan(4).houses.slice(2,5);return a.precinct17==='nave'&&b.precinct17==='chapter'&&c.precinct17==='cloister'&&a.x+a.w===b.x&&b.y+b.h===c.y}'''))
 for role in ['nave','chapter','cloister']:
  # The first available legal position within renderer's actual occlusion zone.
  probe=q.evaluate('''role=>{let h=cityPlan(4).houses.find(h=>h.precinct17===role);for(let y=h.y-15;y>=h.y-35;y--)for(let x=h.x+6;x<h.x+h.w-5;x+=3)if(!blocked(x,y))return [x,y];return null}''',role)
  if probe:
   q.evaluate('''([role,x,y])=>{hero.x=x;hero.y=y;let f=building,alphas=[];building=h=>{if(h.precinct17===role)alphas.push(g.globalAlpha);f(h)};try{scene()}finally{building=f}window.probe17=alphas}''',[role,*probe]);check(f'{role}: legal occlusion restores canvas',q.evaluate('probe17.length===1&&probe17[0]<1&&g.globalAlpha===1'))
  else:
   # Cloister rear shares a solid wall; must not falsely claim walkable rear.
   check(f'{role}: no accessible rear zone because connected to chapter',role=='cloister' and q.evaluate('''()=>{let h=cityPlan(4).houses.find(h=>h.precinct17==='cloister');return blocked(h.x+h.w/2,h.y-15)}'''))
 q.close()
 for w,h in [(1280,800),(390,844)]:
  q=make(b,p/'index.html',w,h);q.get_by_role('button',name='Атлас мира').click();q.bring_to_front();q.wait_for_timeout(80);check(f'lab {w} updated actual canvas sizes',q.evaluate('document.querySelector("#blocksLab16").height===260&&document.querySelector("#precinct17").height===184'));q.locator('#menu').evaluate('(m)=>m.scrollTop=m.scrollHeight');q.wait_for_timeout(80);check(f'lab {w} reaches final atlas',q.evaluate('''()=>{let m=document.querySelector('#menu'),r=document.querySelector('#precinct17').getBoundingClientRect();return Math.abs(m.scrollHeight-m.scrollTop-m.clientHeight)<=2&&r.bottom<=m.getBoundingClientRect().bottom+1}'''));q.screenshot(path=str(out/f'lab_{w}_bottom.png'));q.close()
 b.close()
check('no JS page errors',not errors)
report={'baseline_blob':subprocess.check_output(['git','hash-object',str(p/'base17.html')],text=True).strip(),'candidate_blob':subprocess.check_output(['git','hash-object',str(p/'index.html')],text=True).strip(),'browser':browser,'checks':checks,'pairs':pairs,'atlas_bounds':bounds,'errors':errors,'limitations':['fixed camera and actors, mocked storage','one precinct only; whole-city art not approved','real device/audio not tested']};(out/'review17.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
