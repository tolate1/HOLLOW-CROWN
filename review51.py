from pathlib import Path
from playwright.sync_api import sync_playwright
import json,wave,struct
p=Path(__file__).parent;out=p/'review51';out.mkdir(exist_ok=True)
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
const metrics=Object.values(cue51).map(c=>{const a=sample09(c,24000);let peak=0,sum=0;for(const x of a){peak=Math.max(peak,Math.abs(x));sum+=x*x}return {c,n:a.length,peak,rms:Math.sqrt(sum/a.length),end:Math.abs(a[a.length-1]),hash:hash45(Array.from(a).join(','))}});
check('seven distinct waveforms',new Set(metrics.map(m=>m.hash)).size===7);
check('finite non-clipping samples',metrics.every(m=>m.peak>0&&m.peak<=.8&&m.rms>0&&m.end<.01));
check('deterministic synthesis',hash45(Array.from(sample09(803,24000)).join(','))===metrics[2].hash);
check('sample rate scaling',sample09(803,48000).length===2*sample09(803,24000).length);
check('material classes',impactMaterial51({type:'knight'})==='metal'&&impactMaterial51({type:'guard'})==='leather'&&impactMaterial51({type:'scout'})==='cloth');
hero.x=35;hero.y=145;check('village dirt',surface51()==='dirt');hero.y=180;check('village grass',surface51()==='grass');
const p=place37();resetFoot51();foot51.place=p;fx=[];settings.motion=true;
for(let i=0;i<5;i++)stepSound51(2,p);check('no premature footstep',fx.length===0);
stepSound51(2,p);check('distance triggers one footstep',fx.length===1&&fx[0].kind==='step51'&&fx[0].material51==='grass');
for(let i=0;i<20;i++)stepSound51(0,p);check('stationary no steps',fx.length===1);
dodgeTime=.2;stepSound51(10,p);dodgeTime=0;check('dodge no steps',foot51.distance===0);
stepSound51(100,p);check('teleport excluded',foot51.distance===0);
stepSound51(6,p);stepSound51(6,'other');check('travel resets foot distance',foot51.distance===0);
let f={x:hero.x+10,y:hero.y,type:'knight',hp:20,max:20};damageFoe(f,2);check('actual hit tags metal',f.hp===18&&fx.some(e=>e.kind==='hit'&&e.material51==='metal'));
let l=law43();const hp=l.guard.hp;hitLocal44({kind:'guard',v:l.guard},1);check('guard impact uses metal',l.guard.hp===hp-1&&fx.at(-1).material51==='metal');
hero.gear46.owned=['mail'];hero.gear46.body='mail';check('equipped armor impact type',heroMaterial51()==='metal');
for(const mat of Object.keys(colors51))impact09(g,{x:40,y:40,t:.12,kind:mat==='metal'?'hit':'step51',material51:mat});check('material drawing paths execute',true);
foes=[];const room=houses41()[0];hero.x=room.door.x;hero.y=room.door.y;check('wood interior surface',interact35()&&surface51()==='wood');
saves[1]=null;start(1);check('legacy event unmodified',!materialEvent51({kind:'hit'},'metal').material51);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('saves[0]=null;startWorld35(0);foes=[];hero.x=214;hero.y=145;fx=[{x:205,y:145,t:.26,kind:"hit",material51:"metal",angle:0},{x:240,y:145,t:.26,kind:"hit",material51:"cloth",angle:0}];scene();combatArt();updateHUD()')
  q.screenshot(path=str(out/f'impacts_{w}x{h}.png'))
  if w==1280:
   for name,samples in q.evaluate('Object.entries(cue51).map(([k,v])=>[k,Array.from(sample09(v,24000))])'):
    with wave.open(str(out/f'{name}.wav'),'wb') as f:
     f.setnchannels(1);f.setsampwidth(2);f.setframerate(24000);f.writeframes(struct.pack('<'+'h'*len(samples),*[round(x*32767) for x in samples]))
  q.close()
 b.close()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review51',len(checks),'passed')
