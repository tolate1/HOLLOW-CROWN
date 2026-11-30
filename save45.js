/* 0.45 — Chronicle integrity: versioned snapshots, verified backup and fail-closed recovery. */
const keys45={primary:'hc.saves.v2',backup:'hc.saves.v2.backup',legacy:'hc.saves'};
const saveStatus45={mode:'ready',message:'',seq:0,locked:false};
const record45=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const finite45=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
function hash45(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0')}
function validFoes45(a){return Array.isArray(a)&&a.length<=1000&&a.every(f=>record45(f)&&finite45(f.x,-10000,10000)&&finite45(f.y,-10000,10000)&&finite45(f.hp,0,1e8)&&finite45(f.max,1,1e8))}
function validDrops45(a){return Array.isArray(a)&&a.length<=2000&&a.every(f=>record45(f)&&finite45(f.x,-10000,10000)&&finite45(f.y,-10000,10000)&&finite45(f.gold,0,1e9)&&(f.item===null||Number.isInteger(f.item)&&!!items[f.item]))}
function validArea45(a){return record45(a)&&validFoes45(a.foes)&&validDrops45(a.drops)}
function validSlot45(h){
 if(h===null)return true;
 if(!record45(h)||!finite45(h.x,-10000,10000)||!finite45(h.y,-10000,10000)||!finite45(h.hp,0,100)||!finite45(h.gold,0,1e9)||!finite45(h.level,1,1e6))return false;
 if(h.stage!==undefined&&(!Number.isInteger(h.stage)||h.stage<1||h.stage>10000))return false;
 if(h.bag!==undefined&&(!Array.isArray(h.bag)||h.bag.some(i=>!Number.isInteger(i)||i<0||!items[i])))return false;
 if(h.weapon!==undefined&&(!Number.isInteger(h.weapon)||h.weapon!==-1&&!items[h.weapon]))return false;
 if(h.foes!==undefined&&!validFoes45(h.foes)||h.drops!==undefined&&!validDrops45(h.drops))return false;
 if(h.world35!==undefined){
  const w=h.world35;
  if(!record45(w)||w.v!==1||!record45(w.regions)||Object.values(w.regions).some(a=>!validArea45(a)))return false;
  if(w.road36!==undefined&&!links36.some(r=>r.id===w.road36))return false;
  if(w.inside41!==undefined&&(!record45(w.inside41)||w.road36!==undefined||!houses41().some(r=>r.id===w.inside41.id)||!validArea45(w.inside41.outside)))return false;
  if(w.life42!==undefined){
   const l=w.life42;
   if(!record45(l)||l.v!==1||!finite45(l.minute,0,1440)||!record45(l.people)||Object.values(l.people).some(p=>!record45(p)||!finite45(p.distance,0,10000)||(p.hp44!==undefined&&!finite45(p.hp44,0,10))))return false
  }
  if(w.law43!==undefined){
   const l=w.law43,g=l?.guard;
   if(!record45(l)||l.v!==1||!finite45(l.bounty,0,1e9)||!Array.isArray(l.pending)||l.pending.length>1000||l.pending.some(q=>!record45(q)||!finite45(q.left,0,1000)||!finite45(q.x,-300,600)||!finite45(q.y,-300,500))||!record45(g)||!finite45(g.x,-300,600)||!finite45(g.y,-300,500)||!Array.isArray(g.route)||g.route.some(p=>!record45(p)||!finite45(p.x,-300,600)||!finite45(p.y,-300,500))||![0,1].includes(g.patrol))return false
  }
 }
 return true
}
function validSlots45(a){return Array.isArray(a)&&a.length===3&&a.every(validSlot45)}
function encode45(a,seq){const payload=JSON.stringify(a);return JSON.stringify({schema:2,seq,payload,checksum:hash45('2:'+seq+':'+payload)})}
function decode45(raw){
 if(raw===null||raw===undefined)return {kind:'missing'};
 try{
  const e=JSON.parse(raw);
  if(record45(e)&&Number.isInteger(e.schema)&&e.schema>2)return {kind:'future'};
  if(!record45(e)||e.schema!==2||!Number.isSafeInteger(e.seq)||e.seq<0||typeof e.payload!=='string'||e.checksum!==hash45('2:'+e.seq+':'+e.payload))return {kind:'invalid'};
  const a=JSON.parse(e.payload);return validSlots45(a)?{kind:'valid',seq:e.seq,slots:a}:{kind:'invalid'}
 }catch{return {kind:'invalid'}}
}
function get45(k,storage=localStorage){return storage.getItem(k)}
function loadChronicles45(storage=localStorage){
 const state={mode:'ready',message:'',seq:0,locked:false,slots:[null,null,null]};
 try{
  const p=decode45(get45(keys45.primary,storage)),b=decode45(get45(keys45.backup,storage));
  if(p.kind==='future'||b.kind==='future')return {...state,locked:true,mode:'future',message:'Хроники созданы более новой версией. Запись заблокирована.'};
  if(p.kind==='valid'||b.kind==='valid'){
   const recovered=p.kind!=='valid'||b.kind==='valid'&&b.seq>p.seq,q=recovered?b:p;
   return {...state,seq:q.seq,slots:q.slots,mode:recovered?'recovered':'ready',message:recovered?'Хроники восстановлены из резервной копии. Последний прогресс мог быть потерян.':''}
  }
  if(p.kind!=='missing'||b.kind!=='missing')return {...state,locked:true,mode:'corrupt',message:'Хроники повреждены. Автозапись заблокирована, исходные данные сохранены.'};
  const raw=get45(keys45.legacy,storage);if(raw===null)return state;
  const a=JSON.parse(raw);
  if(!validSlots45(a))return {...state,locked:true,mode:'corrupt',message:'Старые хроники повреждены. Автозапись заблокирована.'};
  return {...state,slots:a,mode:'legacy',message:'Старые хроники готовы к переносу.'}
 }catch{return {...state,locked:true,mode:'unavailable',message:'Хранилище хроник недоступно. Запись заблокирована.'}}
}
function writeChronicles45(a,storage=localStorage,state=saveStatus45,deleted=false){
 if(state.locked)return false;
 try{
  const plain=JSON.parse(JSON.stringify(a));if(!validSlots45(plain))throw Error('invalid snapshot');
  const old=get45(keys45.primary,storage),backup=get45(keys45.backup,storage),p=decode45(old),b=decode45(backup);
  if(p.kind==='future'||b.kind==='future'){state.locked=true;state.mode='future';state.message='Новая версия хроник: запись заблокирована.';return false}
  const seq=Math.max(state.seq,p.seq||0,b.seq||0)+1,raw=encode45(plain,seq);
  // Preserve a verified previous primary before updating it. Never replace a good backup with corrupt bytes.
  if(p.kind==='valid'&&(b.kind!=='valid'||p.seq>=b.seq))storage.setItem(keys45.backup,old);
  else if(b.kind!=='valid')storage.setItem(keys45.backup,raw);
  storage.setItem(keys45.primary,raw);
  if(get45(keys45.primary,storage)!==raw)throw Error('readback mismatch');
  state.seq=seq;
  // Explicit deletion must not resurrect a deleted slot through backup recovery.
  if(deleted){storage.setItem(keys45.backup,raw);if(get45(keys45.backup,storage)!==raw)throw Error('backup readback mismatch')}
  state.mode='ready';state.message='';return true
 }catch{state.mode='write-error';state.message='Не удалось сохранить хроники. Проверьте свободное место и доступ к хранилищу.';return false}
}
function bootChronicles45(){
 const state=loadChronicles45();saves=state.slots;Object.assign(saveStatus45,state);
 if(state.mode==='legacy'){
  if(writeChronicles45(saves)){saveStatus45.message='Старые хроники перенесены. Исходная копия сохранена.'}
 }
}
function commitSave45(a){return writeChronicles45(a)}
const oldSlots45=slots,oldStart45=start,oldNew45=startWorld35;
slots=function(){
 oldSlots45();if(!saveStatus45.message)return;
 const p=document.createElement('p');p.className='hc45-save-status';p.setAttribute('role','status');p.textContent=saveStatus45.message;$('#menu').appendChild(p);
 if(saveStatus45.locked)for(const button of $('#menu').querySelectorAll('.hc19-slot button'))button.disabled=true
};
start=function(i){if(saveStatus45.locked)return false;return oldStart45(i)};
startWorld35=function(i){if(saveStatus45.locked)return false;return oldNew45(i)};
removeSave=function(i){
 if(saveStatus45.locked||!Number.isInteger(i)||i<0||i>=saves.length||!confirm('Удалить хронику?'))return;
 const next=saves.slice();next[i]=null;
 if(writeChronicles45(next,localStorage,saveStatus45,true))saves=next;
 slots()
};
const hudBefore45=updateHUD;
updateHUD=function(){hudBefore45();const e=$('#saveWarn45');if(e){e.hidden=!playing||saveStatus45.mode!=='write-error';if(!e.hidden)text22(e,'Сохранение недоступно')}};
bootChronicles45();
