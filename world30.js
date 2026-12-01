// HOLLOW CROWN 0.30a — shared adventurer state, equipment, tactical encounters and terminal runs.
function createAdventure(B,N,config){
 const C=config.combat,EN=C.encounters,T=C.tactical,F=C.craft,L=C.loot,V=config.livelihood;
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const equipmentNames={old_sword:"Старый меч",staff:"Деревянный посох",sword:"Кованый меч",armor:"Кольчуга",shield:"Деревянный щит",dagger:"Кинжал",axe:"Боевой топор",buckler:"Малый щит"};
 const catalog=Object.fromEntries(Object.keys(equipmentNames).map(id=>[id,{name:equipmentNames[id],...C.equipment[id]}]));
 const local=w=>w.settlements.find(s=>s.id===w.hero.location);
 function hash(...args){let h=2166136261;for(const c of JSON.stringify(args))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function event(w,text){w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();}
 function item(w,id){return w.hero.gear.items.find(i=>i.id===id);}
 function equipped(w,slot){const id=w.hero.gear.equipped[slot],i=item(w,id);if(!i||!i.condition)return null;const d=catalog[id],q=i.quality||0;return {...d,...(d.power?{power:d.power+q*C.quality.powerPerRank}:{defense:d.defense+q*C.quality.defensePerRank}),quality:q};}
 function near(a,b){return !!a&&!!b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=6;}
 function facility(w,types){const d=B.district(w,w.hero.location);return d.buildings.find(b=>types.includes(b.type)&&((w.hero.room?.building===b.id&&B.available(w).some(s=>s.id==="station:0"))||(!w.hero.room&&near(w.hero.scene,N.entrance(b)))));}
 function validate(w){
 if(w?.version!==16)fail("Неподдерживаемая версия хроники");const h=w.hero,a=h?.adventure,g=h?.gear;
 if(!a||!["active","dead"].includes(a.status)||!ok(a.wins)||!ok(a.losses)||!ok(a.escaped)||!ok(a.patrols)||a.patrols>a.wins||!ok(a.rewards)||!ok(a.turns)||!Array.isArray(a.log)||a.log.length>12||!a.log.every(x=>typeof x==="string"))fail("Неверная история приключения");
 const dead=a.status==="dead";if(h.alive!==!dead||(dead?(h.vitals.health!==0||!["combat","starvation","exhaustion"].includes(a.cause)||!ok(a.endedDay)||a.endedDay!==w.day||a.encounter!==null||h.shift!==null):(h.vitals.health<1||a.cause!==null||a.endedDay!==null)))fail("Несогласованное состояние героя");
 B.validate({...w,version:15,hero:dead?{...h,vitals:{...h.vitals,health:1}}:h});
 if(!g||!Array.isArray(g.items)||g.items.length>capacity||!g.equipped||(g.loot!=null&&!validItem(g.loot,w)))fail("Неверная экипировка");const ids=new Set();
 for(const i of g.items){if(!validItem(i,w)||ids.has(i.id))fail("Неверный предмет");ids.add(i.id);}
 for(const slot of ["weapon","armor","shield"]){const id=g.equipped[slot];if(id!==null&&(!ids.has(id)||catalog[id].slot!==slot))fail("Неверный слот экипировки");}
 const e=a.encounter;if(e!==null){if(!e||!["road","patrol","spar"].includes(e.kind)||e.settlement!==h.location||e.day!==w.day||!ok(e.hp)||e.hp<1||!ok(e.maxHP)||e.maxHP<24||e.maxHP>48||e.hp>e.maxHP||!ok(e.power)||e.power<5||e.power>10||!ok(e.distance)||e.distance<1||e.distance>4||!ok(e.turn)||h.shift||h.room||w.justice.custody||(Object.hasOwn(e,"realtime")&&!validRealtime(w,e)))fail("Неверное сражение");}
 return true;
 }
 function migrate(old){if(old.version===16){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=16;const h=w.hero,armed=h.inventory.includes("старый меч");h.inventory=h.inventory.filter(x=>x!=="старый меч");h.alive=true;h.gear={items:armed?[{id:"old_sword",condition:55}]:[],equipped:{weapon:armed?"old_sword":null,armor:null,shield:null}};h.adventure={status:"active",cause:null,endedDay:null,encounter:null,wins:0,losses:0,escaped:0,patrols:0,rewards:0,turns:0,log:[]};validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function free(w){if(w.hero.adventure.status!=="active")fail("Забег завершён");if(w.hero.adventure.encounter)fail("Сначала завершите столкновение");}
 function baseAction(w,k,args){validate(w);free(w);const n=B[k]({...w,version:15},...args);n.version=16;validate(n);return n;}
 function equip(w,id){validate(w);free(w);const n=clone(w),i=item(n,id);if(n.hero.shift||!i||i.condition===0)fail("Предмет недоступен");n.hero.gear.equipped[catalog[id].slot]=id;validate(n);return n;}
 function unequip(w,slot){validate(w);free(w);if(!["weapon","armor","shield"].includes(slot)||w.hero.shift)fail("Слот недоступен");const n=clone(w);n.hero.gear.equipped[slot]=null;validate(n);return n;}
 function materials(w,c){return Object.entries(c).every(([g,q])=>w.hero.cargo[g]>=q);}
 function consume(w,c){for(const [g,q] of Object.entries(c)){w.hero.cargo[g]-=q;(w.account.goods[g]||w.materialLedger[g]).consumed+=q;}}
 function workshop(w,id,repair=false){const d=catalog[id];return facility(w,id==="staff"?["guild","market","elder"]:["guild"]);}
 function equipmentReason(w,id,repair=false){const h=w.hero,d=catalog[id],i=item(w,id);if(!d)return "Нет предмета";if(h.adventure.status!=="active"||h.adventure.encounter||h.shift||w.justice.custody)return "Недоступно сейчас";if(repair?(!i||i.condition>=100):(!d.materials||!!i||h.gear.items.length>=capacity))return "Недоступно";if(!workshop(w,id,repair))return "Подойдите к мастеру";if(h.legalStatus==="wanted")return "Требуется легальный статус";if(h.lastWorked===w.day||h.vitals.fatigue>=F.craftFatigueLimit||h.vitals.health<=F.craftHealthMinExclusive||w.phase>=2)return "Нужна свободная смена утром или днём";if(h.gold<(repair?F.repairFee:d.fee)||!materials(w,repair?{tools:F.repairTools}:d.materials))return "Нужны деньги и материалы";return "";}
 function commission(w,id){validate(w);const why=equipmentReason(w,id);if(why)fail(why);const n=clone(w),d=catalog[id],s=local(n);consume(n,d.materials);n.hero.gold-=d.fee;s.household+=d.fee;n.hero.gear.items.push({id,condition:100});n.hero.lastWorked=n.day;n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+F.commissionFatigue);n.phase=2;event(n,"Получено снаряжение: "+d.name);validate(n);return n;}
 function repair(w,id){validate(w);const why=equipmentReason(w,id,true);if(why)fail(why);const n=clone(w);consume(n,{tools:F.repairTools});n.hero.gold-=F.repairFee;local(n).household+=F.repairFee;item(n,id).condition=100;n.hero.lastWorked=n.day;n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+F.repairFatigue);n.phase=2;event(n,"Отремонтировано: "+catalog[id].name);validate(n);return n;}
 function finishRun(w,cause){const h=w.hero,a=h.adventure;h.alive=false;h.vitals.health=0;a.status="dead";a.cause=cause;a.endedDay=w.day;a.encounter=null;if(h.shift){h.shift=null;h.workRecord.cancelled++;}event(w,"Забег завершён: "+({combat:"погиб в бою",starvation:"голод",exhaustion:"истощение"}[cause]));}
 function survival(w,n){const v=n.hero.vitals,prev=w.hero.vitals.health;if(v.health===1){const hunger=v.hunger>=V.starvationAt?V.starvationDamage:0,fatigue=v.fatigue>=V.exhaustionAt?V.exhaustionDamage:0;if(prev<=hunger+fatigue)finishRun(n,hunger?"starvation":"exhaustion");}}
 function advance(w,days=1){validate(w);free(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){const old=n;n=B.advance({...n,version:15},1);n.version=16;survival(old,n);if(!n.hero.alive)break;}validate(n);return n;}
 function nextPhase(w){validate(w);free(w);return w.phase===3?advance(w):baseAction(w,"nextPhase",[]);}
 function openEncounter(w,kind){const s=local(w),a=w.hero.adventure,hp=kind==="spar"?EN.baseHp:EN.baseHp+Math.min(EN.hpBonusMax,Math.floor(s.unrest/EN.hpUnrestDivisor)),power=kind==="spar"?EN.basePower:EN.basePower+Math.min(EN.powerBonusMax,Math.floor(s.unrest/EN.powerUnrestDivisor));a.encounter={kind,settlement:s.id,day:w.day,hp,maxHP:hp,power,distance:3,turn:0};a.log=[kind==="spar"?"Учебный поединок":kind==="patrol"?"Опасность на патруле":"Опасность на дороге"];event(w,a.log[0]);}
 function travel(w,id){validate(w);free(w);const n=B.travel({...w,version:15},id);n.version=16;survival(w,n);if(n.hero.alive&&hash(n.seed,w.hero.location,id,n.day,"road")%100<Math.min(EN.roadChanceMax,EN.roadChanceBase+Math.floor(local(n).unrest/EN.roadUnrestDivisor)))openEncounter(n,"road");validate(n);return n;}
 function patrolReason(w,kind){const h=w.hero,s=local(w);if(!["spar","patrol"].includes(kind)||h.adventure.status!=="active"||h.adventure.encounter||h.room||h.shift||w.justice.custody||h.legalStatus==="wanted")return "Недоступно";if(!facility(w,["hall","elder"]))return "Подойдите к ратуше или старосте";if(h.lastWorked===w.day||w.phase>=2||h.vitals.fatigue>EN.patrolFatigueMax||h.vitals.health<=EN.patrolHealthMinExclusive)return "Нужна свободная смена и силы";if(kind==="patrol"&&(s.unrest<EN.patrolUnrestMin||s.treasury<EN.patrolReward))return "Нет опасного патруля или средств";return "";}
 function patrol(w,kind){validate(w);const why=patrolReason(w,kind);if(why)fail(why);const n=clone(w);n.hero.lastWorked=n.day;openEncounter(n,kind);validate(n);return n;}
 function wear(w,slot,q){const i=item(w,w.hero.gear.equipped[slot]);if(i)i.condition=Math.max(0,i.condition-q);}
 function addLog(a,text){a.log.push(text);if(a.log.length>12)a.log.shift();}
 function resolve(w,result){const h=w.hero,a=h.adventure,e=a.encounter;a.encounter=null;if(e.kind!=="road")w.phase=2;
 if(result==="win"){a.wins++;h.skills.melee=(h.skills.melee||0)+1;if(e.kind==="patrol"){const s=local(w),q=Math.min(EN.patrolReward,s.treasury);s.treasury-=q;h.gold+=q;a.patrols++;a.rewards+=q;s.unrest=Math.max(0,s.unrest-EN.patrolUnrestReduction);}lootOnWin(w,e);addLog(a,"Победа");event(w,"Столкновение завершено победой");}
 else if(result==="flee"){a.escaped++;addLog(a,"Герой отступил");event(w,"Герой избежал боя");}
 else {a.losses++;addLog(a,"Поражение");if(e.kind==="spar"){h.vitals.health=1;event(w,"Учебный бой завершён поражением");}else finishRun(w,"combat");}}
 function fight(w,move){validate(w);const e=w.hero.adventure.encounter;if(!e||e.realtime||!["approach","attack","guard","withdraw","flee"].includes(move))fail("Нет такого боевого действия");if(move==="attack"&&e.distance!==1)fail("Враг вне досягаемости");if(move==="flee"&&e.distance<3)fail("Сначала отойдите");if(move==="approach"&&e.distance===1)fail("Противник уже рядом");if(move==="withdraw"&&w.hero.vitals.fatigue>=T.withdrawBlockedAt)fail("Не хватает сил для рывка");
 const n=clone(w),h=n.hero,a=h.adventure,q=a.encounter,v=h.vitals;q.turn++;a.turns++;
 if(move==="flee"){v.fatigue=clamp(v.fatigue+T.fleeFatigue);resolve(n,"flee");validate(n);return n;}
 if(move==="approach")q.distance=Math.max(1,q.distance-1);
 if(move==="withdraw")q.distance=Math.min(4,q.distance+2);
 if(move==="attack"){const weapon=equipped(n,"weapon"),damage=Math.max(C.damage.minimum,(weapon?.power||C.damage.unarmed)+Math.min(C.damage.skillBonusMax,Math.floor((h.skills.melee||0)/C.damage.skillDivisor))-(v.fatigue>=C.damage.tiredAt?C.damage.tiredPenalty:0));q.hp=Math.max(0,q.hp-damage);if(weapon)wear(n,"weapon",C.wear.weapon);addLog(a,"Удар героя: "+damage);}
 v.fatigue=clamp(v.fatigue+(move==="guard"?T.guardFatigue:move==="attack"?T.attackFatigue:move==="withdraw"?T.withdrawFatigue:T.approachFatigue));
 if(!q.hp){resolve(n,"win");validate(n);return n;}
 if(q.distance>1){q.distance--;addLog(a,"Противник приближается");}
 else {const armor=equipped(n,"armor"),shield=equipped(n,"shield"),damage=Math.max(1,q.power-(armor?.defense||0)-(move==="guard"?T.guardDefense+(shield?.defense||0):0));v.health=Math.max(0,v.health-damage);if(armor)wear(n,"armor",C.wear.armor);if(move==="guard"&&shield)wear(n,"shield",C.wear.tacticalShield);addLog(a,"Получено урона: "+damage);if(v.health===0)resolve(n,"loss");}
 validate(n);return n;
 }

 function validCheckpoint(c){return !!c&&["x","y","enemyX","enemyY"].every(k=>Number.isFinite(c[k]))&&c.x>=-300&&c.x<=600&&c.enemyX>=-300&&c.enemyX<=600&&c.y>=-300&&c.y<=500&&c.enemyY>=-300&&c.enemyY<=500&&["hp","enemyHP","swings","hits","dodges","received"].every(k=>ok(c[k]))&&c.hp<=100&&c.enemyHP<=48&&c.hits<=c.swings&&c.swings<=100000&&c.dodges<=100000&&c.received<=100000;}
 function validRealtime(w,e){const r=e.realtime;if(!r||typeof r.id!=="string"||!/^[a-zA-Z0-9_-]{8,80}$/.test(r.id)||!Object.hasOwn(r,"checkpoint"))return false;const c=r.checkpoint;return c===null||(validCheckpoint(c)&&c.hp>0&&c.hp<=w.hero.vitals.health&&c.enemyHP>0&&c.enemyHP<=e.hp);}
 function beginRealtime(w,id){validate(w);const e=w.hero.adventure.encounter;if(!e||e.realtime||typeof id!=="string"||!/^[a-zA-Z0-9_-]{8,80}$/.test(id))fail("Нет доступного сражения");const n=clone(w);n.hero.adventure.encounter.realtime={id,checkpoint:null};validate(n);return n;}
 function checkpointRealtime(w,id,c,outcome=null){validate(w);const e=w.hero.adventure.encounter,r=e?.realtime;if(!r||r.id!==id||!validCheckpoint(c)||![null,"win","loss","flee"].includes(outcome))fail("Неверный боевой сеанс");const prev=r.checkpoint||{hp:w.hero.vitals.health,enemyHP:e.hp,swings:0,hits:0,dodges:0,received:0};
 if(c.hp>prev.hp||c.enemyHP>prev.enemyHP||["swings","hits","dodges","received"].some(k=>c[k]<prev[k])||(c.enemyHP<prev.enemyHP&&c.hits===prev.hits)||(c.hp<prev.hp&&c.received===prev.received))fail("Несогласованное состояние боя");
 if(outcome==="win"?(c.enemyHP!==0||c.hp===0):outcome==="loss"?c.hp!==0:outcome==="flee"?(c.hp===0||c.enemyHP===0||Math.hypot(c.x-c.enemyX,c.y-c.enemyY)<C.realtime.retreatDistance):(c.hp===0||c.enemyHP===0))fail("Неверный исход боя");
 const n=clone(w),h=n.hero,a=h.adventure;if(outcome===null){a.encounter.realtime.checkpoint=clone(c);validate(n);return n;}
 h.vitals.health=c.hp;h.vitals.fatigue=clamp(h.vitals.fatigue+c.swings*C.realtime.swingFatigue+c.dodges*C.realtime.dodgeFatigue+c.received*C.realtime.receivedFatigue+(outcome==="flee"?C.realtime.fleeFatigue:0));wear(n,"weapon",c.swings*C.wear.weapon);wear(n,"armor",c.received*C.wear.armor);wear(n,"shield",c.received*C.wear.realtimeShield);a.turns+=c.swings+c.dodges;resolve(n,outcome);validate(n);return n;
 }


 const capacity=6,qualities=["Обычное","Добротное","Мастерское"];
 function validItem(i,w){return !!i&&Object.hasOwn(catalog,i.id)&&ok(i.condition)&&i.condition<=100&&(i.quality===undefined||ok(i.quality)&&i.quality<=2)&&(i.source===undefined||["commission","loot"].includes(i.source))&&(i.acquiredDay===undefined||ok(i.acquiredDay)&&i.acquiredDay<=w.day);}
 function loot(w){return w.hero.gear.loot||null;}
 function eligibleInventory(w){free(w);if(w.hero.shift||w.justice.custody)fail("Инвентарь недоступен");}
 function lootOnWin(w,e){if(e.kind==="spar"||loot(w))return;const s=local(w),a=w.hero.adventure,roll=hash(w.seed,w.day,s.id,a.wins,"spoils");const pool=L.pool,id=pool[roll%pool.length],d=catalog[id],materials=d.materials||{ore:L.legacyOre};if(!Object.entries(materials).every(([g,q])=>s.stocks[g]>=q))return;
 for(const [g,q] of Object.entries(materials)){s.stocks[g]-=q;(w.account.goods[g]||w.materialLedger[g]).consumed+=q;}
 w.hero.gear.loot={id,condition:L.conditionBase+roll%L.conditionRange,quality:roll%L.masterRollDivisor===0?2:roll%L.fineRollDivisor===0?1:0,source:"loot",acquiredDay:w.day};event(w,"Добыча: "+d.name+" (снаряжение из местного запаса)");
 }
 function takeLoot(w){validate(w);eligibleInventory(w);const i=loot(w);if(!i||item(w,i.id)||w.hero.gear.items.length>=capacity)fail("Нет добычи, свободного места или уже есть такой предмет");const n=clone(w);n.hero.gear.items.push(n.hero.gear.loot);n.hero.gear.loot=null;validate(n);return n;}
 function discardLoot(w){validate(w);eligibleInventory(w);if(!loot(w))fail("Нет добычи");const n=clone(w);n.hero.gear.loot=null;validate(n);return n;}
 function salePrice(w,i){const d=catalog[i.id],s=local(w),value=(d.fee||L.saleFallbackFee)+Object.entries(d.materials||{ore:L.legacyOre}).reduce((a,[g,q])=>a+B.price(s,g)*q,0);return Math.max(0,Math.floor(value*(i.condition/100)*(L.saleBaseFraction+L.saleQualityFraction*(i.quality||0))));}
 function saleReason(w,id,isLoot=false){const i=isLoot?loot(w):item(w,id),s=local(w);if(!i||w.hero.shift||w.justice.custody||!w.hero.alive||w.hero.adventure.encounter)return "Недоступно";if(w.hero.legalStatus==="wanted")return "Требуется легальный статус";if(!facility(w,["market","guild","elder"]))return "Подойдите к торговцу";if(!isLoot&&Object.values(w.hero.gear.equipped).includes(id))return "Сначала снимите предмет";const freeMoney=s.household-w.households.filter(h=>h.settlement===s.id).reduce((a,h)=>a+h.gold,0);return salePrice(w,i)>freeMoney?"Нет средств у торговца":"";}
 function sellGear(w,id,isLoot=false){validate(w);eligibleInventory(w);const why=saleReason(w,id,isLoot);if(why)fail(why);const n=clone(w),i=isLoot?loot(n):item(n,id),q=salePrice(n,i);local(n).household-=q;n.hero.gold+=q;if(isLoot)n.hero.gear.loot=null;else n.hero.gear.items=n.hero.gear.items.filter(a=>a.id!==id);event(n,"Снаряжение продано: "+q+" монет");validate(n);return n;}
 function premiumReason(w,id,q){if(![0,1,2].includes(q))return "Неверное качество";const why=equipmentReason(w,id);if(why)return why;if(q===0)return "";const skill=id==="staff"?Math.max(w.hero.skills.wood||0,w.hero.skills.building||0):w.hero.skills.forge||0;if(skill<q*F.qualitySkillPerRank)return "Нужен навык ремесла "+q*F.qualitySkillPerRank;if(w.hero.gold<catalog[id].fee+q*F.qualityFeePerRank)return "Недостаточно денег";if(w.hero.cargo.tools<(catalog[id].materials.tools||0)+q)return "Нужны дополнительные инструменты";return "";}
 function commissionQuality(w,id,q=0){validate(w);const why=premiumReason(w,id,q);if(why)fail(why);const n=commission(w,id),i=item(n,id);i.quality=q;i.source="commission";i.acquiredDay=n.day;if(q){consume(n,{tools:q});n.hero.gold-=q*F.qualityFeePerRank;local(n).household+=q*F.qualityFeePerRank;}validate(n);return n;}

 function offers(w){return B.offers(w).map(j=>w.hero.adventure.status!=="active"||w.hero.adventure.encounter?{...j,reason:"Забег завершён или идёт бой"}:j);}
 const api={...B,version:16,catalog,generate,encode,decode,validate,equipped,equip,unequip,equipmentReason,commission,repair,advance,nextPhase,travel,patrolReason,patrol,fight,beginRealtime,checkpointRealtime,capacity,qualities,loot,takeLoot,discardLoot,salePrice,saleReason,sellGear,premiumReason,commissionQuality,offers};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift"])api[k]=(w,...args)=>baseAction(w,k,args);
 for(const k of ["recordStep","recordInteriorStep"])api[k]=(w,p)=>w.hero.alive&&!w.hero.adventure.encounter&&B[k](w,p);
 return Object.freeze(api);
}
const HCAdventure=createAdventure(typeof module!=='undefined'&&module.exports?require('./world29.js'):HCActiveWork,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance);
if(typeof module!=='undefined'&&module.exports)module.exports=HCAdventure;
