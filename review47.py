from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent;out=p/'review47';out.mkdir(exist_ok=True)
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
check('four directions',dir47(0)==='east'&&dir47(Math.PI)==='west'&&dir47(Math.PI/2)==='south'&&dir47(-Math.PI/2)==='north');
const p=place37();hero.x=35;hero.y=145;gait47.place=p;stepGait47(35,145,p);check('stationary no gait',!gait47.moving&&gait47.distance===0);
hero.x+=3;stepGait47(35,145,p);check('actual displacement drives gait',gait47.moving&&gait47.distance===3&&gait47.angle===0);
const d=gait47.distance;stepGait47(hero.x,hero.y,p);check('blocked movement freezes gait',!gait47.moving&&gait47.distance===d);
hero.x+=100;stepGait47(hero.x-100,hero.y,p);check('teleport not a step',!gait47.moving&&gait47.distance===d);
dodgeTime=.2;hero.x+=5;stepGait47(hero.x-5,hero.y,p);check('dodge not a walking step',!gait47.moving&&gait47.distance===d);dodgeTime=0;
stepGait47(hero.x-3,hero.y,'different');check('region change not gait',!gait47.moving);
const motion=settings.motion;settings.motion=true;
check('antiphase gait',stride47(6,true,'east').k===3&&stride47(18,true,'east').k===-3);
settings.motion=false;check('reduced motion stable',stride47(6,true,'east').k===0&&stride47(6,true,'east').lift===0);settings.motion=motion;
check('material palette distinction',palette47('wanderer','mail').mid!==palette47('wanderer','leather').mid&&palette47('farmer',null).mid!==palette47('keeper',null).mid);
for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const body of [null,'leather','mail'])for(const phase of ['idle','wind','swing','dodge','hurt'])drawPerson47(40,60,{angle,body,head:body?'helmet':null,charm:'amulet',weapon:body?0:-1,phase,progress:.5,moving:true,distance:6});
check('60 sprite draw paths execute',true);
for(const a of visibleResidents42())drawResident47(a.p,a.v);
check('resident draw paths execute',true);
save();start(0);check('gait transient on load',gait47.distance===0&&!gait47.moving&&gait47.place===place37());
check('gameplay defense untouched',defense46()===0&&hurtAmount46(9)===9);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=35;hero.y=145;last=1000;keys={ArrowRight:true};frame(1050);keys={}')
  check('real frame gait advances',q.evaluate('gait47.moving&&gait47.distance>0'))
  q.evaluate('frame(1100)');check('real stationary frame stops',q.evaluate('!gait47.moving'))
  q.evaluate('scene();combatArt();updateHUD()');q.screenshot(path=str(out/f'world_{w}x{h}.png'))
  # Same-resolution canvas pixel comparison, not screenshots of schematic substitutes.
  data=q.evaluate("""()=>{let rows=[];let canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const old=g;g=canvas.getContext('2d');try{
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){let body=[null,'leather','mail'][i],angle=[0,Math.PI/2,Math.PI,-Math.PI/2][j];drawPerson47(40+j*80,65+i*80,{body,angle,head:body?'helmet':null,weapon:body?0:-1,phase:'idle'});let d=g.getImageData(j*80,i*80,80,80).data;rows.push(hash45(Array.from(d).join(',')))}
   }finally{g=old}return {hashes:rows,png:canvas.toDataURL('image/png')}}""")
  check('direction and armor raster variants',len(set(data['hashes']))==12)
  import base64
  (out/f'atlas_{w}x{h}.png').write_bytes(base64.b64decode(data['png'].split(',')[1]))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review47',len(checks),'passed')
