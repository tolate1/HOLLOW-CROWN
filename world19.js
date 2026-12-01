// HOLLOW CROWN 0.19 — named representative households and individual citizen routines.
function createPopulation(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const names=["Альрик","Марта","Эдмунд","Агнес","Роланд","Эльза","Освин","Матильда","Генрих","Ида","Годвин","Леона","Ульрих","Берта","Конрад","Адель","Ивар","Эдит"],surnames=["Вальд","Рив","Эш","Бран","Дорн","Фальк","Мор","Грей","Лин","Ост","Стайн","Бел"];
 const jobs={farm:{name:"Земледелец",skill:"farming",site:"market",pay:3},smith:{name:"Кузнец",skill:"forge",site:"guild",pay:4},bake:{name:"Пекарь",skill:"baking",site:"market",pay:3},cleaner:{name:"Уборщик",skill:"cleaning",site:"sanitation",pay:2},guard:{name:"Стражник",skill:"guard",site:"hall",pay:3},scribe:{name:"Писарь",skill:"literacy",site:"library",pay:3},merchant:{name:"Торговец",skill:"trade",site:"market",pay:3},healer:{name:"Лекарь",skill:"medicine",site:"church",pay:3},wood:{name:"Лесоруб",skill:"woodcutting",site:"market",pay:3},mason:{name:"Каменотёс",skill:"building",site:"market",pay:3},priest:{name:"Служитель церкви",skill:"theology",site:"church",pay:2},unemployed:{name:"Без работы",skill:null,site:null,pay:0},child:{name:"Ребёнок",skill:null,site:null,pay:0},retired:{name:"Пожилой житель",skill:null,site:null,pay:0}};
 const villageJobs=["farm","farm","wood","mason","cleaner","guard","healer","priest","unemployed"],cityJobs=["smith","bake","merchant","guard","scribe","cleaner","healer","mason","priest","unemployed"];
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function hash(...parts){let h=2166136261;for(const c of JSON.stringify(parts))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function rnd(w,...p){return hash(w.seed,...p);}
 function person(w,s,h,i,age,job,role){const id="resident:"+w.nextResident++,z=rnd(w,id);return {id,name:names[z%names.length]+" "+h.surname,settlement:s.id,household:h.id,ageDays:age*360+z%360,role,job,skill:job==="child"||job==="retired"?0:1+z%5,faith:z%3===0?"Старая вера":"Церковь Света",piety:z%101,temper:z%101,ambition:(z>>>8)%101,hunger:0,health:100,relation:0,alive:true,worked:0,earned:0,location:"home",opinions:{mayor:0,nobility:0,crown:0},lastTalk:-1,lastGift:-1,lastBirth:-360,lastStrike:false};}
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function snapshotMoney(w){return w.households.reduce((n,h)=>n+h.gold,0);}
 // Household purse is a reserved sub-balance of settlement.household, not additional currency.
 function purseSum(w,id){return w.households.filter(h=>h.settlement===id).reduce((n,h)=>n+h.gold,0);}
 function reconcile(w){for(const s of w.settlements){const hs=w.households.filter(h=>h.settlement===s.id),total=hs.reduce((n,h)=>n+h.gold,0);if(total>s.household){let remaining=s.household;for(const h of hs){const value=Math.min(remaining,Math.floor(h.gold*s.household/total));h.gold=value;remaining-=value;}}}}
 function validate(w){
 if(w?.version!==5)fail("Неподдерживаемая версия хроники");B.validate({...w,version:4});
 if(!Array.isArray(w.residents)||!Array.isArray(w.households)||!ok(w.nextResident)||!ok(w.nextHousehold)||!w.hero.social||!ok(w.hero.social.lastPetition+1)||w.hero.social.lastPetition>w.day||!ok(w.hero.social.lastStudy+1)||w.hero.social.lastStudy>w.day)fail("Неверные данные населения");
 const ss=new Map(w.settlements.map(s=>[s.id,s])),hs=new Map(),ids=new Set(),counts=new Map(),family=new Map();
 for(const h of w.households){if(!ss.has(h.settlement)||hs.has(h.id)||!ok(h.gold)||!ok(h.home)||h.home>=ss.get(h.settlement).plots||typeof h.surname!=="string")fail("Неверное хозяйство");hs.set(h.id,h);}
 for(const p of w.residents){if(ids.has(p.id)||!hs.has(p.household)||hs.get(p.household).settlement!==p.settlement||!Object.hasOwn(jobs,p.job)||!ok(p.ageDays)||!ok(p.skill)||typeof p.alive!=="boolean"||!["adult","child"].includes(p.role)||!["home","work","church","street"].includes(p.location)||![p.hunger,p.health,p.piety,p.temper,p.ambition].every(x=>ok(x)&&x<=100)||!Number.isInteger(p.relation)||p.relation< -100||p.relation>100||!ok(p.worked)||!ok(p.earned)||!["mayor","nobility","crown"].every(k=>ok(p.opinions?.[k])&&p.opinions[k]<=100)||!Number.isInteger(p.lastTalk)||p.lastTalk>w.day||!Number.isInteger(p.lastGift)||p.lastGift>w.day||!Number.isInteger(p.lastBirth)||p.lastBirth>w.day||typeof p.lastStrike!=="boolean")fail("Неверный житель");ids.add(p.id);if(p.alive){counts.set(p.settlement,(counts.get(p.settlement)||0)+1);family.set(p.household,(family.get(p.household)||0)+1);}}
 for(const s of ss.values()){if(purseSum(w,s.id)>s.household||!s.social||!ok(s.social.strikers)||s.social.strikers>(counts.get(s.id)||0)||!ok(s.social.births)||!ok(s.social.deaths)||!ok(s.social.petitions)||!ok(s.social.relief))fail("Неверное общественное состояние");}
 return true;
 }
 function migrate(old){if(old.version===5){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=5;w.residents=[];w.households=[];w.nextResident=0;w.nextHousehold=0;w.hero.social={lastPetition:-1,lastStudy:-1};
 for(const s of w.settlements){s.social={strikers:0,births:0,deaths:0,petitions:0,relief:0};const n=Math.min(12,Math.max(3,Math.floor(s.population/200)+3));const pool=s.type==="деревня"?villageJobs:cityJobs;
 for(let i=0;i<n;i++){const id="family:"+w.nextHousehold++,z=rnd(w,s.id,i),h={id,settlement:s.id,surname:surnames[z%surnames.length],home:i%s.plots,gold:Math.min(12+z%20,Math.floor(s.household/n/4))};w.households.push(h);
 w.residents.push(person(w,s,h,i,20+z%35,pool[i%pool.length],"adult"));w.residents.push(person(w,s,h,i,20+(z>>>8)%35,pool[(i+3)%pool.length],"adult"));if(z%3!==0)w.residents.push(person(w,s,h,i,z%15,"child","child"));}
 }
 validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:4});n.version=5;reconcile(n);validate(n);return n;}
 function settlementResidents(w,id){return w.residents.filter(p=>p.settlement===id&&p.alive);}
 function worksite(w,p){const s=w.settlements.find(s=>s.id===p.settlement),site=jobs[p.job].site;return w.civicBuildings.find(b=>b.settlement===p.settlement&&b.type===site)?.id||w.civicBuildings.find(b=>b.settlement===p.settlement&&b.type===(s.type==="деревня"?"elder":"hall"))?.id||null;}
 function spend(w,s,h,p){
 const price=B.price(s,"bread");
 // This is a household budget attribution inside existing consumption. No duplicate bread consumption.
 // Aggregate bread consumption has already happened; a zero remaining stock is not a missed meal.
 if(s.hunger<30){if(h.gold>=price)h.gold-=price;p.hunger=clamp(p.hunger-8);}
 else if(h.gold>=price&&s.stocks.bread>0&&s.hunger<85){h.gold-=price;p.hunger=clamp(p.hunger-5);}
 else p.hunger=clamp(p.hunger+(s.hunger>=85?3:1));
 if(p.hunger>=90&&s.hunger>=60)p.health=clamp(p.health-1);else if(p.hunger>=75&&w.day%3===0)p.health=clamp(p.health-1);else if(p.hunger<50)p.health=clamp(p.health+1);
 }
 function tick(w){
 reconcile(w);const households=new Map(w.households.map(h=>[h.id,h]));
 for(const s of w.settlements){const people=settlementResidents(w,s.id);let strikers=0;
 for(const p of people){const h=households.get(p.household);p.ageDays++;const age=Math.floor(p.ageDays/360);
 if(p.job==="child"&&age>=16){p.job=(s.type==="деревня"?villageJobs:cityJobs)[rnd(w,p.id,"adult")%9];p.role="adult";event(w,p.name+" начал работать: "+jobs[p.job].name);}
 if(age>=67&&p.job!=="retired")p.job="retired";
 for(const k of ["mayor","nobility","crown"]){const target=clamp(s.grievances[k]+Math.floor(p.hunger/3)+Math.floor((p.temper-50)/5));p.opinions[k]=clamp(p.opinions[k]+Math.sign(target-p.opinions[k])*Math.min(3,Math.abs(target-p.opinions[k])));}
 p.lastStrike=!!jobs[p.job].pay&&p.opinions.mayor>=75&&p.temper>=45&&w.day%7<3;if(p.lastStrike)strikers++;
 p.location=p.lastStrike?"street":p.piety>=60&&w.day%7===0?"church":jobs[p.job].pay?"work":"home";
 if(p.location==="work"&&!w.employment?.some(e=>e.worker===p.id)&&!w.military?.garrisons.some(g=>g.roster.some(r=>r.resident===p.id))){const wage=jobs[p.job].pay+Math.min(2,Math.floor(p.skill/10));const unassigned=Math.max(0,s.household-purseSum(w,s.id));if(unassigned>=wage){h.gold+=wage;p.earned+=wage;p.worked++;if(p.worked%5===0)p.skill++;}}
 spend(w,s,h,p);
 if(p.hunger>=60&&p.piety>=40&&w.day%7===0){const church=w.institutions.find(i=>i.settlement===s.id&&i.type==="church");if(church?.treasury>=2){pay(church,"treasury",s,"household",2);h.gold+=2;s.social.relief+=2;}}
 if(p.health===0||age>=85&&rnd(w,p.id,w.day)%360===0){p.alive=false;p.location="home";p.lastStrike=false;s.social.deaths++;event(w,p.name+" умер в "+s.name);}
 }
 s.social.strikers=people.filter(p=>p.alive&&p.lastStrike).length;
 if(s.social.strikers>0){s.dirt=clamp(s.dirt+Math.min(4,s.social.strikers));s.grievances.mayor=clamp(s.grievances.mayor+1);if(w.day%7===0)event(w,s.name+": "+s.social.strikers+" жителей бастуют");}
 if(w.day%30===0&&w.residents.length<5000){for(const h of w.households.filter(h=>h.settlement===s.id)){const alive=w.residents.filter(p=>p.household===h.id&&p.alive),adults=alive.filter(p=>p.role==="adult"&&p.ageDays<45*360&&p.health>=70&&p.hunger<30);if(alive.length>=5||h.gold<8||w.residents.length>=5000)continue;
 if(w.families){const f=w.families,parent=adults.find(p=>{const mate=f.kin[p.id]?.spouse;if(!mate||p.ageDays<18*360||w.day-p.lastBirth<360)return false;if(mate==="hero")return w.hero.alive&&w.hero.location===s.id&&w.hero.vitals.health>=70&&w.hero.vitals.hunger<30&&w.day-f.lastBirth>=360;const q=w.residents.find(r=>r.id===mate);return q?.alive&&q.settlement===s.id&&q.ageDays>=18*360&&q.ageDays<45*360&&q.health>=70&&q.hunger<30&&w.day-q.lastBirth>=360;});if(!parent||rnd(w,h.id,w.day)%8!==0)continue;const mate=f.kin[parent.id].spouse;parent.lastBirth=w.day;if(mate==="hero")f.lastBirth=w.day;else w.residents.find(r=>r.id===mate).lastBirth=w.day;const child=person(w,s,h,0,0,"child","child");child.ageDays=0;w.residents.push(child);f.kin[child.id]={parents:[parent.id,mate],spouse:null};f.births++;f.history.push({day:w.day,kind:"Рождение ребёнка",a:child.id,b:parent.id,amount:0});if(f.history.length>80)f.history.shift();}
 else{if(adults.length<2)continue;const parent=adults[0];if(w.day-parent.lastBirth<360||rnd(w,h.id,w.day)%8!==0)continue;parent.lastBirth=w.day;w.residents.push(person(w,s,h,0,0,"child","child"));}s.social.births++;event(w,"В семье "+h.surname+" родился ребёнок");}}
 }
 reconcile(w);
 }
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:4},1);n.version=5;tick(n);}validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 function target(w,id){const p=w.residents.find(p=>p.id===id&&p.alive&&p.settlement===w.hero.location);if(!p)fail("Житель недоступен");return p;}
 function talk(w,id){validate(w);const n=clone(w),p=target(n,id);if(p.lastTalk===n.day)fail("Вы уже разговаривали сегодня");p.lastTalk=n.day;p.relation=Math.min(100,p.relation+2);event(n,p.name+": "+(p.hunger>=50?"Нам не хватает еды":p.opinions.mayor>=65?"Местная власть нас не слышит":"Рад знакомству"));validate(n);return n;}
 function gift(w,id){validate(w);const n=clone(w),p=target(n,id),s=local(n),h=n.households.find(h=>h.id===p.household);if(p.lastGift===n.day)fail("Подарок уже передан сегодня");pay(n.hero,"gold",s,"household",2);h.gold+=2;p.lastGift=n.day;p.relation=Math.min(100,p.relation+5);event(n,"Помощь семье "+h.surname);validate(n);return n;}
 function petition(w,id){validate(w);const n=clone(w),p=target(n,id),s=local(n);if(n.hero.social.lastPetition===n.day||p.relation<10||n.hero.reputation<1||p.opinions.mayor<40)fail("Нужны доверие 10, репутация 1 и недовольный гражданин");n.hero.social.lastPetition=n.day;s.social.petitions++;if(s.treasury>=8){pay(s,"treasury",s,"household",5);const h=n.households.find(h=>h.id===p.household);h.gold+=5;s.grievances.mayor=clamp(s.grievances.mayor-4);event(n,"Ратуша удовлетворила прошение семьи "+h.surname);}else event(n,"Ратуша отклонила прошение: нет средств");validate(n);return n;}
 function study(w,id){validate(w);const n=clone(w),p=target(n,id),s=local(n),h=n.households.find(h=>h.id===p.household),skill=jobs[p.job].skill;if(!skill||p.skill<5||p.relation<6||n.hero.lastWorked===n.day||n.hero.social.lastStudy===n.day)fail("Нужны наставник с опытом 5, доверие 6 и свободная смена");pay(n.hero,"gold",s,"household",3);h.gold+=3;n.hero.skills[skill]=(n.hero.skills[skill]||0)+1;n.hero.lastWorked=n.day;n.hero.social.lastStudy=n.day;event(n,p.name+" обучил: "+jobs[p.job].name);validate(n);return n;}
 const heroJobs={wood:{name:"Лесоруб",skill:"woodcutting",wage:3},mason:{name:"Каменотёс",skill:"building",wage:3},scribe:{name:"Писарь",skill:"literacy",wage:4},healer:{name:"Помощник лекаря",skill:"medicine",wage:4},priest:{name:"Помощник при церкви",skill:"theology",wage:2},merchant:{name:"Помощник торговца",skill:"trade",wage:3}};
 function employer(w,id){const s=local(w);return id==="scribe"?w.institutions.find(i=>i.settlement===s.id&&i.type==="library"):id==="healer"||id==="priest"?w.institutions.find(i=>i.settlement===s.id&&i.type==="church"):id==="merchant"?w.institutions.find(i=>i.settlement===s.id&&i.type==="market"):s;}
 function extraOffers(w){const s=local(w);return Object.entries(heroJobs).filter(([id])=>id==="wood"?s.type==="деревня":!!employer(w,id)).map(([id,j])=>{const level=w.hero.skills[j.skill]||0,wage=j.wage+Math.min(3,Math.floor(level/5)),e=employer(w,id),patient=settlementResidents(w,s.id).some(p=>p.health<100);return {id,name:j.name,skill:j.skill,wage,reason:w.hero.lastWorked===w.day?"Смена уже завершена":e.treasury<wage?"Нет средств":id==="scribe"&&level<1?"Требуется грамотность":id==="healer"&&level<1?"Требуется знание медицины":id==="healer"&&!patient?"Нет пациентов":""};});}
 function offers(w){return [...B.offers(w),...extraOffers(w)];}
 function work(w,id){if(!Object.hasOwn(heroJobs,id))return baseAction(w,n=>B.work(n,id));validate(w);const job=extraOffers(w).find(j=>j.id===id);if(!job||job.reason)fail(job?.reason||"Работа недоступна");const n=clone(w),s=local(n);pay(employer(n,id),"treasury",n.hero,"gold",job.wage);if(id==="wood"||id==="mason"){const g=id==="wood"?"wood":"stone";s.stocks[g]+=4;n.materialLedger[g].produced+=4;}if(id==="healer"){const p=settlementResidents(n,s.id).filter(p=>p.health<100).sort((a,b)=>a.health-b.health)[0];p.health=clamp(p.health+8);p.relation=Math.min(100,p.relation+2);}if(id==="priest"){const p=settlementResidents(n,s.id).filter(p=>p.hunger>=30).sort((a,b)=>b.hunger-a.hunger)[0];const church=employer(n,id);if(p&&church.treasury>=2){pay(church,"treasury",s,"household",2);n.households.find(h=>h.id===p.household).gold+=2;s.social.relief+=2;}}n.hero.skills[job.skill]=(n.hero.skills[job.skill]||0)+1;n.hero.lastWorked=n.day;event(n,job.name+": заработано "+job.wage+" монет");validate(n);return n;}
 const api={...B,version:5,jobs,generate,encode,decode,validate,advance,travel,settlementResidents,worksite,talk,gift,petition,study,offers,work};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
const HCPopulation=createPopulation(typeof module!=='undefined'&&module.exports?require('./world18.js').HCCivic:HCCivic);
if(typeof module!=='undefined'&&module.exports)module.exports=HCPopulation;
