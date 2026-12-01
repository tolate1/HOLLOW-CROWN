// HOLLOW CROWN 0.30a — shared adventurer state, equipment, tactical encounters and terminal runs.
function createAdventure(B,N){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const catalog={
 old_sword:{name:"Старый меч",slot:"weapon",power:10,materials:null,fee:0},
 staff:{name:"Деревянный посох",slot:"weapon",power:7,materials:{wood:2},fee:2},
 sword:{name:"Кованый меч",slot:"weapon",power:15,materials:{ore:4,tools:1},fee:8},
 armor:{name:"Кольчуга",slot:"armor",defense:3,materials:{ore:6,tools:1},fee:12},
 shield:{name:"Деревянный щит",slot:"shield",defense:2,materials:{wood:3,tools:1},fee:5}
 };
 const local=w=>w.settlements.find(s=>s.id===w.hero.location);
 function hash(...args){let h=2166136261;for(const c of JSON.stringify(args))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function event(w,text){w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();}
 function item(w,id){return w.hero.gear.items.find(i=>i.id===id);}
 function equipped(w,slot){const id=w.hero.gear.equipped[slot],i=item(w,id);return i&&i.condition>0?catalog[id]:null;}
 function near(a,b){return !!a&&!!b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=6;}
 function facility(w,types){const d=B.district(w,w.hero.location);return d.buildings.find(b=>types.includes(b.type)&&((w.hero.room?.building===b.id&&B.available(w).some(s=>s.id==="station:0"))||(!w.hero.room&&near(w.hero.scene,N.entrance(b)))));}
 function validate(w){
 if(w?.version!==16)fail("Неподдерживаемая версия хроники");const h=w.hero,a=h?.adventure,g=h?.gear;
 if(!a||!["active","dead"].includes(a.status)||!ok(a.wins)||!ok(a.losses)||!ok(a.escaped)||!ok(a.patrols)||a.patrols>a.wins||!ok(a.rewards)||!ok(a.turns)||!Array.isArray(a.log)||a.log.length>12||!a.log.every(x=>typeof x==="string"))fail("Неверная история приключения");
 const dead=a.status==="dead";if(h.alive!==!dead||(dead?(h.vitals.health!==0||!["combat","starvation","exhaustion"].includes(a.cause)||!ok(a.endedDay)||a.endedDay!==w.day||a.encounter!==null||h.shift!==null):(h.vitals.health<1||a.cause!==null||a.endedDay!==null)))fail("Несогласованное состояние героя");
 B.validate({...w,version:15,hero:dead?{...h,vitals:{...h.vitals,health:1}}:h});
 if(!g||!Array.isArray(g.items)||!g.equipped)fail("Неверная экипировка");const ids=new Set();
 for(const i of g.items){if(!Object.hasOwn(catalog,i.id)||ids.has(i.id)||!ok(i.condition)||i.condition>100)fail("Неверный предмет");ids.add(i.id);}
 for(const slot of ["weapon","armor","shield"]){const id=g.equipped[slot];if(id!==null&&(!ids.has(id)||catalog[id].slot!==slot))fail("Неверный слот экипировки");}
 const e=a.encounter;if(e!==null){if(!e||!["road","patrol","spar"].includes(e.kind)||e.settlement!==h.location||e.day!==w.day||!ok(e.hp)||e.hp<1||!ok(e.maxHP)||e.maxHP<24||e.maxHP>48||e.hp>e.maxHP||!ok(e.power)||e.power<5||e.power>10||!ok(e.distance)||e.distance<1||e.distance>4||!ok(e.turn)||h.shift||h.room||w.justice.custody)fail("Неверное сражение");}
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
 function equipmentReason(w,id,repair=false){const h=w.hero,d=catalog[id],i=item(w,id);if(!d)return "Нет предмета";if(h.adventure.status!=="active"||h.adventure.encounter||h.shift||w.justice.custody)return "Недоступно сейчас";if(repair?(!i||i.condition>=100):(!d.materials||!!i))return "Недоступно";if(!workshop(w,id,repair))return "Подойдите к мастеру";if(h.legalStatus==="wanted")return "Требуется легальный статус";if(h.lastWorked===w.day||h.vitals.fatigue>=85||h.vitals.health<=20||w.phase>=2)return "Нужна свободная смена утром или днём";if(h.gold<(repair?2:d.fee)||!materials(w,repair?{tools:1}:d.materials))return "Нужны деньги и материалы";return "";}
 function commission(w,id){validate(w);const why=equipmentReason(w,id);if(why)fail(why);const n=clone(w),d=catalog[id],s=local(n);consume(n,d.materials);n.hero.gold-=d.fee;s.household+=d.fee;n.hero.gear.items.push({id,condition:100});n.hero.lastWorked=n.day;n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+8);n.phase=2;event(n,"Получено снаряжение: "+d.name);validate(n);return n;}
 function repair(w,id){validate(w);const why=equipmentReason(w,id,true);if(why)fail(why);const n=clone(w);consume(n,{tools:1});n.hero.gold-=2;local(n).household+=2;item(n,id).condition=100;n.hero.lastWorked=n.day;n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+6);n.phase=2;event(n,"Отремонтировано: "+catalog[id].name);validate(n);return n;}
 function finishRun(w,cause){const h=w.hero,a=h.adventure;h.alive=false;h.vitals.health=0;a.status="dead";a.cause=cause;a.endedDay=w.day;a.encounter=null;if(h.shift){h.shift=null;h.workRecord.cancelled++;}event(w,"Забег завершён: "+({combat:"погиб в бою",starvation:"голод",exhaustion:"истощение"}[cause]));}
 function survival(w,n){const v=n.hero.vitals,prev=w.hero.vitals.health;if(v.health===1){const hunger=v.hunger>=80?5:0,fatigue=v.fatigue>=90?2:0;if(prev<=hunger+fatigue)finishRun(n,hunger?"starvation":"exhaustion");}}
 function advance(w,days=1){validate(w);free(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){const old=n;n=B.advance({...n,version:15},1);n.version=16;survival(old,n);if(!n.hero.alive)break;}validate(n);return n;}
 function nextPhase(w){validate(w);free(w);return w.phase===3?advance(w):baseAction(w,"nextPhase",[]);}
 function openEncounter(w,kind){const s=local(w),a=w.hero.adventure,hp=kind==="spar"?24:24+Math.min(24,Math.floor(s.unrest/4)),power=kind==="spar"?5:5+Math.min(5,Math.floor(s.unrest/20));a.encounter={kind,settlement:s.id,day:w.day,hp,maxHP:hp,power,distance:3,turn:0};a.log=[kind==="spar"?"Учебный поединок":kind==="patrol"?"Опасность на патруле":"Опасность на дороге"];event(w,a.log[0]);}
 function travel(w,id){validate(w);free(w);const n=B.travel({...w,version:15},id);n.version=16;survival(w,n);if(n.hero.alive&&hash(n.seed,w.hero.location,id,n.day,"road")%100<Math.min(35,12+Math.floor(local(n).unrest/4)))openEncounter(n,"road");validate(n);return n;}
 function patrolReason(w,kind){const h=w.hero,s=local(w);if(!["spar","patrol"].includes(kind)||h.adventure.status!=="active"||h.adventure.encounter||h.room||h.shift||w.justice.custody||h.legalStatus==="wanted")return "Недоступно";if(!facility(w,["hall","elder"]))return "Подойдите к ратуше или старосте";if(h.lastWorked===w.day||w.phase>=2||h.vitals.fatigue>60||h.vitals.health<=20)return "Нужна свободная смена и силы";if(kind==="patrol"&&(s.unrest<15||s.treasury<6))return "Нет опасного патруля или средств";return "";}
 function patrol(w,kind){validate(w);const why=patrolReason(w,kind);if(why)fail(why);const n=clone(w);n.hero.lastWorked=n.day;openEncounter(n,kind);validate(n);return n;}
 function wear(w,slot,q){const i=item(w,w.hero.gear.equipped[slot]);if(i)i.condition=Math.max(0,i.condition-q);}
 function addLog(a,text){a.log.push(text);if(a.log.length>12)a.log.shift();}
 function resolve(w,result){const h=w.hero,a=h.adventure,e=a.encounter;a.encounter=null;if(e.kind!=="road")w.phase=2;
 if(result==="win"){a.wins++;h.skills.melee=(h.skills.melee||0)+1;if(e.kind==="patrol"){const s=local(w),q=Math.min(6,s.treasury);s.treasury-=q;h.gold+=q;a.patrols++;a.rewards+=q;s.unrest=Math.max(0,s.unrest-5);}addLog(a,"Победа");event(w,"Столкновение завершено победой");}
 else if(result==="flee"){a.escaped++;addLog(a,"Герой отступил");event(w,"Герой избежал боя");}
 else {a.losses++;addLog(a,"Поражение");if(e.kind==="spar"){h.vitals.health=1;event(w,"Учебный бой завершён поражением");}else finishRun(w,"combat");}}
 function fight(w,move){validate(w);const e=w.hero.adventure.encounter;if(!e||!["approach","attack","guard","withdraw","flee"].includes(move))fail("Нет такого боевого действия");if(move==="attack"&&e.distance!==1)fail("Враг вне досягаемости");if(move==="flee"&&e.distance<3)fail("Сначала отойдите");if(move==="approach"&&e.distance===1)fail("Противник уже рядом");if(move==="withdraw"&&w.hero.vitals.fatigue>=92)fail("Не хватает сил для рывка");
 const n=clone(w),h=n.hero,a=h.adventure,q=a.encounter,v=h.vitals;q.turn++;a.turns++;
 if(move==="flee"){v.fatigue=clamp(v.fatigue+4);resolve(n,"flee");validate(n);return n;}
 if(move==="approach")q.distance=Math.max(1,q.distance-1);
 if(move==="withdraw")q.distance=Math.min(4,q.distance+2);
 if(move==="attack"){const weapon=equipped(n,"weapon"),damage=Math.max(2,(weapon?.power||4)+Math.min(4,Math.floor((h.skills.melee||0)/2))-(v.fatigue>=85?3:0));q.hp=Math.max(0,q.hp-damage);if(weapon)wear(n,"weapon",4);addLog(a,"Удар героя: "+damage);}
 v.fatigue=clamp(v.fatigue+(move==="guard"?2:move==="attack"?5:move==="withdraw"?7:3));
 if(!q.hp){resolve(n,"win");validate(n);return n;}
 if(q.distance>1){q.distance--;addLog(a,"Противник приближается");}
 else {const armor=equipped(n,"armor"),shield=equipped(n,"shield"),damage=Math.max(1,q.power-(armor?.defense||0)-(move==="guard"?3+(shield?.defense||0):0));v.health=Math.max(0,v.health-damage);if(armor)wear(n,"armor",3);if(move==="guard"&&shield)wear(n,"shield",4);addLog(a,"Получено урона: "+damage);if(v.health===0)resolve(n,"loss");}
 validate(n);return n;
 }
 function offers(w){return B.offers(w).map(j=>w.hero.adventure.status!=="active"||w.hero.adventure.encounter?{...j,reason:"Забег завершён или идёт бой"}:j);}
 const api={...B,version:16,catalog,generate,encode,decode,validate,equipped,equip,unequip,equipmentReason,commission,repair,advance,nextPhase,travel,patrolReason,patrol,fight,offers};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","startShift","perform","finishShift","cancelShift"])api[k]=(w,...args)=>baseAction(w,k,args);
 for(const k of ["recordStep","recordInteriorStep"])api[k]=(w,p)=>w.hero.alive&&!w.hero.adventure.encounter&&B[k](w,p);
 return Object.freeze(api);
}
const HCAdventure=createAdventure(typeof module!=='undefined'&&module.exports?require('./world29.js'):HCActiveWork,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation);
if(typeof module!=='undefined'&&module.exports)module.exports=HCAdventure;
