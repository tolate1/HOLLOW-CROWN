// HOLLOW CROWN 0.21 — courts, education, faith and research.
function createKnowledge(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const books={letters:{name:"Азбука и счёт",skill:"literacy",fee:2,need:0},medicine:{name:"Травы и лечение",skill:"medicine",fee:3,need:1},law:{name:"Право королевств",skill:"law",fee:3,need:2},magic:{name:"Основы магии",skill:"magic",fee:4,need:2},theology:{name:"Священные тексты",skill:"theology",fee:2,need:1}};
 const studies={salve:{name:"Лечебная формула",skill:"medicine",need:3,steps:3,fee:3},ward:{name:"Охранный знак",skill:"magic",need:3,steps:4,fee:4},purify:{name:"Очищение воды",skill:"magic",need:3,steps:4,fee:4}};
 const spells={heal:{name:"Лечение",study:"salve",skill:"medicine",cost:2},ward:{name:"Охранный знак",study:"ward",skill:"magic",cost:3},purify:{name:"Очищение",study:"purify",skill:"magic",cost:3}};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),king=(w,s)=>w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===s.province).kingdom),inst=(w,s,t)=>w.institutions.find(i=>i.settlement===s.id&&i.type===t);
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function laws(k){return {magic:k.law==="городские вольности"?"open":"licensed",fine:k.law==="королевский указ"?8:5};}
 function validate(w){
 if(w?.version!==7)fail("Неподдерживаемая версия хроники");B.validate({...w,version:6});
 const a=w.hero.knowledge;if(!a||!ok(a.focus)||a.focus>12||!Array.isArray(a.permits)||!Array.isArray(a.cases)||!ok(a.nextCase)||!ok(a.faithStanding)||!ok(a.lastRite+1)||a.lastRite>w.day||!a.progress||!Object.keys(studies).every(k=>ok(a.progress[k])&&a.progress[k]<=studies[k].steps))fail("Неверные данные знаний");
 const ids=new Set(w.kingdoms.map(k=>k.id)),seen=new Set();for(const id of a.permits){if(!ids.has(id)||seen.has(id))fail("Неверное разрешение");seen.add(id);}
 const cases=new Set();for(const c of a.cases){if(!ids.has(c.kingdom)||!ok(c.id)||c.id>=a.nextCase||cases.has(c.id)||!ok(c.fine)||c.fine<1||!ok(c.day)||c.day>w.day||!["unlicensed_magic","prior_warrant","illegal_trade"].includes(c.reason)||typeof c.paid!=="boolean")fail("Неверное дело");cases.add(c.id);}
 if((a.cases.some(c=>!c.paid)?"wanted":"free")!==w.hero.legalStatus)fail("Несогласованный статус розыска");
 for(const s of w.settlements){if(!s.knowledge||!ok(s.knowledge.wardUntil)||!ok(s.knowledge.rites)||!ok(s.knowledge.research)||!inst(w,s,"court"))fail("Нет суда");if((s.type!=="деревня")!==!!inst(w,s,"academy"))fail("Неверная академия");}return true;
 }
 function migrate(old){if(old.version===7){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=7;w.hero.knowledge={focus:12,permits:[],cases:[],nextCase:0,faithStanding:0,lastRite:-1,progress:Object.fromEntries(Object.keys(studies).map(k=>[k,0]))};
 for(const s of w.settlements){s.knowledge={wardUntil:0,rites:0,research:0};w.institutions.push({id:s.id+":court",settlement:s.id,type:"court",leader:s.ruler,treasury:0});if(s.type!=="деревня"){const a={id:s.id+":academy",settlement:s.id,type:"academy",leader:s.ruler,treasury:0};w.institutions.push(a);const lib=inst(w,s,"library");if(lib)pay(lib,"treasury",a,"treasury",Math.min(10,lib.treasury));}}
 if(w.hero.legalStatus==="wanted"){const k=king(w,local(w));w.hero.knowledge.cases.push({id:w.hero.knowledge.nextCase++,kingdom:k.id,reason:"prior_warrant",fine:12,day:w.day,paid:false});}validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:6});n.version=7;validate(n);return n;}
 function freeShift(w){if(w.hero.lastWorked===w.day)fail("Смена уже завершена");w.hero.lastWorked=w.day;}
 function read(w,id){validate(w);const n=clone(w),s=local(n),b=books[id],library=inst(n,s,"library");if(!b||!library||(n.hero.skills.literacy||0)<b.need)fail("Нужна библиотека и грамотность");freeShift(n);pay(n.hero,"gold",library,"treasury",b.fee);n.hero.skills[b.skill]=(n.hero.skills[b.skill]||0)+1;event(n,"Изучено: "+b.name);validate(n);return n;}
 function research(w,id){validate(w);const n=clone(w),s=local(n),r=studies[id],a=inst(n,s,"academy");if(!r||!a||(n.hero.skills[r.skill]||0)<r.need||n.hero.knowledge.progress[id]>=r.steps)fail("Нужна академия и навык или исследование завершено");freeShift(n);pay(n.hero,"gold",a,"treasury",r.fee);n.hero.knowledge.progress[id]++;s.knowledge.research++;event(n,r.name+": "+n.hero.knowledge.progress[id]+"/"+r.steps);validate(n);return n;}
 function permit(w){validate(w);const n=clone(w),s=local(n),k=king(n,s);if(k.capital!==s.id||n.hero.legalStatus==="wanted"||(n.hero.skills.magic||0)<3||n.hero.knowledge.permits.includes(k.id))fail("Разрешение выдаётся в столице: магия 3, чистый правовой статус");freeShift(n);pay(n.hero,"gold",k,"treasury",10);n.hero.knowledge.permits.push(k.id);event(n,"Королевское разрешение на магию");validate(n);return n;}
 function settle(w,id){validate(w);const n=clone(w),s=local(n),k=king(n,s),c=n.hero.knowledge.cases.find(c=>c.id===id&&!c.paid&&c.kingdom===k.id);if(!c)fail("Дело рассматривается в другом королевстве или уже закрыто");pay(n.hero,"gold",s,"treasury",c.fine);c.paid=true;n.hero.legalStatus=n.hero.knowledge.cases.some(c=>!c.paid)?"wanted":"free";event(n,"Штраф оплачен");validate(n);return n;}
 function rite(w){validate(w);const n=clone(w),s=local(n),a=n.hero.knowledge,ch=inst(n,s,"church");if(!ch||a.lastRite===n.day)fail("Обряд уже выполнен");pay(n.hero,"gold",ch,"treasury",2);a.lastRite=n.day;a.faithStanding++;s.knowledge.rites++;a.focus=Math.min(12,a.focus+2);event(n,"Посещение церкви и пожертвование");validate(n);return n;}
 function cast(w,id){validate(w);const n=clone(w),s=local(n),k=king(n,s),sp=spells[id],a=n.hero.knowledge;if(!sp||a.progress[sp.study]!==studies[sp.study].steps||(n.hero.skills[sp.skill]||0)<3||a.focus<sp.cost)fail("Нужно законченное исследование, навык и энергия");if(id==="heal"&&!B.settlementResidents(n,s.id).some(p=>p.health<100))fail("Нет раненых");if(id==="ward"&&s.knowledge.wardUntil>n.day)fail("Охранный знак уже действует");if(id==="purify"&&s.dirt<5)fail("Улицы чисты");freeShift(n);a.focus-=sp.cost;
 if(id==="heal"){const p=B.settlementResidents(n,s.id).filter(p=>p.health<100).sort((a,b)=>a.health-b.health)[0];p.health=clamp(p.health+15);p.relation=Math.min(100,p.relation+2);}
 if(id==="ward"){s.knowledge.wardUntil=n.day+5;s.grievances.mayor=clamp(s.grievances.mayor-2);}
 if(id==="purify")s.dirt=clamp(s.dirt-12);
 if(id!=="heal"&&laws(k).magic==="licensed"&&!a.permits.includes(k.id)){a.cases.push({id:a.nextCase++,kingdom:k.id,reason:"unlicensed_magic",fine:laws(k).fine,day:n.day,paid:false});n.hero.legalStatus="wanted";event(n,"Суд: назначен штраф "+laws(k).fine+" монет");}event(n,"Применено: "+sp.name);validate(n);return n;}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:6},1);n.version=7;n.hero.knowledge.focus=Math.min(12,n.hero.knowledge.focus+2);for(const s of n.settlements)if(s.knowledge.wardUntil>=n.day&&s.knowledge.wardUntil!==0)s.dirt=clamp(s.dirt-1);}validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 function district(w,id){const d=B.district(w,id),list=[...d.buildings];for(const t of ["court","academy"]){if(w.institutions.some(i=>i.settlement===id&&i.type===t)){const i=list.length;list.push({id:id+":"+t,settlement:id,type:t,label:t==="court"?"Суд":"Академия",owner:"public",stage:3,level:1,x:12+(i%4)*78,y:12+Math.floor(i/4)*70,w:58,h:46});}}return w.districtLayout===1?B.layoutDistrict(w,id,list):{...d,buildings:list,height:Math.ceil(list.length/4)*70+24};}
 const api={...B,version:7,books,studies,spells,laws,generate,encode,decode,validate,advance,travel,district,read,research,permit,settle,rite,cast};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
const HCKnowledge=createKnowledge(typeof module!=='undefined'&&module.exports?require('./world20.js').HCPolitics:HCPolitics);
if(typeof module!=='undefined'&&module.exports)module.exports=HCKnowledge;
