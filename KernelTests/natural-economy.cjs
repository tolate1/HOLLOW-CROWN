// Natural action-level benchmark of the actual schema-23 game, no fixture edits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('../world38.js'),N=require('../district18.js');
const seeds=Array.from({length:12},(_,i)=>'natural-economy-v1-'+String(i+1).padStart(2,'0'));
const horizon=Number(process.env.HC_ECONOMY_HORIZON||10), sustain=process.env.HC_ECONOMY_SUSTAIN==='1', results=[],adaptive=process.env.HC_ECONOMY_POLICY==='adaptive';
assert(Number.isInteger(horizon)&&horizon>=1&&horizon<=180,'valid benchmark horizon');
let assertions=0;
function check(v,label){assert.ok(v,label);assertions++;}
function status(w){
 const h=w.hero;
 return {day:w.day,phase:w.phase,gold:h.gold,hunger:h.vitals.hunger,fatigue:h.vitals.fatigue,health:h.vitals.health,alive:h.alive,wood:h.cargo.wood,weapon:h.gear.equipped.weapon,shift:h.shift?.job??null,location:h.location,legal:h.legalStatus};
}
function run(seed){
 let w=E.generate(seed);if(['3','4','5'].includes(process.env.HC_LAYOUT)){w.districtLayout=Number(process.env.HC_LAYOUT);E.validate(w);}
 const start=status(w),trace=[],blocked={},spend={foodAndRest:0,materials:0,craft:0},income={work:0},steps={route:0,commands:0},firstArmedDay=start.weapon?0:null;
 let armedDay=firstArmedDay,shifts=0,reason=null,legalDays=0;const jobsDone={};
 const origin=w.hero.originId;
 function note(reason){blocked[reason]=(blocked[reason]||0)+1;}
 function validate(){check(E.validate(w),'world invariant '+seed);check(w.version===23,'schema');}
 function act(method,...args){
  const before=E.encode(w),old=status(w);
  let next;
  try { next=E[method](w,...args); }
  catch(e){
   check(E.encode(w)===before,'rejection mutated state '+method);
   note(method+': '+e.message);trace.push({action:method,args,rejected:e.message,before:old});
   return false;
  }
  check(E.encode(w)===before,'command mutated source '+method);
  w=next;steps.commands++;validate();
  trace.push({action:method,args,before:old,after:status(w)});
  return true;
 }
 function walk(point){
  if(w.justice.custody){note('movement restricted');return false;}
  const indoor=!!w.hero.room;
  const route=N.route(indoor?E.layout(w,w.hero.room.building):E.district(w,w.hero.location),w.hero.room||w.hero.scene,point);
  if(!route){note('no route');return false;}
  for(const p of route){check((indoor?E.recordInteriorStep:E.recordStep)(w,p),'legal route step');steps.route++;}
  validate();return true;
 }
 function leaveRoom(){return !w.hero.room||(walk(E.layout(w,w.hero.room.building).exit)&&act('leave'));}
 function tryStaff(){
  if(!leaveRoom())return false;
  if(w.hero.gear.equipped.weapon)return true;
  if(w.hero.gear.items.some(i=>i.id==='staff'&&i.condition>0))return act('equip','staff');
  if(w.hero.legalStatus==='wanted'){note('staff: legal status');return false;}
  const town=w.settlements.find(s=>s.id===w.hero.location);
  const recipe=E.catalog.staff;
  const missing=Math.max(0,recipe.materials.wood-w.hero.cargo.wood);
  const cost=missing*E.price(town,'wood')+recipe.fee;
  if(w.hero.gold<cost||town.stocks.wood<missing){note('staff: money or wood');return false;}
  if(w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20||w.phase>=2||w.hero.lastWorked===w.day){note('staff: time or recovery');return false;}
  if(missing){
   const market=E.district(w,w.hero.location).buildings.find(b=>b.type==='market');
   if(market&&!walk(N.entrance(market)))return false;
   const gold=w.hero.gold;if(!act('trade','wood',missing,'buy'))return false;spend.materials+=gold-w.hero.gold;
  }
  // Existing workshop eligibility recognizes guild, market or elder.
  for(const b of E.district(w,w.hero.location).buildings.filter(b=>['guild','market','elder'].includes(b.type))){
   if(!walk(N.entrance(b)))continue;
   const why=E.equipmentReason(w,'staff');
   if(why){note('staff: '+why);continue;}
   const gold=w.hero.gold;if(!act('commission','staff'))return false;spend.craft+=gold-w.hero.gold;
   return act('equip','staff');
  }
  return false;
 }
 function work(){
  const offers=E.offers(w);
  const candidates=adaptive?offers.filter(j=>j.active&&!j.reason).sort((a,b)=>b.wage-a.wage||Number(!!E.activeJobs[a.id].inside)-Number(!!E.activeJobs[b.id].inside)||a.id.localeCompare(b.id)):offers.filter(j=>j.id==='cleaner'&&!j.reason);
  if(!candidates.length){note('no available active shift');return false;}
  for(const job of candidates){
   if(!leaveRoom())return false;
   const site=E.site(w,job.id),inside=!!E.activeJobs[job.id].inside;
   if(!site||!walk(N.entrance(site)))continue;
   if(inside&&(!act('enter',site.id)||!walk(E.layout(w,site.id).stations[0].approach))){leaveRoom();continue;}
   if(!act('startShift',job.id)){leaveRoom();continue;}
   let ok=true;
   for(let i=0;i<3;i++){
    const task=E.currentTask(w);
    if(!task||!walk(task)||!act('perform','quick')){ok=false;break;}
   }
   if(!ok||!walk(inside?E.layout(w,site.id).stations[0].approach:N.entrance(site))){
    if(w.hero.shift)act('cancelShift');leaveRoom();return false;
   }
   const gold=w.hero.gold;
   if(!act('finishShift')){if(w.hero.shift)act('cancelShift');leaveRoom();return false;}
   shifts++;jobsDone[job.id]=(jobsDone[job.id]||0)+1;income.work+=w.hero.gold-gold;
   leaveRoom();return true;
  }
  return false;
 }
 function recoverLaw(){
  if(w.hero.legalStatus!=='wanted')return;
  const town=w.settlements.find(s=>s.id===w.hero.location),king=w.provinces.find(p=>p.id===town.province).kingdom;
  const c=w.hero.knowledge.cases.find(c=>!c.paid&&c.kingdom===king);
  if(!c){note('law: no local case');return;}
  if(w.hero.gold>=c.fine)act('settle',c.id);
  else act('surrender',c.id);
 }
 validate();
 for(let i=0;i<horizon&&w.hero.alive&&(sustain||!w.hero.gear.equipped.weapon);i++){
  if(w.hero.adventure.encounter||(!adaptive&&w.justice.custody)){reason='encounter or custody';break;}
  if(adaptive&&w.justice.custody){legalDays++;if(!act('advance',1)){reason='custody advance rejected';break;}continue;}
  if(adaptive&&w.hero.legalStatus==='wanted'){recoverLaw();if(w.justice.custody){legalDays++;if(!act('advance',1)){reason='custody advance rejected';break;}continue;}}
  if(w.hero.vitals.fatigue>=25&&w.hero.vitals.lastRest!==w.day){
   const gold=w.hero.gold;act('rest','street');spend.foodAndRest+=Math.max(0,gold-w.hero.gold);
  }
  if(!w.hero.gear.equipped.weapon&&tryStaff()){if(armedDay===null)armedDay=w.day;if(!sustain)break;}
  work();
  const gold=w.hero.gold;
  if(!act('advance',1)){reason='advance rejected';break;}
  spend.foodAndRest+=Math.max(0,gold-w.hero.gold);
 }
 validate();check(E.encode(E.decode(E.encode(w)))===E.encode(w),'final save roundtrip');
 const end=status(w);
 if(armedDay===null&&end.weapon)armedDay=end.day;
 const outcome=firstArmedDay!==null?'already-armed':armedDay!==null?'armed':!end.alive?'dead':reason?'blocked':'not-armed-within-horizon';
 const survivalOutcome=!end.alive?'dead':reason?'blocked':'alive';
 return {seed,origin,start,end,outcome,survivalOutcome,armedDay,shifts,jobsDone,legalDays,steps,income,spend,blocked,reason,trace};
}
for(const seed of seeds){const result=run(seed);results.push(result);console.log(JSON.stringify({...result,trace:undefined}));}
const counts={};for(const r of results)counts[r.outcome]=(counts[r.outcome]||0)+1;
const eligible=results.filter(r=>r.outcome!=='already-armed');
const armed=eligible.filter(r=>r.outcome==='armed');
const report={schema:23,layout:Number(process.env.HC_LAYOUT||2),policy:adaptive?'highest wage available active shifts, legal settlement or custody, free rest, lawful staff; no direct state edits':'cleaner quick shifts, free street rest, buy wood then commission staff; no direct state edits',horizon,sustain,survival:results.reduce((a,r)=>(a[r.survivalOutcome]=(a[r.survivalOutcome]||0)+1,a),{}),seeds:seeds.length,assertions,counts,unarmedStarts:eligible.length,armedFromUnarmed:armed.length,meanDaysToWeapon:armed.length?armed.reduce((s,r)=>s+r.armedDay,0)/armed.length:null,shifts:results.reduce((s,r)=>s+r.shifts,0),results};
const dest=process.argv[2]||'balance-qa/natural-economy.json';
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,results:undefined}));
// A poor gameplay outcome is an observation, not an invariant success or a CI infrastructure failure.
check(results.length===seeds.length,'all seeds represented');
