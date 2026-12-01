from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,http.server
p=Path(__file__).parent;out=p/'review45';out.mkdir(exist_ok=True)
checks=[];errors=[]
def check(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
handler=lambda *a,**kw:http.server.SimpleHTTPRequestHandler(*a,directory=str(p),**kw)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1280,800),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:errors.append(str(e)));q.add_init_script('window.requestAnimationFrame=()=>0')
  q.goto(url)
  for row in q.evaluate("""()=>{
const out=[];const check=(name,v)=>out.push({name,pass:!!v});
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const st=()=>({seq:0,locked:false,mode:'ready',message:''});
saves[0]=null;startWorld35(0);save();
const a=JSON.parse(JSON.stringify(saves)),t=mem(),s=st();
check('current snapshot valid',validSlots45(a));
check('initial versioned save',writeChronicles45(a,t,s)&&decode45(t.getItem(keys45.primary)).kind==='valid'&&decode45(t.getItem(keys45.backup)).kind==='valid');
a[0].gold=42;check('second snapshot',writeChronicles45(a,t,s)&&loadChronicles45(t).slots[0].gold===42);
check('backup previous state',decode45(t.getItem(keys45.backup)).slots[0].gold===0);
let e=JSON.parse(t.getItem(keys45.primary));e.payload=e.payload.replace('"gold":42','"gold":99');t.setItem(keys45.primary,JSON.stringify(e));
let restored=loadChronicles45(t);check('checksum corruption detected and recovered',restored.mode==='recovered'&&restored.slots[0].gold===0);
check('recovery can save',writeChronicles45(restored.slots,t,restored)&&decode45(t.getItem(keys45.primary)).kind==='valid');
t.setItem(keys45.primary,'{broken');t.setItem(keys45.backup,'{}');let failed=loadChronicles45(t);
check('double corruption fail closed',failed.locked&&!writeChronicles45(a,t,failed)&&t.getItem(keys45.primary)==='{broken');
let old=mem();old.setItem(keys45.legacy,JSON.stringify(a));let legacy=loadChronicles45(old);
check('legacy migration reads intact',legacy.mode==='legacy'&&legacy.slots[0].gold===42);
check('migration preserves legacy bytes',writeChronicles45(legacy.slots,old,legacy)&&JSON.parse(old.getItem(keys45.legacy))[0].gold===42);
const future=mem();future.setItem(keys45.primary,JSON.stringify({schema:99}));let f=loadChronicles45(future);
check('future version protected',f.locked&&!writeChronicles45(a,future,f)&&JSON.parse(future.getItem(keys45.primary)).schema===99);
const malformed=JSON.parse(JSON.stringify(a));malformed[0].world35.law43.guard.route='invalid';
check('valid checksum cannot bypass structure',decode45(encode45(malformed,1)).kind==='invalid');
const partial=mem(),q=st();writeChronicles45(a,partial,q);
const broken={getItem:partial.getItem,setItem:(k,v)=>{if(k===keys45.primary)throw Error('quota');partial.setItem(k,v)}};
a[0].gold=50;check('quota error surfaced with old snapshot intact',!writeChronicles45(a,broken,q)&&q.mode==='write-error'&&loadChronicles45(partial).slots[0].gold===42);
check('save can retry after quota',writeChronicles45(a,partial,q)&&loadChronicles45(partial).slots[0].gold===50);
const del=[null,null,null];check('delete mirrored',writeChronicles45(del,partial,q,true));partial.setItem(keys45.primary,'broken');check('backup does not resurrect deletion',loadChronicles45(partial).slots.every(x=>x===null));
const r=houses41()[0];foes=[];hero.x=r.door.x;hero.y=r.door.y;interact35();save();
check('full indoor snapshot valid',validSlots45(saves)&&decode45(encode45(saves,9)).kind==='valid');
check('boot uses primary state',loadChronicles45().slots[0]?.world35?.inside41?.id===r.id);
return out;}"""):check(str(w)+' '+row['name'],row['pass'])
  q.evaluate('hero.gold=88;save();hero.gold=99;save()')
  q.reload();check('actual origin reload',q.evaluate('saves[0].gold===99'))
  q.evaluate('localStorage.setItem(keys45.primary,"broken")');q.reload()
  check('actual origin recovery',q.evaluate('saves[0].gold===88&&saveStatus45.mode==="recovered"'))
  q.evaluate('slots()');q.screenshot(path=str(out/f'recovery_{w}x{h}.png'))
  q.evaluate('localStorage.setItem(keys45.backup,"broken")');q.reload();q.evaluate('slots()')
  check('actual origin fail closed',q.evaluate('saveStatus45.locked&&!startWorld35(0)&&localStorage.getItem(keys45.primary)==="broken"'))
  q.screenshot(path=str(out/f'locked_{w}x{h}.png'));q.close()
 b.close()
srv.shutdown()
check('no JS errors',not errors)
(out/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
print('review45',len(checks),'passed')
