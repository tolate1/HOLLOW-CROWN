"""0.18 paired city regression: localized change masks, layout/navigation, actual lab bounds."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageDraw
import base64,io,json,subprocess,platform
p=Path(__file__).parent;out=p/'review18';out.mkdir(exist_ok=True)
checks=[];errors=[];pairs=[];labs=[]
def check(name,result):
 assert result,name
 checks.append(name)
def raw(q):return base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1])
def fixture(q,t):
 q.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;hero.gold=0;foes=[{{x:214,y:120,hp:3,max:3,cd:9,type:"guard"}},{{x:214,y:170,hp:3,max:3,cd:9,type:"knight"}}];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
def make(b,file,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}})</script>'+file.read_text())
 return q
def world_rect(draw,box,ox,oy):
 x1,y1,x2,y2=box;draw.rectangle((round(x1+ox),round(y1+oy),round(x2+ox),round(y2+oy)),fill=255)
def add_poly(draw,pts,ox,oy):
 draw.polygon([(round(x+ox),round(y+oy)) for x,y in pts],fill=255)
def add_line(draw,points,width,ox,oy):
 draw.line([(round(x+ox),round(y+oy)) for x,y in points],fill=255,width=width,joint='curve')
def allowed_mask(old,new,t,size):
 mask=Image.new('L',size);draw=ImageDraw.Draw(mask)
 ox=round(size[0]/2-214);oy=round(size[1]/2-145)
 for page in [old,new]:
  houses=page.evaluate(f'cityPlan({t}).houses')
  for h in houses:
   world_rect(draw,[h['x']-32,h['y']-50,h['x']+h['w']+40,h['y']+h['h']+36],ox,oy)
 if t>1:
  cfg=new.evaluate(f'window.district18AllowedRegions({t})')
  for box in cfg['connectors']:world_rect(draw,box,ox,oy)
  for route in cfg['routes']:
   pts=route['points'];width=max(3,round(route['width']*2+22))
   add_line(draw,pts,width,ox,oy)
  world_rect(draw,cfg['plaza'],ox,oy)
  for pts in cfg['gardens']:add_poly(draw,pts,ox,oy)
  for box in [[42,88,76,128],[87,98,144,128],[275,90,324,132],[337,96,382,137],[42,290,82,332],[176,280,216,332],[238,285,278,332],[43,100,75,129],[291,90,330,130],[348,90,388,134],[43,100,72,129],[145,90,180,123],[225,98,260,129],[170,198,205,232],[225,266,262,300],[402,100,438,133],[142,82,180,137],[226,98,268,145],[166,190,210,239],[224,264,268,314],[180,110,248,172],[266,117,277,125]]:world_rect(draw,box,ox,oy)
  for box in cfg['gates']:world_rect(draw,[box[0]-3,box[1]-12,box[0]+box[2]+8,box[1]+box[3]+8],ox,oy)
  # Previous arterial and lane footprints are protected only where the old renderer actually painted.
  for pts,width in [([[40,140],[440,140]],36),([[214,12],[214,320]],36),([[45,88],[430,88]],34),([[45,240],[430,240]],34),([[177,12],[177,320]],34),([[246,12],[246,320]],34)]:
   add_line(draw,pts,width,ox,oy)
  world_rect(draw,[166,110,263,170],ox,oy)
  world_rect(draw,[198,112,232,178],ox,oy) # fixed combat actors/effects
 return mask
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 browser=b.version
 for w,h in [(1280,800),(390,844)]:
  old=make(b,p/'base18.html',w,h);new=make(b,p/'base20.html',w,h)
  for t in [1,2,3,4]:
   frames=[];stats=[]
   for name,page in [('017',old),('018',new)]:
    fixture(page,t);page.bring_to_front();page.wait_for_timeout(40);page.evaluate('scene();combatArt();updateHUD()')
    data=raw(page);frames.append(Image.open(io.BytesIO(data)).convert('RGB'))
    page.screenshot(path=str(out/f'{name}_tier{t}_{w}.png'))
    page.evaluate('c.style.visibility="hidden"')
    stats.append(Image.open(io.BytesIO(page.locator('#stats').screenshot())).convert('RGB'))
    page.evaluate('c.style.visibility="visible"')
   diff=ImageChops.difference(*frames);changed=sum(v!=(0,0,0) for v in diff.getdata())
   mask=allowed_mask(old,new,t,diff.size)
   outside=Image.composite(Image.new('RGB',diff.size),diff,mask)
   outside_count=sum(v!=(0,0,0) for v in outside.getdata())
   frames[0].save(out/f'017_canvas_tier{t}_{w}.png');frames[1].save(out/f'018_canvas_tier{t}_{w}.png')
   diff.save(out/f'diff_tier{t}_{w}.png');mask.save(out/f'mask_tier{t}_{w}.png');outside.save(out/f'outside_tier{t}_{w}.png')
   print(f'VISUAL_SCOPE tier={t} viewport={w} changed={changed} outside={outside_count} mask={sum(v>0 for v in mask.getdata())}')
   check(f'tier {t} {w}: unchanged HUD stats pixels',ImageChops.difference(*stats).getbbox() is None)
   check(f'tier {t} {w}: localized visual scope',outside_count==0 and (changed==0 if t==1 else changed>0))
   pairs.append({'tier':t,'viewport':[w,h],'changed_pixels':changed,'outside_mask_pixels':outside_count,'canvas_size':list(diff.size)})
  old.close();new.close()
 q=make(b,p/'index.html',1280,800);fixture(q,4)
 check('three distinct authored geometry plans',q.evaluate('new Set([2,3,4].map(t=>JSON.stringify(cityPlan(t).houses.slice(0,15).map(h=>[h.x,h.y,h.w,h.h])))).size===3'))
 for t,count in [(2,19),(3,29),(4,37)]:
  q.evaluate(f'hero.stage={t};hero.x=214;hero.y=145;foes=spawnStage({t});foes.forEach(safeSpawn);drops=[];scene();combatArt();updateHUD()')
  check(f'tier {t}: expected physical building count',q.evaluate(f'cityPlan({t}).houses.length==={count}'))
  check(f'tier {t}: no overlapping building footprints',q.evaluate('cityPlan(hero.stage).houses.every((a,i,arr)=>arr.slice(i+1).every(b=>a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y))'))
  check(f'tier {t}: six connected physical blocks',q.evaluate('''()=>{let p=cityPlan(hero.stage),groups=new Map();for(let h of p.houses.filter(h=>h.block16&&!h.outer74)){if(!groups.has(h.block16))groups.set(h.block16,[]);groups.get(h.block16).push(h)}const touch=(a,b)=>((a.x+a.w===b.x||b.x+b.w===a.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y))||((a.y+a.h===b.y||b.y+b.h===a.y)&&Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x));return groups.size===6&&[...groups.values()].every(h=>{let seen=new Set([h[0]]);for(let a of seen)for(let b of h)if(touch(a,b))seen.add(b);return seen.size===h.length})}'''))
  check(f'tier {t}: six visible connector arches share block groups',q.evaluate('''()=>{let p=cityPlan(hero.stage);return p.connectors18.length===6&&p.connectors18.every((c,i)=>c.block18===p.blocks18[i].id&&c.variant==='cottage'&&solidAt(c.x+c.w/2,c.y+c.h/2,hero.stage))}'''))
  check(f'tier {t}: all four gates reach civic plaza',q.evaluate('''()=>[[15,145],[214,-20],[470,145],[214,350]].every(([x,y])=>{let r=pathTo(x,y,214,145,hero.stage);return r.length>0&&r.every(p=>!blocked(p.x,p.y))&&Math.hypot(r.at(-1).x-214,r.at(-1).y-145)<8})'''))
  check(f'tier {t}: navigation grid connected',q.evaluate('''()=>{let {w,h,solid}=navGrid(hero.stage),i=Math.round((145-BOUNDS.y0)/CELL)*w+Math.round((214-BOUNDS.x0)/CELL),todo=[i],seen=new Set(todo);for(let j=0;j<todo.length;j++){let z=todo[j],x=z%w,y=Math.floor(z/w);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,c=y+dy,k=c*w+a;if(a>=0&&a<w&&c>=0&&c<h&&!solid[k]&&!seen.has(k)){seen.add(k);todo.push(k)}}}return solid.every((v,k)=>v||seen.has(k))}'''))
  diag=q.evaluate('''()=>{let f=spawnStage(hero.stage);f.forEach(safeSpawn);let p=cityPlan(hero.stage),{w,h,solid}=navGrid(hero.stage),start=Math.round((145-BOUNDS.y0)/CELL)*w+Math.round((214-BOUNDS.x0)/CELL),todo=[start],seen=new Uint8Array(solid.length);seen[start]=1;for(let j=0;j<todo.length;j++){let z=todo[j],x=z%w,y=Math.floor(z/w);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=b*w+a;if(a>=0&&a<w&&b>=0&&b<h&&!solid[k]&&!seen[k]){seen[k]=1;todo.push(k)}}}let reachable=(x,y)=>{let a=Math.max(0,Math.min(w-1,Math.round((x-BOUNDS.x0)/CELL))),b=Math.max(0,Math.min(h-1,Math.round((y-BOUNDS.y0)/CELL))),k=b*w+a;return !solid[k]&&!!seen[k]};return {spawns:f.map(u=>({x:u.x,y:u.y,blocked:blocked(u.x,u.y),reachable:reachable(u.x,u.y)})),suburbs:p.houses.filter(h=>h.suburb12).map(h=>{let x=h.x+h.w/2,y=h.y+h.h+16,probes=[5,8,10,12,16].map(o=>{let py=h.y+h.h+o;return {offset:o,blocked:blocked(x,py),road:roadDistance10(x,py,hero.stage),reachable:reachable(x,py)}});return {id:h.id||h.kind||h.type,house:{x:h.x,y:h.y,w:h.w,h:h.h},x,y,blocked:blocked(x,y),road:roadDistance10(x,y,hero.stage),reachable:reachable(x,y),probes}})}}''')
  print('TRAVERSABILITY_DIAG',t,json.dumps(diag))
  check(f'tier {t}: normal spawns and loot remain traversable',all(not u['blocked'] and u['reachable'] for u in diag['spawns']) and all(not h['blocked'] and h['road']<=0 and h['reachable'] for h in diag['suburbs']))
  check(f'tier {t}: actual plaza reachable via game pathfinder',q.evaluate('''()=>{let p=cityPlan(hero.stage).plaza18;return !blocked(p.x,p.y)&&[[15,145],[214,-20],[470,145],[214,350]].every(([x,y])=>{let route=pathTo(x,y,p.x,p.y,hero.stage);return route.length>0&&route.every(a=>!blocked(a.x,a.y))&&Math.hypot(route.at(-1).x-p.x,route.at(-1).y-p.y)<=8})}'''))
  check(f'tier {t}: renderer is deterministic and state-pure',q.evaluate('''()=>{let a=JSON.stringify({hero,foes,drops,fx});scene();let first=c.toDataURL();scene();return first===c.toDataURL()&&a===JSON.stringify({hero,foes,drops,fx})&&g.globalAlpha===1}'''))
  if t==4:
   check('cathedral precinct still has exact shared-wall geometry',q.evaluate("cityPlan(4).houses[2].precinct17==='nave'&&cityPlan(4).houses[3].precinct17==='chapter'&&cityPlan(4).houses[4].precinct17==='cloister'&&cityPlan(4).houses[2].x+cityPlan(4).houses[2].w===cityPlan(4).houses[3].x&&cityPlan(4).houses[3].y+cityPlan(4).houses[3].h===cityPlan(4).houses[4].y"))
  q.screenshot(path=str(out/f'city_{t}_desktop.png'))
  q.set_viewport_size({'width':390,'height':844});q.evaluate('resize();scene();combatArt();updateHUD()');q.bring_to_front();q.wait_for_timeout(100);q.evaluate('scene();combatArt()')
  check(f'tier {t}: mobile controls remain in viewport',q.evaluate('[...document.querySelectorAll("#controls button")].every(b=>{let r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})'))
  q.screenshot(path=str(out/f'city_{t}_mobile.png'));q.set_viewport_size({'width':1280,'height':800});q.evaluate('resize()')
 q.close()
 for w,h in [(1280,800),(390,844)]:
  q=make(b,p/'index.html',w,h);q.get_by_role('button',name='Атлас мира').click();q.bring_to_front();q.wait_for_timeout(100)
  check(f'lab {w}: all three district renders fit the DOM',q.evaluate('''()=>[2,3,4].every(t=>{let a=document.querySelector('#district18_t'+t);return a&&a.width===district18PreviewBounds(t).w&&a.height===district18PreviewBounds(t).h&&a.getBoundingClientRect().width>0})'''))
  for t in [2,3,4]:
   info=q.evaluate(f'''()=>{{let a=renderDistrict18({t},true),b=district18PreviewBounds({t});return {{png:a.toDataURL(),bounds:b,allHouses:cityPlan({t}).houses.every(h=>h.x>=b.x0+20&&h.y>=b.y0+20&&h.x+h.w<=b.x1-20&&h.y+h.h<=b.y1-20)}}}}''')
   im=Image.open(io.BytesIO(base64.b64decode(info['png'].split(',')[1]))).convert('RGBA')
   box=im.getchannel('A').getbbox()
   check(f'lab {w} tier {t}: geometry and suburb footprints fit padded backing',info['allHouses'] and box is not None and box[0]>=4 and box[1]>=4 and box[2]<=im.width-4 and box[3]<=im.height-4)
   im.save(out/f'lab_geometry_tier{t}_{w}.png')
   q.locator(f'#district18_t{t}').scroll_into_view_if_needed()
   q.locator(f'#district18_t{t}').screenshot(path=str(out/f'lab_district_tier{t}_{w}.png'))
  q.locator('#menu').evaluate('(m)=>m.scrollTop=m.scrollHeight');q.wait_for_timeout(100)
  check(f'lab {w}: last district atlas fully visible after scroll',q.evaluate('''()=>{let m=document.querySelector('#menu'),a=document.querySelector('#district18_t4').getBoundingClientRect();return Math.abs(m.scrollHeight-m.scrollTop-m.clientHeight)<=2&&a.bottom<=m.getBoundingClientRect().bottom+1}'''))
  q.screenshot(path=str(out/f'lab_{w}_bottom.png'));labs.append({'viewport':[w,h],'scroll_height':q.locator('#menu').evaluate('(m)=>m.scrollHeight')});q.close()
 b.close()
check('no JavaScript page errors',not errors)
report={'baseline_blob':subprocess.check_output(['git','hash-object',str(p/'base18.html')],text=True).strip(),'candidate_blob':subprocess.check_output(['git','hash-object',str(p/'base20.html')],text=True).strip(),'live_candidate_blob':subprocess.check_output(['git','hash-object',str(p/'index.html')],text=True).strip(),'browser':browser,'platform':platform.platform(),'checks':checks,'pairs':pairs,'labs':labs,'errors':errors,'limitations':['Desktop Chromium with mocked storage for paired fixtures; real reload is tested separately by runtime16.py.','Touch is Chromium emulation, not a physical phone.','Localized masks are geometry/path-derived regions, not per-pixel art approval.','No independent visual score or AAA approval is claimed.']}
(out/'review18.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
