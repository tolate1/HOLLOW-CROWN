from pathlib import Path
from playwright.sync_api import sync_playwright
import json,wave,struct
p=Path(__file__).parent;out=p/'review53';out.mkdir(exist_ok=True)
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
let s=weather53();check('initial clear weather valid',s.kind==='clear'&&validWeather53(s));
const a=structuredClone(s),b=structuredClone(s);
a.elapsed=a.duration-.02;b.elapsed=b.duration-.02;advanceWeather53(a,.05);advanceWeather53(b,.05);
check('deterministic first front',a.kind!=='clear'&&JSON.stringify(a)===JSON.stringify(b));
check('smooth transition starts near zero',weatherMix53(a).rain+weatherMix53(a).fog<.001);
a.elapsed=2.5;check('transition midpoint',Math.abs(weatherMix53(a).rain+weatherMix53(a).fog-.5)<.001);
a.elapsed=5;check('fully developed weather',weatherMix53(a).rain+weatherMix53(a).fog===1);
a.elapsed=a.duration-.01;advanceWeather53(a,.05);check('weather clears gradually',a.kind==='clear'&&weatherMix53(a).rain+weatherMix53(a).fog>.99);
const old=a.age;advanceWeather53(a,-1);advanceWeather53(a,NaN);check('invalid tick ignored',a.age===old);
Object.assign(s,{kind:'rain',previous:'clear',elapsed:10,age:40});
check('rain outdoors',outdoorMix53().rain===1);
const time=world35().life42.minute,d=atmosphere52();check('rain modifies lighting within bound',d.dark>daylight52(time).dark&&d.dark<=.52);
const strokes=rainStrokes53(hero,640,400,s,1,true);check('bounded deterministic rain',strokes.length>0&&strokes.length<=144&&JSON.stringify(strokes)===JSON.stringify(rainStrokes53(hero,640,400,s,1,true)));
const frozen=JSON.stringify(rainStrokes53(hero,640,400,s,1,false));s.age+=1;check('reduced motion rain static',frozen===JSON.stringify(rainStrokes53(hero,640,400,s,1,false)));
check('rain moves with age',JSON.stringify(strokes)!==JSON.stringify(rainStrokes53(hero,640,400,s,1,true)));
const outdoors=ambientMix53(hero,100);check('quiet ambient mix',outdoors.rain===.052&&outdoors.wind===.026);
check('mute mix zero',ambientMix53(hero,0).rain===0&&ambientMix53(hero,0).wind===0);
const r=houses41()[0];hero.x=r.door.x;hero.y=r.door.y;check('enter house',interact35()&&!!room41());
check('no indoor rain particles',outdoorMix53().rain===0&&atmosphere52().dark===daylight52(time).dark);
check('rain muffled indoors',ambientMix53(hero,100).rain<outdoors.rain&&ambientMix53(hero,100).rain>0);
save();start(0);s=weather53();check('weather persists in shelter',s.kind==='rain'&&s.age===41&&outdoorMix53().rain===0);
hero.x=78;hero.y=116;interact35();check('exit restores same rain',outdoorMix53().rain===1);
const malformed=structuredClone(saves[0]);malformed.world35.weather53.kind='invalid';check('save rejects invalid weather',!validSlot45(malformed));
for(const kind of ['wind','rain']){const v=ambienceSample53(kind,24000);let peak=0;for(const x of v){if(!Number.isFinite(x))throw Error('sample');peak=Math.max(peak,Math.abs(x))}check(kind+' sample bounded',v.length===72000&&peak>0&&peak<.5&&Math.abs(v[0]-v.at(-1))<.35)}
check('distinct ambient sample hashes',hash45(Array.from(ambienceSample53('wind',8000)).join(','))!==hash45(Array.from(ambienceSample53('rain',8000)).join(',')));
paintWeather53(g,hero,320,422);s.kind='fog';s.previous='rain';s.elapsed=5;paintWeather53(g,hero,320,422);check('weather paint paths execute',true);
playing=false;const age=s.age;battleTick(.05);check('weather clock paused',s.age===age);
saves[1]=null;start(1);check('legacy unchanged',!weather53()&&ambientMix53(hero,100).wind===0);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=214;hero.y=145;world35().life42.minute=1080')
  hashes=[]
  for kind in ['clear','rain','fog']:
   hashes.append(q.evaluate('kind=>{Object.assign(weather53(),{kind,previous:kind,elapsed:6,age:80});scene();combatArt();updateHUD();return hash45(Array.from(g.getImageData(0,0,W,H).data).join(","))}',kind))
   q.screenshot(path=str(out/f'{kind}_{w}x{h}.png'))
  check('three distinct actual frames',len(set(hashes))==3)
  q.evaluate('Object.assign(weather53(),{kind:"rain",previous:"rain",elapsed:6});hero.x=houses41()[0].door.x;hero.y=houses41()[0].door.y;interact35();scene();combatArt();updateHUD()')
  check('shelter suppresses weather',q.evaluate('outdoorMix53().rain===0'))
  q.screenshot(path=str(out/f'shelter_{w}x{h}.png'))
  if w==1280:
   for name,samples in q.evaluate('["wind","rain"].map(k=>[k,Array.from(ambienceSample53(k,24000))])'):
    with wave.open(str(out/f'{name}.wav'),'wb') as f:
     f.setnchannels(1);f.setsampwidth(2);f.setframerate(24000);f.writeframes(struct.pack('<'+'h'*len(samples),*[round(x*32767) for x in samples]))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review53',len(checks),'passed')
