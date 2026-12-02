// HOLLOW CROWN 0.32 — named garrisons and military service.
function createMilitary(B,N,M){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),unit=(w,id)=>w.military.garrisons.find(g=>g.settlement===id);
 const ranks=["Новобранец","Стражник","Десятник","Сержант"];
 const rank=s=>s.patrols>=4&&s.points>=20?3:s.patrols>=1&&s.points>=10?2:s.points>=3?1:0;
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 const cap=s=>s.type==="деревня"?2:s.type==="город"?4:6;
 function validate(w){if(w?.version!==17)fail("Неподдерживаемая версия хроники");B.validate({...w,version:16});const m=w.military;if(!m||!Array.isArray(m.garrisons)||!Array.isArray(m.history)||m.history.length>40||!ok(m.wages)||!ok(m.rations)||!ok(m.tools)||!ok(m.recruits)||!ok(m.departures))fail("Неверная военная система");
 const seen=new Set(),soldiers=new Set();for(const g of m.garrisons){const s=w.settlements.find(s=>s.id===g.settlement);if(!s||seen.has(s.id)||!Array.isArray(g.roster)||g.roster.length>cap(s)||!ok(g.ready)||g.ready>g.roster.length||!ok(g.paid)||!ok(g.rations)||!ok(g.missed))fail("Неверный гарнизон");seen.add(s.id);for(const r of g.roster){const p=w.residents.find(p=>p.id===r.resident);if(!p||!p.alive||p.role!=="adult"||p.job!=="guard"||p.settlement!==s.id||soldiers.has(p.id)||!ok(r.joined)||r.joined>w.day||!ok(r.missed)||r.missed>2||!ok(r.duties))fail("Неверный солдат");soldiers.add(p.id);}}if(seen.size!==w.settlements.length)fail("Нет гарнизона");
 const a=w.hero.service;if(a!==null&&(!a||!seen.has(a.settlement)||!ok(a.joined)||a.joined>w.day||!ok(a.points)||!ok(a.patrols)||!ok(a.drills)||!ok(a.guards)||a.points!==a.drills+a.guards+2*a.patrols||!Number.isInteger(a.lastDuty)||a.lastDuty< -1||a.lastDuty>w.day||a.rank!==rank(a)))fail("Неверная военная карьера");
 return true;}
 function migrate(old){if(old.version===17){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=17;w.hero.service=null;w.military={garrisons:w.settlements.map(s=>({settlement:s.id,roster:[],ready:0,paid:0,rations:0,missed:0})),history:[],wages:0,rations:0,tools:0,recruits:0,departures:0};validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function consume(w,s,g,q){s.stocks[g]-=q;(w.account.goods[g]||w.materialLedger[g]).consumed+=q;}
 function notice(w,s,text){w.military.history.push({day:w.day,settlement:s.id,text});if(w.military.history.length>40)w.military.history.shift();}
 function tick(w){const m=w.military,people=new Map(w.residents.map(p=>[p.id,p])),families=new Map(w.households.map(h=>[h.id,h]));for(const s of w.settlements){const g=unit(w,s.id);g.ready=0;const kept=[];
 for(const r of g.roster){const p=people.get(r.resident);if(!p?.alive||p.job!=="guard"||p.role!=="adult"){m.departures++;continue;}
 const h=families.get(p.household),maintenance=w.day%M.maintenanceInterval===0;
 if(!p.lastStrike&&p.health>=M.npcHealthMin&&s.treasury>=M.npcWage&&s.stocks.bread>=M.npcRation&&(!maintenance||s.stocks.tools>=M.maintenanceTools)){s.treasury-=M.npcWage;s.household+=M.npcWage;h.gold+=M.npcWage;p.earned+=M.npcWage;p.worked++;if(p.worked%M.skillInterval===0)p.skill++;consume(w,s,"bread",M.npcRation);if(maintenance){consume(w,s,"tools",M.maintenanceTools);m.tools+=M.maintenanceTools;}m.wages+=M.npcWage;m.rations+=M.npcRation;g.paid+=M.npcWage;g.rations+=M.npcRation;r.missed=0;r.duties++;g.ready++;kept.push(r);}
 else {r.missed++;g.missed++;if(r.missed<3)kept.push(r);else{m.departures++;notice(w,s,p.name+": покинул службу из-за нехватки снабжения");}}}
 g.roster=kept;
 if(g.ready)s.unrest=Math.max(0,s.unrest-Math.min(M.unrestReductionMax,g.ready));
 if(w.day%M.recruitInterval===0&&g.roster.length<cap(s)&&s.treasury>=M.recruitTreasuryMin&&s.stocks.tools>=M.recruitTools&&s.stocks.bread>=M.recruitBreadMin){const p=w.residents.find(p=>p.settlement===s.id&&p.alive&&p.role==="adult"&&p.job==="guard"&&p.health>=M.recruitHealthMin&&!p.lastStrike&&!g.roster.some(r=>r.resident===p.id));if(p){consume(w,s,"tools",M.recruitTools);m.tools+=M.recruitTools;g.roster.push({resident:p.id,joined:w.day,missed:0,duties:0});m.recruits++;notice(w,s,p.name+": принят в гарнизон");}}
 }}
 function duty(n,kind){const a=n.hero.service;if(!a||a.settlement!==n.hero.location||a.lastDuty===n.day)return;const old=a.rank;if(kind==="patrol"){a.patrols++;a.points+=2;}else if(kind==="guard"){a.guards++;a.points++;}else{a.drills++;a.points++;}a.lastDuty=n.day;a.rank=rank(a);if(a.rank>old)event(n,"Воинское звание: "+ranks[a.rank]);}
 function baseAction(w,k,args){validate(w);const n=B[k]({...w,version:16},...args);n.version=17;if(n.day>w.day)tick(n);if(k==="finishShift"&&w.hero.shift?.job==="guard")duty(n,"guard");if(["fight","checkpointRealtime"].includes(k)&&n.hero.adventure.patrols>w.hero.adventure.patrols)duty(n,"patrol");validate(n);return n;}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=w;for(let i=0;i<days;i++){n=baseAction(n,"advance",[1]);if(!n.hero.alive)break;}return n;}
 function nextPhase(w){return w.phase===3?advance(w):baseAction(w,"nextPhase",[]);}
 function atHall(w){if(w.hero.room)return false;const b=B.district(w,w.hero.location).buildings.find(b=>b.type==="hall"||b.type==="elder");if(!b)return false;const p=N.entrance(b),h=w.hero.scene;return Math.abs(p.x-h.x)+Math.abs(p.y-h.y)<=6;}
 function serviceReason(w,action){const h=w.hero,a=h.service,s=local(w);if(!h.alive||h.adventure.encounter||h.shift||w.justice.custody||h.legalStatus==="wanted")return "Служба недоступна";if(!atHall(w))return "Подойдите к ратуше или старосте";if(action==="enlist")return a?"Вы уже на службе":h.vitals.health<60?"Требуется здоровье 60":"";
 if(!a||a.settlement!==s.id)return "Нужна служба в этом поселении";if(action==="resign")return "";
 if(action!=="drill")return "Неизвестное действие";if(w.phase>=2||h.lastWorked===w.day||a.lastDuty===w.day||h.vitals.fatigue>55||h.vitals.health<40)return "Нужна свободная смена и силы";if(s.treasury<M.heroBaseWage+a.rank||s.stocks.bread<M.heroRation)return "Нет жалованья или пайка";return "";}
 function enlist(w){validate(w);const why=serviceReason(w,"enlist");if(why)fail(why);const n=clone(w);n.hero.service={settlement:n.hero.location,joined:n.day,points:0,patrols:0,drills:0,guards:0,lastDuty:-1,rank:0};event(n,"Герой принят на службу");validate(n);return n;}
 function resign(w){validate(w);const why=serviceReason(w,"resign");if(why)fail(why);const n=clone(w);n.hero.service=null;event(n,"Герой завершил военную службу");validate(n);return n;}
 function drill(w){validate(w);const why=serviceReason(w,"drill");if(why)fail(why);const n=clone(w),s=local(n),h=n.hero,q=M.heroBaseWage+h.service.rank;s.treasury-=q;h.gold+=q;consume(n,s,"bread",M.heroRation);n.military.wages+=q;n.military.rations+=M.heroRation;h.skills.melee=(h.skills.melee||0)+1;h.vitals.fatigue=Math.min(100,h.vitals.fatigue+M.heroDrillFatigue);h.lastWorked=n.day;n.phase=2;duty(n,"drill");event(n,"Учебная смена: "+q+" монет");validate(n);return n;}
 const api={...B,version:17,ranks,unit,generate,encode,decode,validate,advance,nextPhase,serviceReason,enlist,resign,drill};
 for(const k of ["travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","commissionQuality","takeLoot","discardLoot","sellGear","patrol","fight","beginRealtime","checkpointRealtime"])api[k]=(w,...args)=>baseAction(w,k,args);
 return Object.freeze(api);
}
const HCMilitary=createMilitary(typeof module!=='undefined'&&module.exports?require('./world30.js'):HCAdventure,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,(typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance).military);
if(typeof module!=='undefined'&&module.exports)module.exports=HCMilitary;
