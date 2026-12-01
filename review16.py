"""Deterministic comparisons, geometry and renderer mutation tests. Not live runtime evidence."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageDraw
import base64, json, hashlib, subprocess, io, platform
p=Path(__file__).parent; out=p/'review16';out.mkdir(exist_ok=True)
errors=[];checks=[];pairs=[];assets=[];dispatch={};labs=[]
def check(name,result):
 assert result,name
 checks.append(name)
def blob(f):return subprocess.check_output(['git','hash-object',str(f)],text=True).strip()
def canvas(q):return base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1])
def fixture(q,t):
 # Equal controlled actors and camera (not ordinary spawn positions; tested separately).
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.gold=0;foes=[{{x:214,y:120,hp:3,max:3,cd:9,type:"guard"}},{{x:214,y:160,hp:3,max:3,cd:9,type:"knight"}}];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
def make(b,file,w,h,freeze=True):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)));q.set_content('<script>'+('window.requestAnimationFrame=()=>0;' if freeze else '')+'const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+file.read_text());return q
expected={2:['chapel','cottage','granary','guild','hall','inn','market','smith','townhouse'],3:['chapel','cottage','granary','guild','hall','inn','keep','market','smith','townhouse'],4:['cathedral','cottage','granary','guild','hall','inn','keep','market','smith','townhouse']}
variants=sorted(set(sum(expected.values(),[])))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);browser=b.version
 # Reproduce original DOM destruction. This negative control fails if the old bug isn't present.
 a=make(b,p/'base16.html',390,844);a.get_by_role('button',name='Настройки',exact=True).click();a.locator('input[aria-label="Громкость"]').fill('37');check('0.15 negative control: settings destroys menu DOM',a.evaluate('!document.getElementById("menu")&&document.body.textContent.includes("hc.settings")'));a.close()
 q=make(b,p/'index.html',390,844);q.get_by_role('button',name='Настройки',exact=True).click();q.locator('input[aria-label="Громкость"]').fill('37');q.locator('input[aria-label="Движение фона"]').uncheck();check('0.16 settings controls preserve DOM and save values (mock storage)',q.evaluate('!!document.getElementById("menu")&&read("hc.settings",{}).volume===37&&read("hc.settings",{}).motion===false'));q.get_by_role('button',name='Назад').click();q.get_by_text('Играть',exact=False).first.click();q.get_by_role('button',name='Начать').first.click();check('visible Back → Play → slot works',q.evaluate('playing&&hero.stage===1'));q.get_by_role('button',name='Пауза').click();check('pause visible menu',q.get_by_text('Играть',exact=False).first.is_visible());q.close()
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base16.html',w,h);q=make(b,p/'base20.html',w,h)
  for t in [1,2,3,4]:
   frames=[];stats=[]
   for name,page in [('015',a),('016',q)]:
    fixture(page,t);page.bring_to_front();page.wait_for_timeout(120);page.evaluate('scene();combatArt();updateHUD()');page.wait_for_timeout(80)
    raw=canvas(page);(out/f'{name}_tier{t}_{w}_canvas.png').write_bytes(raw);page.screenshot(path=str(out/f'{name}_tier{t}_{w}.png'));frames.append(Image.open(io.BytesIO(raw)).convert('RGB'))
    # Isolate HUD stats from changing world behind translucent background; same CSS and same values.
    page.evaluate('c.style.visibility="hidden"');stats.append(Image.open(io.BytesIO(page.locator('#stats').screenshot())).convert('RGB'));page.evaluate('c.style.visibility="visible"')
   check(f'tier {t} {w}: unchanged isolated stats pixels',ImageChops.difference(*stats).getbbox() is None)
   diff=ImageChops.difference(*frames);changed=sum(x!=(0,0,0) for x in diff.getdata());mask=Image.new('L',diff.size);draw=ImageDraw.Draw(mask)
   if t>1:
    # Planned change scope: interior/walls and the old/new suburban building art bounds. World outside this mask must match.
    ox,oy=round(diff.width/2-214),round(diff.height/2-145)
    def box(x,y,x2,y2):draw.rectangle((x+ox,y+oy,x2+ox,y2+oy),fill=255)
    box(18,-45,462,352)
    for page in [a,q]:
     for H in page.evaluate(f'cityPlan({t}).houses.filter(h=>h.suburb12)'):
      box(H['x']-18,H['y']-70,H['x']+H['w']+38,H['y']+H['h']+25)
   outside=Image.composite(Image.new('RGB',diff.size),diff,mask);outside_count=sum(x!=(0,0,0) for x in outside.getdata());check(f'tier {t} {w}: allowed world mask',outside_count==0 and (changed==0 if t==1 else changed>0));diff.save(out/f'diff_tier{t}_{w}.png');mask.save(out/f'mask_tier{t}_{w}.png');pairs.append({'tier':t,'viewport':[w,h],'changed_canvas_pixels':changed,'outside_mask_pixels':outside_count,'total_canvas_pixels':diff.width*diff.height})
  a.close();q.close()
 q=make(b,p/'index.html',1280,800)
 for t in [2,3,4]:
  fixture(q,t)
  check(f'tier {t}: physical blocks connected',q.evaluate('''()=>{let p=cityPlan(hero.stage),groups=new Map();for(let h of p.houses.filter(h=>h.block16&&!h.outer74)){if(!groups.has(h.block16))groups.set(h.block16,[]);groups.get(h.block16).push(h)}const touch=(a,b)=>((a.x+a.w===b.x||b.x+b.w===a.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y))||((a.y+a.h===b.y||b.y+b.h===a.y)&&Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x));return groups.size===6&&[...groups.values()].every(h=>{let seen=new Set([h[0]]);for(let a of seen)for(let b of h)if(touch(a,b))seen.add(b);return seen.size===h.length})}'''))
  requested=q.evaluate('''()=>{let f=drawBuilding29,seen=[];drawBuilding29=(h,...args)=>{seen.push(h.variant);return f(h,...args)};try{scene()}finally{drawBuilding29=f}return [...new Set(seen)].sort()}''');check(f'tier {t}: exact expected cached scene dispatch',requested==expected[t])
  dispatch[t]=q.evaluate('''()=>{let f=building,seen=[],cache=useBuildingCache29;useBuildingCache29=false;building=h=>{seen.push(h.variant);f(h)};try{scene()}finally{building=f;useBuildingCache29=cache}return [...new Set(seen)].sort()}''');check(f'tier {t}: exact expected direct scene dispatch',dispatch[t]==expected[t]);check(f'tier {t}: clear authored spawns and routes',q.evaluate('''()=>{let f=spawnStage(hero.stage);f.forEach(safeSpawn);return f.every(u=>!blocked(u.x,u.y)&&pathTo(u.x,u.y,214,145,hero.stage).length>0)}'''))
  check(f'tier {t}: collision stops melee through joined structure',q.evaluate('''()=>{let h=cityPlan(hero.stage).houses[0];return !clearLine(h.x-9,h.y+h.h/2,h.x+h.w+18,h.y+h.h/2)}'''))
 for variant in variants:
  # Render each isolated variant, then deliberately suppress that variant, same probe must reject it.
  raw,empty=q.evaluate('''v=>{const draw=()=>{c.width=128;c.height=128;g.imageSmoothingEnabled=false;building({x:28,y:68,w:43,h:31,variant:v,kind:2});return c.toDataURL()};let actual=draw(),f=building;building=h=>{if(h.variant!==v)f(h)};let missing;try{missing=draw()}finally{building=f;c.width=W;c.height=H;g.imageSmoothingEnabled=false}return [actual,missing]}''',variant)
  def occupancy(raw):
   buf=base64.b64decode(raw.split(',')[1]);im=Image.open(io.BytesIO(buf)).convert('RGBA');return buf,sum(a>0 for *_,a in im.getdata())
  buf,n=occupancy(raw);_,m=occupancy(empty);check(f'{variant}: rendered pixels and removed-variant negative control',n>200 and m==0);(out/f'asset_{variant}.png').write_bytes(buf);assets.append({'variant':variant,'pixels':n,'mutation_pixels':m,'sha256':hashlib.sha256(buf).hexdigest()})
 check('distinct asset hashes',len({x['sha256'] for x in assets})==len(assets));q.close()
 for w,h in [(1280,800),(390,844)]:
  q=make(b,p/'index.html',w,h);q.get_by_role('button',name='Атлас мира').click();q.bring_to_front();q.wait_for_timeout(100)
  check(f'lab {w}: footer hidden, sequential nonoverlapping canvases',q.evaluate('''()=>{let a=[...document.querySelectorAll('#menu canvas')].map(e=>e.getBoundingClientRect());return getComputedStyle(document.querySelector('.foot')).display==='none'&&a.length>=7&&a.every((r,i)=>r.width>0&&r.height>0&&(!i||r.top>=a[i-1].bottom))}'''))
  q.screenshot(path=str(out/f'lab_{w}_top.png'));q.locator('#menu').evaluate('(m)=>m.scrollTop=m.scrollHeight');q.wait_for_timeout(100);check(f'lab {w}: scroll reaches last canvas',q.evaluate('''()=>{let m=document.querySelector('#menu'),r=document.querySelector('#blocksLab16').getBoundingClientRect();return Math.abs(m.scrollHeight-m.scrollTop-m.clientHeight)<=2&&r.bottom<=m.getBoundingClientRect().bottom+1}'''));q.screenshot(path=str(out/f'lab_{w}_bottom.png'))
  # Explicit expanded scroll capture; native viewport top/bottom evidence separately above.
  height=q.locator('#menu').evaluate('(m)=>m.scrollHeight');q.locator('#menu').evaluate('(m,h)=>{m.style.height=h+"px";m.style.overflow="visible";m.scrollTop=0}',height);q.screenshot(path=str(out/f'lab_{w}_complete.png'),full_page=True);labs.append({'viewport':[w,h],'expanded_content_height':height});q.close()
 b.close()
check('no JS page errors',not errors)
report={'baseline_blob':blob(p/'base16.html'),'candidate_blob':blob(p/'base20.html'),'live_candidate_blob':blob(p/'index.html'),'browser':browser,'platform':platform.platform(),'checks':checks,'pairs':pairs,'assets':assets,'dispatch':dispatch,'labs':labs,'errors':errors,'limitations':['Deterministic fixture with mock storage; not a full live session.','Stats tested separately from intentional control styling.','Canvas mask excludes intentionally changed city/interior and suburban assets.','0.15 CI vs local differed by one changed pixel in desktop tiers 3 and 4; counts environment-dependent.']}
(out/'review16.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
