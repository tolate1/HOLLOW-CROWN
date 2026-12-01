// HOLLOW CROWN 0.35a — royal authority, taxes and law.
function createCrown(B,N){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);},clamp=x=>Math.max(0,Math.min(100,x));
 const project=w=>({...w,version:20}),local=w=>w.settlements.find(s=>s.id===w.hero.location),realm=(w,s=local(w))=>w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===s.province).kingdom),towns=(w,k)=>w.settlements.filter(s=>realm(w,s).id===k.id),rep=k=>"hero:crown:"+k.id;
 const laws=["королевский указ","сословный совет","городские вольности"],commands=["claimCrown","abdicate","royalTax","royalLaw","royalGrant","royalRelief","royalShift"];
 function note(w,k,kind,amount=0){const a=w.royal;a.history.push({day:w.day,kingdom:k.id,kind,amount});if(a.history.length>60)a.history.shift();w.events.push({day:w.day,text:k.name+": "+kind});if(w.events.length>80)w.events.shift();}
 function validate(w){
  if(w?.version!==21)fail("Нужна хроника 21");B.validate(project(w));const a=w.royal;
  if(!a||![a.spent,a.wages,a.reigns,a.completed].every(ok)||a.wages>a.spent||a.reigns!==a.completed+(a.office?1:0)||!Array.isArray(a.terms)||a.terms.length!==a.reigns||!Array.isArray(a.history)||a.history.length>60||!a.credits||Object.keys(a.credits).length!==w.kingdoms.length)fail("Неверная королевская власть");
  for(const k of w.kingdoms)if(!ok(a.credits[k.id])||!laws.includes(k.law))fail("Неверное королевство");
  let previousEnd=-1;for(const t of a.terms){const k=w.kingdoms.find(k=>k.id===t.kingdom);if(!k||t.authority!==rep(k)||!ok(t.start)||t.start<previousEnd||t.start>w.day||t.end!==null&&(!ok(t.end)||t.end<t.start||t.end>w.day)||t.end===null&&a.office?.term!==a.terms.indexOf(t))fail("Неверная история короны");previousEnd=t.end??w.day;}
  for(const h of a.history)if(!ok(h.day)||h.day>w.day||!w.kingdoms.some(k=>k.id===h.kingdom)||!ok(h.amount)||typeof h.kind!=="string")fail("Неверный журнал короны");
  const o=a.office;
  for(const p of w.people.filter(p=>p.id.startsWith("hero:crown:"))){const k=w.kingdoms.find(k=>k.id===p.scope);if(!k||p.id!==rep(k)||p.name!==w.hero.name||!p.alive||k.ruler===p.id&&o?.kingdom!==k.id)fail("Власть без коронации");}
  if(o){const k=w.kingdoms.find(k=>k.id===o.kingdom),t=a.terms[o.term],p=w.people.find(p=>p.id===o.previous);if(!k||!t||t.kingdom!==k.id||t.end!==null||!p||!p.alive||p.scope!==k.id||p.id!==k.id+":ruler"||k.ruler!==rep(k)||!ok(o.lastAction)||o.lastAction<t.start||o.lastAction>w.day||!ok(o.legitimacy)||o.legitimacy>100||w.governance.office||w.regional.office||!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody)fail("Недействительная корона");}
  return true;
 }
 function migrate(old){if(old.version===21){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=21;w.royal={office:null,credits:Object.fromEntries(w.kingdoms.map(k=>[k.id,0])),terms:[],history:[],spent:0,wages:0,reigns:0,completed:0};validate(w);return w;}
 function decode(s){return migrate(JSON.parse(s));}function encode(w){validate(w);return JSON.stringify(w);}
 function close(w,why){const a=w.royal,o=a.office;if(!o)return;const k=w.kingdoms.find(k=>k.id===o.kingdom);k.ruler=o.previous;a.terms[o.term].end=w.day;a.office=null;a.completed++;note(w,k,why);}
 function normalize(w,oldDay){
  const o=w.royal.office;if(o){const k=w.kingdoms.find(k=>k.id===o.kingdom);if(!w.hero.alive||w.hero.legalStatus==="wanted"||w.justice.custody)close(w,"Корона утрачена");else if(w.day>oldDay&&w.day%7===0){const a=towns(w,k),g=a.reduce((n,s)=>n+s.grievances.crown,0)/a.length;o.legitimacy=clamp(o.legitimacy+(g>=65?-15:g<30?4:0)-(k.treasury<80?8:0));if(o.legitimacy<=10)close(w,"Совет лишил героя короны");}}
  validate(w);return w;
 }
 function base(w,k,args){validate(w);if(w.royal.office&&["appoint","appointRegion"].includes(k))fail("Сначала отрекитесь от короны");const n=B[k](project(w),...args);n.version=21;if(["regionGrant","regionSupply","regionBuild","appointMayor"].includes(k)){const kingdom=realm(n);n.royal.credits[kingdom.id]++;}return normalize(n,w.day);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Недопустимый срок");let n=w;for(let i=0;i<days;i++){n=base(n,"advance",[1]);if(!n.hero.alive)break;}return n;}
 function atPalace(w){const h=w.hero;if(h.room)return false;const b=B.district(w,h.location).buildings.find(b=>b.type==="castle");if(!b)return false;const p=N.entrance(b);return Math.abs(h.scene.x-p.x)+Math.abs(h.scene.y-p.y)<=6;}
 function reason(w,k,target=null){
  const h=w.hero,a=w.royal,king=realm(w),s=local(w),o=a.office;
  if(!h.alive||h.legalStatus==="wanted"||w.justice.custody||h.shift||h.adventure.encounter)return "Государственные дела недоступны";
  if(s.id!==king.capital||!atPalace(w))return "Посетите замок столицы королевства";
  if(k==="claimCrown"){if(o||w.governance.office||w.regional.office)return "Сначала сложите текущие полномочия";if(w.regional.completed<1||a.credits[king.id]<3)return "Нужны завершённый областной мандат и три областных решения";if(h.reputation<6||(h.skills.literacy||0)<3||h.politics.influence<5)return "Нужны репутация 6, грамотность 3, влияние 5";if(towns(w,king).reduce((n,s)=>n+s.grievances.crown,0)/towns(w,king).length>=65)return "Совет не поддерживает коронацию";if(h.politics.lastAction===w.day)return "Действие уже совершено";return "";}
  if(!o||o.kingdom!==king.id)return "Нет королевских полномочий";
  if(k==="abdicate")return "";
  if(o.lastAction===w.day||h.politics.lastAction===w.day)return "Один королевский указ в день";
  if(k==="royalTax")return !Number.isInteger(target)||target<5||target>20||Math.abs(target-king.taxRate)!==1?"Налог изменяется на 1 пункт, от 5 до 20%":"";
  if(k==="royalLaw")return !laws.includes(target)||target===king.law?"Выберите другой закон":king.treasury<115?"Не хватает казны":"";
  if(k==="royalGrant"){const p=w.provinces.find(p=>p.id===target);return !p||p.kingdom!==king.id?"Область вне королевства":king.treasury<130?"Не хватает казны с учётом резерва":"";}
  if(k==="royalRelief"){const t=w.settlements.find(t=>t.id===target);return !t||realm(w,t).id!==king.id?"Поселение вне королевства":king.treasury<120||t.stocks.bread<10?"Не хватает средств или хлеба":"";}
  if(k==="royalShift")return h.lastWorked===w.day||w.phase>=2||h.vitals.fatigue>55||h.vitals.health<40?"Нужна свободная смена":king.treasury<108?"Не хватает казны":"";
  return "Неизвестный указ";
 }
 function requireAction(w,k,t){validate(w);const why=reason(w,k,t);if(why)fail(why);}
 function mark(w){w.royal.office.lastAction=w.hero.politics.lastAction=w.day;}
 function claimCrown(w){requireAction(w,"claimCrown");const n=clone(w),k=realm(n),a=n.royal,id=rep(k),previous=k.ruler;if(!n.people.some(p=>p.id===id))n.people.push({id,name:n.hero.name,title:"Король",scope:k.id,ambition:0,piety:0,trust:60,alive:true});k.ruler=id;a.terms.push({kingdom:k.id,authority:id,start:n.day,end:null});a.office={kingdom:k.id,previous,term:a.terms.length-1,lastAction:n.day,legitimacy:60};a.reigns++;mark(n);note(n,k,"Совет признал героя королём");validate(n);return n;}
 function abdicate(w){requireAction(w,"abdicate");const n=clone(w);close(n,"Добровольное отречение");n.hero.politics.lastAction=n.day;validate(n);return n;}
 function royalTax(w,value){requireAction(w,"royalTax",value);const n=clone(w),k=realm(n),delta=value-k.taxRate;k.taxRate=value;for(const s of towns(n,k))s.grievances.crown=clamp(s.grievances.crown+delta*3);n.royal.office.legitimacy=clamp(n.royal.office.legitimacy-delta*2);mark(n);note(n,k,"Налог: "+value+"%");validate(n);return n;}
 function royalLaw(w,law){requireAction(w,"royalLaw",law);const n=clone(w),k=realm(n),s=local(n);k.treasury-=15;s.household+=15;n.royal.spent+=15;k.law=law;const delta=law==="городские вольности"?-4:law==="сословный совет"?-2:3;for(const t of towns(n,k)){t.grievances.crown=clamp(t.grievances.crown+delta);if(law==="сословный совет")t.grievances.nobility=clamp(t.grievances.nobility-3);if(law==="королевский указ")t.unrest=clamp(t.unrest-2);}mark(n);note(n,k,"Закон: "+law,15);validate(n);return n;}
 function royalGrant(w,id){requireAction(w,"royalGrant",id);const n=clone(w),k=realm(n),p=n.provinces.find(p=>p.id===id);k.treasury-=30;p.treasury+=30;n.royal.spent+=30;for(const t of towns(n,k).filter(t=>t.province===id))t.grievances.nobility=clamp(t.grievances.nobility-3);mark(n);note(n,k,"Дотация области "+p.name,30);validate(n);return n;}
 function royalRelief(w,id){requireAction(w,"royalRelief",id);const n=clone(w),k=realm(n),t=n.settlements.find(t=>t.id===id);k.treasury-=20;t.household+=20;t.stocks.bread-=10;n.account.goods.bread.consumed+=10;n.royal.spent+=20;for(const p of B.settlementResidents(n,id).filter(p=>p.role==="adult").sort((a,b)=>b.hunger-a.hunger||a.id.localeCompare(b.id)).slice(0,10))p.hunger=clamp(p.hunger-10);t.grievances.crown=clamp(t.grievances.crown-6);n.royal.office.legitimacy=clamp(n.royal.office.legitimacy+3);mark(n);note(n,k,"Помощь "+t.name,20);validate(n);return n;}
 function royalShift(w){requireAction(w,"royalShift");const n=clone(w),k=realm(n),h=n.hero;k.treasury-=8;h.gold+=8;n.royal.wages+=8;n.royal.spent+=8;h.lastWorked=n.day;h.vitals.fatigue=clamp(h.vitals.fatigue+18);h.skills.law=(h.skills.law||0)+1;n.phase=2;mark(n);note(n,k,"Королевский приём",8);validate(n);return n;}
 function fromBattle(raw){const w=B.fromBattle(raw);if(!w.royal)fail("Королевская карьера потеряна");w.version=21;return normalize(w,w.day);}
 const officeReason=(w,k)=>k==="appoint"&&w.royal.office?"Сначала отрекитесь от короны":B.officeReason(w,k),regionReason=(w,k,...args)=>k==="appointRegion"&&w.royal.office?"Сначала отрекитесь от короны":B.regionReason(w,k,...args);
 const api={...B,version:21,generate:seed=>migrate(B.generate(seed)),validate,encode,decode,advance,nextPhase:w=>w.phase===3?advance(w):base(w,"nextPhase",[]),fromBattle,officeReason,regionReason,royalReason:reason,royalLaws:laws,regionCommands:[...B.regionCommands,...commands],claimCrown,abdicate,royalTax,royalLaw,royalGrant,royalRelief,royalShift};
 for(const k of ["travel","trade","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill","appoint","resignOffice","decree","administration",...B.regionCommands])api[k]=(w,...args)=>base(w,k,args);
 return Object.freeze(api);
}
const HCCrown=createCrown(typeof module!=='undefined'&&module.exports?require('./world35.js'):HCDelegation,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation);
if(typeof module!=='undefined'&&module.exports)module.exports=HCCrown;
