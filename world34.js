// HOLLOW CROWN 0.34a — regional authority and finite public budgets.
function createRegion(B,N,R){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),region=(w,s=local(w))=>w.provinces.find(p=>p.id===s.province),project=w=>({...w,version:18}),clamp=x=>Math.max(0,Math.min(100,x));
 const commands=["appointRegion","resignRegion","regionGrant","regionSupply","regionBuild","regionShift"];
 const repId=p=>"hero:region:"+p.id;
 function history(w,p,kind,target,amount=0,actor="hero"){const a=w.regional;a.history.push({day:w.day,province:p.id,kind,target,amount,actor});if(a.history.length>60)a.history.shift();w.events.push({day:w.day,text:p.name+": "+kind});if(w.events.length>80)w.events.shift();}
 function validate(w){
  if(w?.version!==19)fail("Нужна хроника 19");B.validate(project(w));const a=w.regional;
  if(!a||![a.appointments,a.completed,a.spent,a.wages,a.transferred,a.npcGrants].every(ok)||a.completed>a.appointments||a.wages>a.spent||!Array.isArray(a.history)||a.history.length>60||!a.credits||Object.keys(a.credits).length!==w.provinces.length)fail("Неверная областная администрация");
  for(const p of w.provinces)if(!ok(a.credits[p.id]))fail("Неверный стаж управления");
  for(const h of a.history){const p=w.provinces.find(p=>p.id===h.province);if(!p||!ok(h.day)||h.day>w.day||!ok(h.amount)||typeof h.kind!=="string"||!["hero","npc"].includes(h.actor)||!w.settlements.some(s=>s.id===h.target&&s.province===p.id))fail("Неверный журнал области");}
  const o=a.office;
  for(const r of w.people.filter(p=>p.id.startsWith("hero:region:"))){const p=w.provinces.find(p=>p.id===r.scope);if(!p||r.id!==repId(p)||r.name!==w.hero.name||r.alive!==true||p.ruler===r.id&&o?.province!==p.id)fail("Неверный наместник");}
  if(o!==null){const p=w.provinces.find(p=>p.id===o?.province),previous=w.people.find(x=>x.id===o?.previous);if(!p||!previous||previous.scope!==p.id||!previous.alive||previous.id.startsWith("hero:region:")||p.ruler!==repId(p)||!ok(o.start)||o.start>w.day||o.end!==o.start+30||o.end<=w.day||!Number.isInteger(o.lastAction)||o.lastAction<o.start||o.lastAction>w.day||w.governance.office||!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody||a.appointments!==a.completed+1)fail("Недействительный срок наместника");}
  else if(a.appointments!==a.completed)fail("Незакрытые полномочия");return true;
 }
 function migrate(old){if(old.version===19){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=19;w.regional={office:null,credits:Object.fromEntries(w.provinces.map(p=>[p.id,0])),appointments:0,completed:0,spent:0,wages:0,transferred:0,npcGrants:0,history:[]};validate(w);return w;}
 function decode(s){return migrate(JSON.parse(s));}function encode(w){validate(w);return JSON.stringify(w);}
 function close(w,why){const a=w.regional,o=a.office;if(!o)return;const p=w.provinces.find(x=>x.id===o.province);p.ruler=o.previous;a.office=null;a.completed++;history(w,p,why,p.capital);}
 function grant(w,p,s,amount,actor){p.treasury-=amount;s.treasury+=amount;w.regional.spent+=amount;if(actor==="npc")w.regional.npcGrants++;history(w,p,"Дотация казне "+s.name,s.id,amount,actor);}
 function normalize(w,oldDay){
  const o=w.regional.office;if(o&&(!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody||w.day>=o.end))close(w,"Полномочия наместника прекращены");
  if(w.day>oldDay&&w.day%R.npcInterval===0)for(const p of w.provinces){if(w.regional.office?.province===p.id||w.court?.posts?.some(o=>o.province===p.id)||p.treasury<R.npcReserve+R.npcGrant)continue;const s=w.settlements.filter(s=>s.province===p.id&&s.treasury<R.npcTownTreasuryMaxExclusive&&s.grievances.nobility>=R.npcGrievanceMin).sort((a,b)=>b.grievances.nobility-a.grievances.nobility||a.treasury-b.treasury||a.id.localeCompare(b.id))[0];if(s)grant(w,p,s,R.npcGrant,"npc");}
  validate(w);return w;
 }
 function base(w,k,args){validate(w);if(k==="appoint"&&w.regional.office)fail("Сначала сложите полномочия наместника");const n=B[k](project(w),...args);n.version=19;if(k==="decree"){const p=region(n);n.regional.credits[p.id]++;}return normalize(n,w.day);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Недопустимый срок");let n=w;for(let i=0;i<days;i++){n=base(n,"advance",[1]);if(!n.hero.alive)break;}return n;}
 function hall(w){if(w.hero.room)return false;const b=B.district(w,w.hero.location).buildings.find(b=>b.type==="hall"||b.type==="elder");if(!b)return false;const e=N.entrance(b),h=w.hero.scene;return Math.abs(h.x-e.x)+Math.abs(h.y-e.y)<=6;}
 function reason(w,k,target=null,source=null){
  const h=w.hero,a=w.regional,p=region(w),s=local(w),o=a.office;
  if(!h.alive||h.legalStatus==="wanted"||w.justice.custody||h.shift||h.adventure.encounter)return "Государственные дела недоступны";
  if(s.id!==p.capital||!hall(w))return "Посетите ратушу столицы области";
  if(k==="appointRegion"){
   if(o||w.governance.office)return "Сначала сложите текущие полномочия";
   if(a.credits[p.id]<3||w.governance.completed<1)return "Нужны завершённый местный мандат и три муниципальных решения в этой области";
   if(h.reputation<4||(h.skills.literacy||0)<3||h.politics.influence<5)return "Нужны репутация 4, грамотность 3, влияние 5";
   if(h.politics.lastAction===w.day)return "Политическое действие уже совершено";
   return "";
  }
  if(!o||o.province!==p.id)return "Нет полномочий в этой области";
  if(k==="resignRegion")return "";
  if(o.lastAction===w.day||h.politics.lastAction===w.day)return "Одна областная мера в день";
  if(k==="regionShift"){if(h.lastWorked===w.day||w.phase>=2||h.vitals.fatigue>55||h.vitals.health<40)return "Нужна свободная смена";return p.treasury<R.reserve+R.shiftWage?"Не хватает казны с учётом резерва":"";}
  const t=w.settlements.find(x=>x.id===target);if(!t||t.province!==p.id)return "Поселение вне вашей области";
  if(k==="regionGrant")return p.treasury<R.reserve+R.grant?"Не хватает казны с учётом резерва":"";
  if(k==="regionSupply"){const from=w.settlements.find(x=>x.id===source);if(!from||from.province!==p.id||from.id===t.id||!w.roads.some(r=>r.a===from.id&&r.b===t.id||r.b===from.id&&r.a===t.id))return "Нужна прямая дорога внутри области";if(from.stocks.bread<R.senderBreadReserve+R.supplyBread)return "У отправителя должно остаться не менее "+R.senderBreadReserve+" хлеба";return p.treasury<R.reserve+R.supplyFee?"Нет средств на доставку":"";}
  if(k==="regionBuild"){const b=w.civicBuildings.find(b=>b.settlement===t.id&&b.type==="sanitation");if(!b||b.level>=3)return "Санитарная служба уже развита";const n=b.level;return p.treasury<R.reserve+R.buildCost*n||t.stocks.wood<R.buildWood*n||t.stocks.stone<R.buildStone*n||t.stocks.tools<R.buildTools*n?"Не хватает средств или материалов":"";}
  return "Неизвестная мера";
 }
 function requireAction(w,k,t,s){validate(w);const why=reason(w,k,t,s);if(why)fail(why);}
 function mark(w){w.regional.office.lastAction=w.hero.politics.lastAction=w.day;}
 function appointRegion(w){requireAction(w,"appointRegion");const n=clone(w),p=region(n),a=n.regional,id=repId(p),previous=p.ruler;if(!n.people.some(x=>x.id===id))n.people.push({id,name:n.hero.name,title:"Наместник",scope:p.id,ambition:0,piety:0,trust:50,alive:true});p.ruler=id;a.office={province:p.id,previous,start:n.day,end:n.day+30,lastAction:n.day};a.appointments++;mark(n);history(n,p,"Герой назначен наместником",p.capital);validate(n);return n;}
 function resignRegion(w){requireAction(w,"resignRegion");const n=clone(w);close(n,"Наместник сложил полномочия");n.hero.politics.lastAction=n.day;validate(n);return n;}
 function regionGrant(w,id){requireAction(w,"regionGrant",id);const n=clone(w),p=region(n),s=n.settlements.find(s=>s.id===id);grant(n,p,s,R.grant,"hero");mark(n);validate(n);return n;}
 function regionSupply(w,from,to){requireAction(w,"regionSupply",to,from);const n=clone(w),p=region(n),a=n.settlements.find(s=>s.id===from),b=n.settlements.find(s=>s.id===to);p.treasury-=R.supplyFee;a.household+=R.supplyFee;a.stocks.bread-=R.supplyBread;b.stocks.bread+=R.supplyBread;n.regional.spent+=R.supplyFee;n.regional.transferred+=R.supplyBread;mark(n);history(n,p,"Подвоз хлеба: "+a.name+" → "+b.name,b.id,R.supplyBread);validate(n);return n;}
 function regionBuild(w,id){requireAction(w,"regionBuild",id);const n=clone(w),p=region(n),s=n.settlements.find(s=>s.id===id),b=n.civicBuildings.find(b=>b.settlement===id&&b.type==="sanitation"),l=b.level;for(const [g,q] of [["wood",R.buildWood*l],["stone",R.buildStone*l],["tools",R.buildTools*l]]){s.stocks[g]-=q;(n.account.goods[g]||n.materialLedger[g]).consumed+=q;}p.treasury-=R.buildCost*l;s.household+=R.buildCost*l;n.regional.spent+=R.buildCost*l;b.level++;mark(n);history(n,p,"Санитарная служба улучшена: "+s.name,s.id,R.buildCost*l);validate(n);return n;}
 function regionShift(w){requireAction(w,"regionShift");const n=clone(w),p=region(n),h=n.hero;p.treasury-=R.shiftWage;h.gold+=R.shiftWage;n.regional.wages+=R.shiftWage;n.regional.spent+=R.shiftWage;h.lastWorked=n.day;h.vitals.fatigue=clamp(h.vitals.fatigue+R.shiftFatigue);h.skills.law=(h.skills.law||0)+1;n.phase=2;mark(n);history(n,p,"Смена наместника",p.capital,R.shiftWage);validate(n);return n;}
 function fromBattle(raw){const w=B.fromBattle(raw);if(!w.regional)fail("Областная карьера потеряна");w.version=19;return normalize(w,w.day);}
 function officeReason(w,k){return k==="appoint"&&w.regional.office?"Сначала сложите полномочия наместника":B.officeReason(w,k);}
 const api={...B,version:19,generate:seed=>migrate(B.generate(seed)),validate,encode,decode,advance,nextPhase:w=>w.phase===3?advance(w):base(w,"nextPhase",[]),fromBattle,officeReason,regionReason:reason,regionCommands:commands,appointRegion,resignRegion,regionGrant,regionSupply,regionBuild,regionShift};
 for(const k of ["travel","trade","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill","appoint","resignOffice","decree","administration"])api[k]=(w,...args)=>base(w,k,args);
 return Object.freeze(api);
}
const HCRegion=createRegion(typeof module!=='undefined'&&module.exports?require('./world33.js'):HCOffice,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,(typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance).region);
if(typeof module!=='undefined'&&module.exports)module.exports=HCRegion;
