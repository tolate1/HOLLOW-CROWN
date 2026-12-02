// HOLLOW CROWN 0.33 — delegated municipal leadership, schema 18.
function createOffice(B,N,O){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),project=w=>({...w,version:17}),clamp=x=>Math.max(0,Math.min(100,x));
 const decrees={clean:{name:"Санитарная служба",cost:O.cleanCost},relief:{name:"Продовольственная помощь",cost:O.reliefCost},watch:{name:"Усиление охраны",cost:O.watchCost},audit:{name:"Проверка казны",cost:O.auditCost}};
 function note(w,s,kind,amount=0){const a=w.governance;a.history.push({day:w.day,settlement:s.id,kind,amount});if(a.history.length>40)a.history.shift();w.events.push({day:w.day,text:s.name+": "+kind});if(w.events.length>80)w.events.shift();}
 function validate(w){
  if(w?.version!==18)fail("Нужна хроника 18");B.validate(project(w));const g=w.governance;
  if(!g||![g.appointments,g.completed,g.spent,g.salary].every(ok)||!Array.isArray(g.history)||g.history.length>40||g.completed>g.appointments||g.salary>g.spent)fail("Неверная государственная карьера");
  for(const a of g.history)if(!ok(a.day)||a.day>w.day||!w.settlements.some(s=>s.id===a.settlement)||typeof a.kind!=="string"||!ok(a.amount))fail("Неверный журнал");
  const a=g.office,representatives=w.people.filter(p=>p.id.startsWith("hero:office:"));
  for(const p of representatives){const s=w.settlements.find(s=>s.id===p.scope);if(!s||p.id!=="hero:office:"+s.id||p.name!==w.hero.name||p.alive!==true)fail("Неверный представитель");if(s.ruler===p.id&&a?.settlement!==s.id)fail("Власть без назначения");}
  if(a!==null){
   const s=w.settlements.find(s=>s.id===a?.settlement),previous=w.people.find(p=>p.id===a?.previous);
   if(!s||!previous||previous.scope!==s.id||previous.alive!==true||previous.id.startsWith("hero:office:")||s.ruler!=="hero:office:"+s.id||!ok(a.start)||a.start>w.day||!ok(a.end)||a.end<=w.day||a.end>a.start+30||a.end!==s.politics.heroTermEnd||!Number.isInteger(a.lastAction)||a.lastAction<a.start-1||a.lastAction>w.day||!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody||g.appointments!==g.completed+1)fail("Недействительные полномочия");
  }else if(g.appointments!==g.completed)fail("Незакрытый срок");return true;
 }
 function migrate(old){if(old.version===18){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=18;w.governance={office:null,appointments:0,completed:0,spent:0,salary:0,history:[]};validate(w);return w;}
 function decode(s){return migrate(JSON.parse(s));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function close(w,reason){const g=w.governance,a=g.office;if(!a)return;const s=w.settlements.find(s=>s.id===a.settlement);s.ruler=a.previous;g.office=null;g.completed++;note(w,s,reason);}
 function normalize(w){const a=w.governance.office;if(a){const s=w.settlements.find(s=>s.id===a.settlement);if(!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody||w.day>=a.end||s.politics.heroTermEnd!==a.end)close(w,"Полномочия прекращены");}validate(w);return w;}
 function fromBattle(raw){const w=B.decode(raw);if(!w.governance)fail("Утеряна государственная карьера");w.version=18;return normalize(w);}
 function base(w,k,args){validate(w);const n=B[k](project(w),...args);n.version=18;return normalize(n);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Недопустимый срок");let n=w;for(let i=0;i<days;i++){n=base(n,"advance",[1]);if(!n.hero.alive)break;}return n;}
 function hall(w){if(w.hero.room)return false;const b=B.district(w,w.hero.location).buildings.find(b=>b.type==="hall"||b.type==="elder");if(!b)return false;const p=N.entrance(b),h=w.hero.scene;return Math.abs(h.x-p.x)+Math.abs(h.y-p.y)<=6;}
 function reason(w,action){
  const h=w.hero,s=local(w),a=w.governance.office;
  if(!h.alive||h.legalStatus==="wanted"||w.justice.custody||h.shift||h.adventure.encounter)return "Действие недоступно";
  if(!hall(w))return "Подойдите к ратуше или старосте";
  if(action==="appoint"){
   if(a)return "Вы уже занимаете должность";
   if(s.politics.heroTermEnd<=w.day)return "Нужен действующий мандат советника";
   if(h.reputation<3||(h.skills.literacy||0)<3||h.politics.influence<5)return "Нужны репутация 3, грамотность 3, влияние 5";
   const election=s.politics.history.at(-1);if(!election?.won||election.votes*2<election.total)return "Нет поддержки большинства";
   if(h.politics.lastAction===w.day)return "Политическое действие уже совершено";
   return "";
  }
  if(!a||a.settlement!==s.id)return "Нет полномочий в этом поселении";
  if(action==="resign")return "";
  if(a.lastAction===w.day||h.politics.lastAction===w.day||s.politics.lastPolicy===w.day)return "Одна государственная мера в день";
  if(action==="salary"){if(h.lastWorked===w.day||w.phase>=2||h.vitals.fatigue>55||h.vitals.health<40)return "Нужна свободная смена и силы";return s.treasury<O.reserve+O.shiftWage?"Не хватает казны":"";}
  const d=decrees[action];if(!d)return "Неизвестная мера";if(s.treasury<d.cost+O.reserve)return "Не хватает казны с учётом резерва";
  if(action==="relief"&&s.stocks.bread<O.reliefBread)return "Не хватает хлеба";return "";
 }
 function appoint(w){validate(w);const why=reason(w,"appoint");if(why)fail(why);const n=clone(w),s=local(n),h=n.hero,g=n.governance,id="hero:office:"+s.id;
  const previous=s.ruler;if(!n.people.some(p=>p.id===id))n.people.push({id,name:h.name,title:s.type==="деревня"?"И.о. старосты":"И.о. мэра",scope:s.id,ambition:0,piety:0,trust:50,alive:true});
  s.ruler=id;g.office={settlement:s.id,previous,start:n.day,end:s.politics.heroTermEnd,lastAction:n.day};g.appointments++;h.politics.lastAction=n.day;note(n,s,"Герой назначен исполняющим обязанности главы");validate(n);return n;
 }
 function resignOffice(w){validate(w);const why=reason(w,"resign");if(why)fail(why);const n=clone(w);close(n,"Добровольная отставка");n.hero.politics.lastAction=n.day;validate(n);return n;}
 function decree(w,id){validate(w);const why=reason(w,id);if(why||!decrees[id])fail(why||"Неизвестная мера");const n=clone(w),s=local(n),g=n.governance,h=n.hero,d=decrees[id];s.treasury-=d.cost;s.household+=d.cost;g.spent+=d.cost;
  if(id==="clean"){s.dirt=clamp(s.dirt-O.cleanDirtReduction);s.grievances.mayor=clamp(s.grievances.mayor-O.cleanGrievanceReduction);}
  if(id==="relief"){s.stocks.bread-=O.reliefBread;n.account.goods.bread.consumed+=O.reliefBread;const people=B.settlementResidents(n,s.id).filter(p=>p.role==="adult").sort((a,b)=>b.hunger-a.hunger||a.id.localeCompare(b.id));for(const p of people.slice(0,O.reliefRecipients))p.hunger=clamp(p.hunger-O.reliefHungerReduction);s.grievances.mayor=clamp(s.grievances.mayor-O.reliefGrievanceReduction);}
  if(id==="watch"){s.unrest=clamp(s.unrest-O.watchUnrestReduction);s.grievances.mayor=clamp(s.grievances.mayor-O.watchGrievanceReduction);}
  if(id==="audit"){s.grievances.mayor=clamp(s.grievances.mayor-O.auditMayorReduction);s.grievances.nobility=clamp(s.grievances.nobility-O.auditNobilityReduction);}
  g.office.lastAction=h.politics.lastAction=s.politics.lastPolicy=n.day;note(n,s,d.name,d.cost);validate(n);return n;
 }
 function administration(w){validate(w);const why=reason(w,"salary");if(why)fail(why);const n=clone(w),s=local(n),h=n.hero,g=n.governance;s.treasury-=O.shiftWage;h.gold+=O.shiftWage;g.spent+=O.shiftWage;g.salary+=O.shiftWage;g.office.lastAction=h.politics.lastAction=h.lastWorked=n.day;h.vitals.fatigue=Math.min(100,h.vitals.fatigue+O.shiftFatigue);h.skills.law=(h.skills.law||0)+1;n.phase=2;note(n,s,"Административная смена",O.shiftWage);validate(n);return n;}
 const api={...B,version:18,generate:seed=>migrate(B.generate(seed)),validate,decode,encode,advance,nextPhase:w=>w.phase===3?advance(w):base(w,"nextPhase",[]),fromBattle,officeReason:reason,decrees,appoint,resignOffice,decree,administration};
 for(const k of ["travel","trade","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill"])api[k]=(w,...args)=>base(w,k,args);
 return Object.freeze(api);
}
const HCOffice=createOffice(typeof module!=='undefined'&&module.exports?require('./world32.js'):HCMilitary,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,(typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance).office);
if(typeof module!=='undefined'&&module.exports)module.exports=HCOffice;
