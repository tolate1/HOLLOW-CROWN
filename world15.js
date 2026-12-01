// HOLLOW CROWN 0.15 — deterministic world kernel; no DOM dependencies.
function createWorldEngine(){
 const version=1;
 function stream(seed,key){let a=2166136261;for(const c of JSON.stringify([seed,key])){a=Math.imul(a^c.codePointAt(0),16777619)>>>0;}return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 const int=(r,a,b)=>a+Math.floor(r()*(b-a+1)),pick=(r,a)=>a[int(r,0,a.length-1)];
 const origins=[["Сын кузнеца","smith",["forge","craft"],["молот"],12,"мастер"],["Сирота","orphan",["survival"],[],2,"знакомый"],["Беглый заключённый","fugitive",["stealth"],[],1,"бывший сокамерник"],["Послушник","novice",["literacy","medicine"],["молитвенник"],4,"наставник"],["Обедневший дворянин","noble",["literacy","diplomacy"],["перстень"],18,"родственник"],["Бывший наёмник","mercenary",["melee"],["старый меч"],7,"сослуживец"],["Ученик мага","mage",["literacy","magic"],["книга"],5,"наставник"],["Дитя купца","merchant",["trade","literacy"],["счётная книга"],24,"родственник"],["Батрак","farmhand",["farming"],["мотыга"],3,"наниматель"]];
 const first=["Альрик","Марта","Эдмунд","Агнес","Роланд","Эльза","Освин","Матильда","Генрих","Ида","Годвин","Леона"],stems=["Вальд","Рив","Эш","Бран","Дорн","Фальк","Мор","Грей","Лин","Ост","Стайн","Бел"];
 function generate(raw){
 const seed=String(raw).trim();if(!seed||seed.length>80)throw Error("Seed must contain 1–80 characters");
 const r=stream(seed,"geography"),p=stream(seed,"politics"),e=stream(seed,"economy"),h=stream(seed,"hero");
 const w={version,seed,day:0,kingdoms:[],provinces:[],settlements:[],people:[],roads:[],institutions:[],hero:null};
 const name=()=>pick(r,stems)+pick(r,["хольм","бург","форд","вик","марк","дор"]);
 function person(id,title,scope){w.people.push({id,name:pick(p,first)+" "+pick(p,stems),title,scope,ambition:int(p,0,100),piety:int(p,0,100),trust:int(p,0,100),alive:true});return id;}
 function road(a,b){const [x,y]=[a,b].sort();w.roads.push({id:"road:"+x+":"+y,a:x,b:y});}
 const nk=int(r,2,3),capitals=[];
 for(let k=0;k<nk;k++){
 const kid="k"+k,kingdom={id:kid,name:name(),ruler:person(kid+":ruler","Король",kid),treasury:int(e,800,2000),taxRate:int(p,5,20),law:pick(p,["королевский указ","сословный совет","городские вольности"]),capital:null};w.kingdoms.push(kingdom);
 const np=int(r,2,3),pc=[];
 for(let j=0;j<np;j++){
 const pid=kid+":p"+j,province={id:pid,kingdom:kid,name:name(),ruler:person(pid+":ruler",pick(p,["Герцог","Граф","Наместник"]),pid),treasury:int(e,200,600),capital:null};w.provinces.push(province);
 const ns=int(r,3,4),local=[];
 for(let l=0;l<ns;l++){
 const sid=pid+":s"+l,type=l===0?(j===0?"столица":"город"):"деревня",population=type==="деревня"?int(e,80,350):int(e,900,4500);
 const s={id:sid,province:pid,name:name(),type,x:k*100+j*24+int(r,0,12),y:l*23+int(r,0,12),population,ruler:person(sid+":ruler",type==="деревня"?"Староста":"Мэр",sid),treasury:int(e,50,250),stocks:{grain:population*2,bread:population,ore:int(e,10,120)},fertility:int(e,45,95),plots:int(e,3,12)};w.settlements.push(s);local.push(sid);
 for(const t of type==="деревня"?["church"]:["church","guild","market","library"]){w.institutions.push({id:sid+":"+t,settlement:sid,type:t,leader:person(sid+":"+t+":leader",{church:"Священник",guild:"Мастер гильдии",market:"Смотритель рынка",library:"Библиотекарь"}[t],sid),treasury:int(e,10,100)});}
 if(l>0)road(local[0],sid);
 }
 province.capital=local[0];pc.push(local[0]);if(j>0)road(pc[0],pc[j]);
 }
 kingdom.capital=pc[0];capitals.push(pc[0]);if(k>0)road(capitals[k-1],capitals[k]);
 }
 const birthplace=pick(h,w.settlements),o=pick(h,origins),contactId="hero:contact";
 w.people.push({id:contactId,name:pick(h,first)+" "+pick(h,stems),title:o[5],scope:birthplace.id,alive:true});
 w.hero={id:"hero",name:pick(h,first),origin:o[0],originId:o[1],birthplace:birthplace.id,location:birthplace.id,skills:Object.fromEntries(o[2].map(x=>[x,int(h,1,3)])),inventory:[...o[3]],gold:o[4],contact:contactId,legalStatus:o[1]==="fugitive"?"wanted":"free",alive:true};
 validate(w);return w;
 }
 function validate(w){
 const fail=m=>{throw Error("Invalid world: "+m);},nonneg=x=>Number.isSafeInteger(x)&&x>=0;
 if(!w||w.version!==version||typeof w.seed!=="string"||!w.seed||!nonneg(w.day))fail("header");
 const lists=["kingdoms","provinces","settlements","people","roads","institutions"],ids=new Set();
 for(const l of lists){if(!Array.isArray(w[l]))fail(l);for(const o of w[l]){if(!o||typeof o.id!=="string"||ids.has(o.id))fail("id");ids.add(o.id);}}
 const map=l=>new Map(w[l].map(o=>[o.id,o])),ks=map("kingdoms"),ps=map("provinces"),ss=map("settlements"),people=map("people"),office=(id,scope)=>people.get(id)?.scope===scope&&people.get(id)?.alive===true;
 if(!ks.size||!ps.size||!ss.size)fail("empty graph");
 for(const k of ks.values())if(!office(k.ruler,k.id)||!nonneg(k.treasury)||ps.get(ss.get(k.capital)?.province)?.kingdom!==k.id||!nonneg(k.taxRate)||k.taxRate>100)fail("kingdom");
 for(const p of ps.values())if(!ks.has(p.kingdom)||!office(p.ruler,p.id)||!nonneg(p.treasury)||ss.get(p.capital)?.province!==p.id)fail("province");
 for(const s of ss.values())if(!ps.has(s.province)||!office(s.ruler,s.id)||!nonneg(s.treasury)||!nonneg(s.population)||!s.population||!s.stocks||!["grain","bread","ore"].every(x=>nonneg(s.stocks[x]))||!nonneg(s.plots))fail("settlement");
 for(const i of w.institutions)if(!ss.has(i.settlement)||!office(i.leader,i.settlement)||!nonneg(i.treasury))fail("institution");
 const edges=new Map([...ss.keys()].map(x=>[x,[]])),pairs=new Set();
 for(const r of w.roads){if(!ss.has(r.a)||!ss.has(r.b)||r.a===r.b)fail("road");const key=[r.a,r.b].sort().join("|");if(pairs.has(key))fail("duplicate road");pairs.add(key);edges.get(r.a).push(r.b);edges.get(r.b).push(r.a);}
 const seen=new Set(),queue=[[...ss.keys()][0]];for(let i=0;i<queue.length;i++){const x=queue[i];if(seen.has(x))continue;seen.add(x);queue.push(...edges.get(x).filter(y=>!seen.has(y)));}if(seen.size!==ss.size)fail("disconnected");
 const h=w.hero;if(!h||ids.has(h.id)||h.id!=="hero"||!ss.has(h.location)||!ss.has(h.birthplace)||!people.has(h.contact)||!nonneg(h.gold)||!Array.isArray(h.inventory)||!h.skills||!Object.values(h.skills).every(nonneg))fail("hero");
 return true;
 }
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){const w=JSON.parse(s);validate(w);return w;}
 return Object.freeze({version,generate,validate,encode,decode});
}
const HCWorld=createWorldEngine();
if(typeof module!=='undefined'&&module.exports)module.exports=HCWorld;
