// HOLLOW CROWN 0.22 — livelihood, credit and staffed enterprises.
function createLivelihood(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),inst=(w,s,t)=>w.institutions.find(i=>i.settlement===s.id&&i.type===t),event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 const recipes={forge:{skill:"forge",input:"ore",amount:4,output:"tools",yield:2},bakery:{skill:"baking",input:"grain",amount:5,output:"bread",yield:5},farm:{skill:"farming",input:null,amount:0,output:"grain",yield:8}};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function freeFunds(w,s){return s.household-w.households.filter(h=>h.settlement===s.id).reduce((a,h)=>a+h.gold,0);}
 function house(w,s){return w.plots.find(p=>p.settlement===s.id&&p.owner==="hero"&&p.kind==="house"&&p.stage===3);}
 function validate(w){
 if(w?.version!==8)fail("Неподдерживаемая версия хроники");B.validate({...w,version:7});
 const v=w.hero.vitals,f=w.hero.finance;if(!v||![v.hunger,v.fatigue,v.health].every(x=>ok(x)&&x<=100)||v.health<1||!["street","inn","home"].includes(v.lastShelter)||!ok(v.lastMeal+1)||v.lastMeal>w.day||!ok(v.lastRest+1)||v.lastRest>w.day||typeof v.autoMeal!=="boolean")fail("Неверные потребности");
 if(!f||!Array.isArray(f.loans)||!ok(f.nextLoan)||!Array.isArray(w.employment))fail("Неверные финансы");
 const ids=new Set(),active=new Set();for(const l of f.loans){const s=w.settlements.find(s=>s.id===l.settlement);if(!s||!inst(w,s,"credit")||!ok(l.id)||l.id>=f.nextLoan||ids.has(l.id)||!ok(l.principal)||l.principal<10||l.principal>60||!ok(l.balance)||l.balance>l.principal+Math.ceil(l.principal/10)||!ok(l.opened)||l.opened>w.day||l.due!==l.opened+30)fail("Неверный кредит");ids.add(l.id);if(l.balance){if(active.has(l.settlement))fail("Повторный кредит");active.add(l.settlement);}}
 const workers=new Set(),plots=new Set();for(const e of w.employment){const p=w.plots.find(p=>p.id===e.plot),r=w.residents.find(r=>r.id===e.worker);if(!p||p.owner!=="hero"||p.stage!==3||!Object.hasOwn(recipes,p.kind)||!r||!r.alive||r.role!=="adult"||r.job==="retired"||r.settlement!==p.settlement||workers.has(r.id)||plots.has(p.id)||!ok(e.wage)||e.wage<2||e.wage>8||!ok(e.batches)||!ok(e.revenue)||!ok(e.expenses)||!ok(e.lastRun+1)||e.lastRun>w.day||!["ready","produced","shortage","no_funds","no_buyer","strike"].includes(e.status))fail("Неверный найм");workers.add(r.id);plots.add(p.id);}
 for(const s of w.settlements)if(!inst(w,s,"inn")||(s.type!=="деревня")!==!!inst(w,s,"credit"))fail("Нет учреждения");
 return true;
 }
 function migrate(old){if(old.version===8){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=8;w.hero.vitals={hunger:10,fatigue:10,health:100,lastShelter:"street",lastMeal:-1,lastRest:-1,autoMeal:true};w.hero.finance={loans:[],nextLoan:0};w.employment=[];
 for(const s of w.settlements){w.institutions.push({id:s.id+":inn",settlement:s.id,type:"inn",leader:s.ruler,treasury:0});if(s.type!=="деревня"){const a={id:s.id+":credit",settlement:s.id,type:"credit",leader:s.ruler,treasury:0};w.institutions.push(a);const g=inst(w,s,"guild");if(g)pay(g,"treasury",a,"treasury",Math.min(40,Math.floor(g.treasury/2)));}}
 validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn,strain=0){validate(w);if(strain&&(w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20))fail("Нужно отдохнуть и восстановить здоровье");const n=fn({...w,version:7});n.version=8;if(strain)n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+strain);validate(n);return n;}
 function eatInternal(w){const s=local(w),v=w.hero.vitals;if(w.hero.cargo.bread>0)w.hero.cargo.bread--;else if(s.stocks.bread>0&&w.hero.gold>=B.price(s,"bread")){pay(w.hero,"gold",s,"household",B.price(s,"bread"));s.stocks.bread--;}else return false;w.account.goods.bread.consumed++;v.hunger=clamp(v.hunger-35);v.lastMeal=w.day;return true;}
 function eat(w){validate(w);const n=clone(w);if(n.hero.vitals.lastMeal===n.day||n.hero.vitals.hunger<5)fail("Сегодня уже ели или не голодны");if(!eatInternal(n))fail("Нет хлеба или денег");event(n,"Герой поел");validate(n);return n;}
 function autoMeal(w,value){validate(w);const n=clone(w);n.hero.vitals.autoMeal=!!value;return n;}
 function rest(w,kind){validate(w);const n=clone(w),s=local(n),v=n.hero.vitals;if(v.lastRest===n.day||!["street","inn","home"].includes(kind))fail("Сегодня уже отдыхали");if(kind==="home"&&!house(n,s))fail("Нет собственного дома");if(kind==="inn")pay(n.hero,"gold",inst(n,s,"inn"),"treasury",3);v.lastRest=n.day;v.lastShelter=kind;v.fatigue=clamp(v.fatigue-(kind==="home"?65:kind==="inn"?55:25));if(v.hunger<60)v.health=clamp(v.health+(kind==="street"?3:kind==="inn"?10:14));event(n,kind==="home"?"Отдых дома":kind==="inn"?"Отдых в трактире":"Отдых на улице");validate(n);return n;}
 function overdue(w){return w.hero.finance.loans.some(l=>l.balance>0&&w.day>l.due);}
 function borrow(w,amount){validate(w);const n=clone(w),s=local(n),c=inst(n,s,"credit"),f=n.hero.finance;if(!c||!Number.isInteger(amount)||amount<10||amount>60||n.hero.legalStatus==="wanted"||n.hero.reputation<1||overdue(n)||f.loans.some(l=>l.settlement===s.id&&l.balance))fail("Кредит недоступен: нужен кредитный двор, репутация 1 и отсутствие просрочки");pay(c,"treasury",n.hero,"gold",amount);f.loans.push({id:f.nextLoan++,settlement:s.id,principal:amount,balance:amount+Math.ceil(amount/10),opened:n.day,due:n.day+30});event(n,"Получен заём "+amount+" монет");validate(n);return n;}
 function repay(w,id,amount){validate(w);const n=clone(w),s=local(n),l=n.hero.finance.loans.find(l=>l.id===id&&l.balance>0&&l.settlement===s.id);if(!l||!Number.isInteger(amount)||amount<1||amount>l.balance)fail("Погашение недоступно");pay(n.hero,"gold",inst(n,s,"credit"),"treasury",amount);l.balance-=amount;event(n,l.balance?"Частичное погашение займа":"Заём погашен");validate(n);return n;}
 function hire(w,plot,worker){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===plot),r=n.residents.find(r=>r.id===worker),recipe=p&&recipes[p.kind];if(!p||p.owner!=="hero"||p.stage!==3||p.settlement!==n.hero.location||!recipe||!r||!r.alive||r.role!=="adult"||r.settlement!==p.settlement||r.job==="retired"||r.relation<6||n.employment.some(e=>e.plot===plot||e.worker===worker)||B.jobs[r.job].skill!==recipe.skill||r.skill<3||n.hero.legalStatus==="wanted")fail("Нужен местный специалист с опытом 3 и доверием 6");const wage=2+Math.min(3,Math.floor(r.skill/5));n.employment.push({plot,worker,wage,batches:0,revenue:0,expenses:0,lastRun:-1,status:"ready"});event(n,"Нанят "+r.name);validate(n);return n;}
 function fire(w,plot){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===plot);if(!p||p.settlement!==n.hero.location||!n.employment.some(e=>e.plot===plot))fail("Нет местного работника");n.employment=n.employment.filter(e=>e.plot!==plot);event(n,"Работник освобождён от найма");validate(n);return n;}
 function business(w){
 w.employment=w.employment.filter(e=>{const r=w.residents.find(r=>r.id===e.worker);return r?.alive&&r.job!=="retired";});
 for(const e of w.employment){const p=w.plots.find(p=>p.id===e.plot),r=w.residents.find(r=>r.id===e.worker),s=w.settlements.find(s=>s.id===p.settlement),recipe=recipes[p.kind],h=w.households.find(h=>h.id===r.household);e.lastRun=w.day;
 if(r.lastStrike||r.location==="church"){e.status="strike";continue;}
 const extra=p.level-1,input=recipe.amount+(p.kind==="forge"?2*extra:p.kind==="bakery"?extra:0),output=recipe.yield+(p.kind==="farm"?2*extra:extra),cost=recipe.input?B.price(s,recipe.input)*input:0,revenue=Math.max(1,Math.floor(B.price(s,recipe.output)*.65))*output;
 if(recipe.input&&s.stocks[recipe.input]<input){e.status="shortage";continue;}if(w.hero.gold<cost+e.wage){e.status="no_funds";continue;}if(freeFunds(w,s)+cost<revenue){e.status="no_buyer";continue;}
 pay(w.hero,"gold",s,"household",cost+e.wage);h.gold+=e.wage;pay(s,"household",w.hero,"gold",revenue);
 if(recipe.input){s.stocks[recipe.input]-=input;w.account.goods[recipe.input].consumed+=input;}s.stocks[recipe.output]+=output;w.account.goods[recipe.output].produced+=output;
 r.earned+=e.wage;e.batches++;e.revenue+=revenue;e.expenses+=cost+e.wage;e.status="produced";
 }
 }
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:7},1);n.version=8;business(n);const v=n.hero.vitals;v.hunger=clamp(v.hunger+16);v.fatigue=clamp(v.fatigue+7);if(v.autoMeal&&v.hunger>=30)eatInternal(n);if(v.hunger>=80)v.health=Math.max(1,v.health-5);else if(v.hunger<40&&v.fatigue<50)v.health=clamp(v.health+2);if(v.fatigue>=90)v.health=Math.max(1,v.health-2);if(n.hero.finance.loans.some(l=>l.balance&&n.day===l.due+1))event(n,"Срок займа истёк");}validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id)||w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20)fail("Нет дороги или нужен отдых");const n=advance(w);n.hero.location=id;n.hero.vitals.fatigue=clamp(n.hero.vitals.fatigue+8);event(n,"Прибытие: "+local(n).name);return n;}
 function offers(w){return B.offers(w).map(j=>({...j,reason:j.reason||(w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20?"Нужно восстановиться":"")}));}
 function district(w,id){const d=B.district(w,id),list=[...d.buildings];for(const t of ["inn","credit"]){if(w.institutions.some(i=>i.settlement===id&&i.type===t)){const i=list.length;list.push({id:id+":"+t,settlement:id,type:t,label:t==="inn"?"Трактир":"Кредитный двор",owner:"public",stage:3,level:1,x:12+(i%4)*78,y:12+Math.floor(i/4)*70,w:58,h:46});}}return {...d,buildings:list,height:Math.ceil(list.length/4)*70+24};}
 const api={...B,version:8,recipes,generate,encode,decode,validate,advance,travel,offers,district,eat,autoMeal,rest,overdue,borrow,repay,hire,fire};
 for(const k of ["trade","buyPlot","sellPlot","join","accept","deliver","cancel","talk","gift","petition","joinBloc","leaveBloc","campaign","nominate","propose","settle","rite"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 for(const k of ["work","train","plan","build","upgrade","operate","study","read","research","permit","cast"])api[k]=(w,...args)=>{if(k==="operate"&&w.employment.some(e=>e.plot===args[0]))fail("Предприятие передано работнику");return baseAction(w,n=>B[k](n,...args),k==="work"||k==="build"?12:7);};
 return Object.freeze(api);
}
const HCLivelihood=createLivelihood(typeof module!=='undefined'&&module.exports?require('./world21.js'):HCKnowledge);
if(typeof module!=='undefined'&&module.exports)module.exports=HCLivelihood;
