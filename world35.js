// HOLLOW CROWN 0.34b — delegated town leaders and local autonomy.
function createDelegation(B,N,M){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);},clamp=x=>Math.max(0,Math.min(100,x));
 const project=w=>({...w,version:19}),local=w=>w.settlements.find(s=>s.id===w.hero.location),post=(w,id)=>w.delegation.posts.find(a=>a.settlement===id),rep=r=>"delegate:"+r.id;
 const agendas={relief:{name:"Снабжение населения",cost:M.reliefCost},clean:{name:"Чистые улицы",cost:M.cleanCost},watch:{name:"Порядок",cost:M.watchCost}};
 const commands=["appointMayor","dismissMayor","mayorAgenda"];
 function note(w,s,kind,amount=0){const d=w.delegation;d.history.push({day:w.day,settlement:s.id,kind,amount});if(d.history.length>60)d.history.shift();w.events.push({day:w.day,text:s.name+": "+kind});if(w.events.length>80)w.events.shift();}
 function validate(w){
  if(w?.version!==20)fail("Нужна хроника 20");B.validate(project(w));const d=w.delegation;
  if(!d||![d.appointed,d.closed,d.decisions,d.spent,d.refused].every(ok)||!Array.isArray(d.posts)||!Array.isArray(d.history)||d.history.length>60||d.appointed!==d.closed+d.posts.length)fail("Неверная система назначений");
  const seen=new Set(),res=new Set();
  for(const a of d.posts){
   const s=w.settlements.find(s=>s.id===a.settlement),r=w.residents.find(r=>r.id===a.resident),p=w.people.find(p=>p.id===a.previous),o=w.people.find(p=>p.id===a.ruler);
   if(!s||!r||!r.alive||r.role!=="adult"||r.settlement!==s.id||!p||!p.alive||p.scope!==s.id||p.id.startsWith("delegate:")||p.id.startsWith("hero:office:")||!o||!o.alive||o.scope!==s.id||o.name!==r.name||o.id!==rep(r)||s.ruler!==o.id||seen.has(s.id)||res.has(r.id)||!ok(a.start)||a.start>w.day||a.end!==a.start+21||a.end<=w.day||!ok(a.loyalty)||a.loyalty>100||!Object.hasOwn(agendas,a.agenda)||!Number.isInteger(a.lastDecision)||a.lastDecision<a.start-1||a.lastDecision>w.day||w.governance.office?.settlement===s.id)fail("Недействительное назначение");
   seen.add(s.id);res.add(r.id);
  }
  for(const p of w.people.filter(p=>p.id.startsWith("delegate:"))){const s=w.settlements.find(s=>s.id===p.scope);if(!s||s.ruler===p.id&&!d.posts.some(a=>a.ruler===p.id))fail("Власть без мандата");}
  for(const h of d.history)if(!ok(h.day)||h.day>w.day||!w.settlements.some(s=>s.id===h.settlement)||typeof h.kind!=="string"||!ok(h.amount))fail("Неверный журнал");
  return true;
 }
 function migrate(old){if(old.version===20){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=20;w.delegation={posts:[],history:[],appointed:0,closed:0,decisions:0,spent:0,refused:0};validate(w);return w;}
 function decode(s){return migrate(JSON.parse(s));}function encode(w){validate(w);return JSON.stringify(w);}
 function candidates(w,id){return w.residents.filter(r=>r.settlement===id&&r.alive&&r.role==="adult"&&r.health>=40&&r.relation>=-20).sort((a,b)=>b.relation-a.relation||b.skill-a.skill||a.id.localeCompare(b.id)).map(r=>({id:r.id,name:r.name,job:r.job,relation:r.relation,loyalty:clamp(50+Math.floor(r.relation/2)-Math.floor(r.ambition/5))}));}
 function reason(w,k,id,value){
  const h=w.hero,office=w.regional.office,s=local(w),p=w.provinces.find(p=>p.id===s.province),t=w.settlements.find(t=>t.id===id);
  if(!h.alive||h.legalStatus==="wanted"||w.justice.custody||h.shift||h.adventure.encounter)return "Государственные дела недоступны";
  if(!office||office.province!==p.id||s.id!==p.capital||h.room)return "Нужны полномочия наместника и ратуша столицы области";
  const hall=B.district(w,s.id).buildings.find(b=>b.type==="hall"||b.type==="elder");if(!hall)return "Нет ратуши";const e=N.entrance(hall);if(Math.abs(e.x-h.scene.x)+Math.abs(e.y-h.scene.y)>6)return "Подойдите к ратуше";
  if(h.politics.lastAction===w.day||office.lastAction===w.day)return "Одна областная мера в день";
  if(!t||t.province!==p.id)return "Поселение вне вашей области";
  const a=post(w,id);
  if(k==="appointMayor"){if(a||w.governance.office?.settlement===id)return "Действующий мандат уже есть";if(!candidates(w,id).some(r=>r.id===value))return "Кандидат недоступен";return p.treasury<M.provinceReserve+M.appointmentFee?"Нет средств на назначение":"";}
  if(!a)return "Нет назначенного главы";
  if(k==="dismissMayor")return "";
  if(k==="mayorAgenda"){if(!Object.hasOwn(agendas,value)||a.agenda===value)return "Выберите другую программу";return a.loyalty<M.agendaLoyaltyMin?"Глава отказывается принимать указ":"";}
  return "Неизвестный указ";
 }
 function mark(w){w.regional.office.lastAction=w.hero.politics.lastAction=w.day;}
 function close(w,a,why){const s=w.settlements.find(s=>s.id===a.settlement);s.ruler=a.previous;w.delegation.posts=w.delegation.posts.filter(x=>x!==a);w.delegation.closed++;const r=w.residents.find(r=>r.id===a.resident),o=w.people.find(p=>p.id===a.ruler);if(r&&!r.alive)o.alive=false;note(w,s,why);}
 function appointMayor(w,id,rid){validate(w);const why=reason(w,"appointMayor",id,rid);if(why)fail(why);const n=clone(w),s=n.settlements.find(s=>s.id===id),p=n.provinces.find(p=>p.id===s.province),r=n.residents.find(r=>r.id===rid),c=candidates(n,id).find(x=>x.id===rid),previous=s.ruler;let official=n.people.find(x=>x.id===rep(r));if(!official){official={id:rep(r),name:r.name,title:s.type==="деревня"?"Староста":"Мэр",scope:s.id,ambition:r.ambition,piety:r.piety,trust:c.loyalty,alive:true};n.people.push(official);}else{official.alive=true;official.trust=c.loyalty;}
  p.treasury-=M.appointmentFee;s.household+=M.appointmentFee;n.regional.spent+=M.appointmentFee;s.ruler=official.id;n.delegation.posts.push({settlement:id,resident:rid,ruler:official.id,previous,start:n.day,end:n.day+21,loyalty:c.loyalty,agenda:"clean",lastDecision:n.day-1});n.delegation.appointed++;mark(n);note(n,s,"Назначен глава: "+r.name,M.appointmentFee);validate(n);return n;}
 function dismissMayor(w,id){validate(w);const why=reason(w,"dismissMayor",id);if(why)fail(why);const n=clone(w),a=post(n,id),s=n.settlements.find(s=>s.id===id);s.grievances.mayor=clamp(s.grievances.mayor+M.dismissalGrievance);close(n,a,"Глава отстранён указом наместника");mark(n);validate(n);return n;}
 function mayorAgenda(w,id,k){validate(w);const why=reason(w,"mayorAgenda",id,k);if(why)fail(why);const n=clone(w),a=post(n,id);a.agenda=k;mark(n);note(n,n.settlements.find(s=>s.id===id),"Программа: "+agendas[k].name);validate(n);return n;}
 function loyalty(w,a,delta){a.loyalty=clamp(a.loyalty+delta);w.people.find(p=>p.id===a.ruler).trust=a.loyalty;}
 function normalize(w,oldDay){
  for(const a of [...w.delegation.posts]){
   const s=w.settlements.find(s=>s.id===a.settlement),r=w.residents.find(r=>r.id===a.resident);
   if(!r?.alive||r.role!=="adult"||r.settlement!==s.id||w.day>=a.end){close(w,a,"Мандат главы завершён");continue;}
   if(w.day<=oldDay||w.day%M.decisionInterval!==0)continue;
   loyalty(w,a,(s.grievances.mayor>=65?-12:s.grievances.mayor<30?3:0)+(s.treasury<18?-8:0));
   if(a.loyalty<=M.resignationLoyaltyMax){w.delegation.refused++;s.grievances.mayor=clamp(s.grievances.mayor+M.resignationGrievance);close(w,a,"Глава отказался от мандата из-за конфликта");continue;}
   const q=agendas[a.agenda];if(s.politics.lastPolicy===w.day||s.treasury<q.cost+M.cityReserve||a.agenda==="relief"&&s.stocks.bread<M.reliefBread)continue;
   s.treasury-=q.cost;s.household+=q.cost;
   if(a.agenda==="clean")s.dirt=clamp(s.dirt-M.cleanDirtReduction);
   if(a.agenda==="watch")s.unrest=clamp(s.unrest-M.watchUnrestReduction);
   if(a.agenda==="relief"){s.stocks.bread-=M.reliefBread;w.account.goods.bread.consumed+=M.reliefBread;for(const x of B.settlementResidents(w,s.id).filter(r=>r.role==="adult").sort((a,b)=>b.hunger-a.hunger||a.id.localeCompare(b.id)).slice(0,M.reliefRecipients))x.hunger=clamp(x.hunger-M.reliefHungerReduction);}
   s.grievances.mayor=clamp(s.grievances.mayor-M.decisionGrievanceReduction);s.politics.lastPolicy=w.day;a.lastDecision=w.day;w.delegation.decisions++;w.delegation.spent+=q.cost;note(w,s,"Самостоятельное решение главы: "+q.name,q.cost);
  }
  validate(w);return w;
 }
 function officeReason(w,k){return k==="appoint"&&post(w,w.hero.location)?"Дождитесь окончания назначенного мандата":B.officeReason(w,k);}
 function base(w,k,args){validate(w);if(k==="appoint"&&post(w,w.hero.location))fail("Действующий назначенный глава");const n=B[k](project(w),...args);n.version=20;const id=k==="regionSupply"?args[1]:args[0],a=post(n,id);if(a&&["regionGrant","regionSupply","regionBuild"].includes(k))loyalty(n,a,k==="regionGrant"?M.grantLoyaltyGain:M.supplyLoyaltyGain);return normalize(n,w.day);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Недопустимый срок");let n=w;for(let i=0;i<days;i++){n=base(n,"advance",[1]);if(!n.hero.alive)break;}return n;}
 function fromBattle(raw){const w=B.fromBattle(raw);if(!w.delegation)fail("Назначения потеряны");w.version=20;return normalize(w,w.day);}
 const api={...B,version:20,generate:seed=>migrate(B.generate(seed)),validate,encode,decode,advance,nextPhase:w=>w.phase===3?advance(w):base(w,"nextPhase",[]),fromBattle,officeReason,mayorReason:reason,mayorCandidates:candidates,mayorAgendas:agendas,regionCommands:[...B.regionCommands,...commands],appointMayor,dismissMayor,mayorAgenda};
 for(const k of ["travel","trade","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill","appoint","resignOffice","decree","administration",...B.regionCommands])api[k]=(w,...args)=>base(w,k,args);
 return Object.freeze(api);
}
const HCDelegation=createDelegation(typeof module!=='undefined'&&module.exports?require('./world34.js'):HCRegion,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,(typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance).municipal);
if(typeof module!=='undefined'&&module.exports)module.exports=HCDelegation;
