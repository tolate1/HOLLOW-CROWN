from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat
import json,base64,io
p=Path(__file__).parent;out=p/'review30';out.mkdir(exist_ok=True);checks=[];errors=[];pairs=[];perf=[]
def check(n,r):
 checks.append({'name':n,'pass':bool(r)});assert r,n
def make(b,path,w,h):
 q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<script>window.requestAnimationFrame=()=>0;const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}})</script>'+path.read_text());return q
def img(q):return Image.open(io.BytesIO(base64.b64decode(q.evaluate('c.toDataURL()').split(',')[1]))).convert('RGB')
def state(q):return q.evaluate('JSON.stringify({hero,foes,drops,fx,layout:layout(hero.stage),nav:Array.from(navGrid(hero.stage).solid),route:roadPlan25(hero.stage)})')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  a=make(b,p/'base30.html',w,h);q=make(b,p/'base31.html',w,h)
  for t in [1,2,3,4]:
   for page in [a,q]:page.evaluate(f'start(0);hero.stage={t};hero.x=214;hero.y=145;hero.hp=100;foes=[];drops=[];fx=[];clock=500;scene();combatArt();updateHUD()')
   check(f'{w} tier {t} state identity',state(a)==state(q));before,after=img(a),img(q)
   diff=ImageChops.difference(before,after);n=sum(v!=(0,0,0) for v in diff.getdata());check(f'{w} tier {t} scope',n==0 if t==1 else n>100)
   for name,page in [('before',a),('after',q)]:page.bring_to_front();page.screenshot(path=str(out/f'{name}_{t}_{w}.png'))
   q.evaluate('useBuildingCache29=false;scene();combatArt()');direct=img(q);q.evaluate('useBuildingCache29=true;scene();combatArt()');cached=img(q)
   diff=ImageChops.difference(direct,cached);mean=sum(ImageStat.Stat(diff).mean)/3;changed=sum(v!=(0,0,0) for v in diff.getdata());pairs.append({'tier':t,'viewport':w,'art_changed':n,'cache_changed':changed,'cache_mean_abs':mean});check(f'{w} {t} cached raster tolerance',mean<.6)
   if t>=2:
    check('alpha restored',q.evaluate('g.globalAlpha===1&&roofScope29===0'))
  for t in [2,3,4]:
   q.evaluate(f'hero.stage={t};hero.x=214;hero.y=145;scene()')
   check(f'{t} sprite margins',q.evaluate('''()=>layout(hero.stage).every(h=>{let a=sprite29(h,hero.stage),d=a.canvas.getContext('2d').getImageData(0,0,a.w,a.h).data;for(let x=0;x<a.w;x++)if(d[x*4+3]||d[((a.h-1)*a.w+x)*4+3])return false;for(let y=0;y<a.h;y++)if(d[y*a.w*4+3]||d[(y*a.w+a.w-1)*4+3])return false;return true})'''))
   check(f'{t} occlusion bypass',q.evaluate('''()=>{let h=layout(hero.stage)[0];hero.x=h.x+5;hero.y=h.y-5;let n=cacheStats29.bypass;scene();return cacheStats29.bypass>n&&g.globalAlpha===1}'''))
  for page in [a,q]:page.evaluate('hero.stage=4;hero.x=214;hero.y=145;foes=[];drops=[];fx=[];clock=500;scene()')
  bench='''()=>{let a=[];for(let i=0;i<24;i++){let t=performance.now();scene();g.getImageData(0,0,1,1);a.push(performance.now()-t)}return a}'''
  for round in range(3):
   row={'viewport':w,'round':round}
   for name,page in ([('before',a),('after',q)] if round%2==0 else [('after',q),('before',a)]):page.bring_to_front();row[name]=page.evaluate(bench)
   perf.append(row)
  a.close();q.close()
 # Actual outer dispatcher, controlled footprint: verify distinct alpha silhouettes, not only color.
 q=make(b,p/'base31.html',1280,800);q.evaluate('start(0);hero.stage=4;hero.x=214;hero.y=145')
 roles=['inn','cottage','townhouse','guild','granary','hall','market']; silhouettes=[]
 for v in roles:
  expr="""(v)=>{c.width=160;c.height=160;g.imageSmoothingEnabled=false;let h={x:48,y:80,w:48,h:36,kind:1,variant:v,facade18:v==='inn'?'timber':v==='townhouse'?'cottage':v,orientation18:'front'};building(h);return c.toDataURL()}"""
  data=q.evaluate(expr,v);im=Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA');im.save(out/f'role_{v}.png');alpha=im.getchannel('A');bb=alpha.getbbox();check(f'{v}: asset valid margins',bb is not None and bb[0]>4 and bb[1]>4 and bb[2]<156 and bb[3]<156);silhouettes.append(alpha.point(lambda x:255 if x>128 else 0).tobytes())
 check('seven distinct native alpha silhouettes',len(set(silhouettes))==7)
 check('role scope restored',q.evaluate('role30===null&&roofScope29===0&&g.globalAlpha===1'));q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'pairs':pairs,'performance':perf,'errors':errors},indent=2));print('review30',len(checks),'passed',pairs)
