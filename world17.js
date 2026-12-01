// HOLLOW CROWN 0.17 — society, property and contracts.
function createSociety(B,config){
 const E=config.economy;
 const extra=["wood","stone"],goods=[...B.goods,...extra],names={...B.names,wood:"Древесина",stone:"Камень"},clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0;
 const buildingNames={house:"Дом",forge:"Кузница",bakery:"Пекарня",farm:"Ферма"};
 const buildings=Object.fromEntries(Object.keys(buildingNames).map(id=>[id,{name:buildingNames[id],...E.construction.buildings[id]}]));
 const skills={forge:"Кузнечное дело",baking:"Пекарское дело",farming:"Земледелие",building:"Строительство",trade:"Торговля"};
 const fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location);
 const office=(w,id)=>w.institutions.find(i=>i.id===id+":contracts");
 const guild=(w,id)=>w.institutions.find(i=>i.settlement===id&&i.type==="guild");
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно монет");a[ak]-=n;b[bk]+=n;}
 function resource(w,bag,g,n){if(!Number.isSafeInteger(n)||bag[g]+n<0)fail("Недостаточно ресурса: "+names[g]);bag[g]+=n;const a=extra.includes(g)?w.materialLedger[g]:w.account.goods[g];a[n>=0?"produced":"consumed"]+=Math.abs(n);}
 function totals(w){const t=B.totals(w);for(const g of extra)t.stock[g]=w.hero.cargo[g]+w.settlements.reduce((n,s)=>n+s.stocks[g],0)+(w.logistics?[...w.logistics.warehouses,...w.logistics.shipments.filter(x=>x.status==="moving")].reduce((n,a)=>n+(a.cargo[g]||0),0):0);return t;}
 function validate(w){
 if(w?.version!==3)fail("Неподдерживаемая версия хроники");B.validate({...w,version:2});
 if(!w.materialLedger||!Array.isArray(w.plots)||!Array.isArray(w.contracts)||!Array.isArray(w.hero.memberships)||!ok(w.hero.reputation)||!ok(w.nextContract))fail("Повреждённые данные общества");
 const ss=new Map(w.settlements.map(s=>[s.id,s])),ids=new Set(),counts=new Map(),escrows=new Map();
 for(const s of ss.values()){const o=office(w,s.id);if(!o||o.type!=="contract_office"||o.settlement!==s.id||!extra.every(g=>ok(s.stocks[g])))fail("Нет конторы или материалов");escrows.set(s.id,0);}
 for(const g of extra){const a=w.materialLedger[g];if(!ok(w.hero.cargo[g])||!a||![a.initial,a.produced,a.consumed].every(ok)||a.initial+a.produced-a.consumed!==totals(w).stock[g])fail("Нарушен баланс материалов");}
 for(const p of w.plots){if(ids.has(p.id)||!ss.has(p.settlement)||!ok(p.price)||p.price<1||!["city","hero"].includes(p.owner)||!ok(p.stage)||p.stage>3||!(p.kind===null||Object.hasOwn(buildings,p.kind))||(p.kind===null&&p.stage!==0)||(p.owner==="city"&&p.kind!==null))fail("Некорректный участок");ids.add(p.id);counts.set(p.settlement,(counts.get(p.settlement)||0)+1);}
 for(const s of ss.values())if(counts.get(s.id)!==s.plots)fail("Количество участков");
 const memberships=new Set();for(const m of w.hero.memberships){const g=guild(w,m.settlement),key=m.settlement+":"+m.skill;if(!g||!Object.hasOwn(skills,m.skill)||memberships.has(key))fail("Некорректное членство");memberships.add(key);}
 const active=new Set();for(const c of w.contracts){if(ids.has(c.id)||!ss.has(c.settlement)||!goods.includes(c.good)||!ok(c.qty)||c.qty<1||!ok(c.reward)||c.reward<1||!ok(c.deadline)||!ok(c.created)||c.deadline<=c.created||!["open","accepted","done","expired"].includes(c.status))fail("Некорректный заказ");ids.add(c.id);if(c.status==="open"||c.status==="accepted"){if(active.has(c.settlement)||c.deadline<w.day)fail("Просроченный или повторный заказ");active.add(c.settlement);escrows.set(c.settlement,escrows.get(c.settlement)+c.reward);}}
 for(const s of ss.values())if(office(w,s.id).treasury!==escrows.get(s.id))fail("Нарушен резерв заказов");
 return true;
 }
 function migrate(old){
 if(old.version===3){validate(old);return clone(old);}
 const w=B.decode(JSON.stringify(old));w.version=3;w.plots=[];w.contracts=[];w.nextContract=0;w.hero.memberships=[];w.hero.reputation=0;
 for(const g of extra)w.hero.cargo[g]=0;
 for(const s of w.settlements){s.stocks.wood=Math.max(12,Math.floor(s.population/6));s.stocks.stone=Math.max(12,Math.floor(s.population/9));w.institutions.push({id:s.id+":contracts",settlement:s.id,type:"contract_office",leader:s.ruler,treasury:0});for(let i=0;i<s.plots;i++)w.plots.push({id:s.id+":plot:"+i,settlement:s.id,owner:"city",price:10+i*3+(s.type==="деревня"?0:12),kind:null,stage:0});}
 w.materialLedger=Object.fromEntries(extra.map(g=>[g,{initial:totals(w).stock[g],produced:0,consumed:0}]));
 generateContracts(w);validate(w);return w;
 }
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function price(s,g){if(B.goods.includes(g))return B.price(s,g);if(!extra.includes(g))fail("Неизвестный товар");const base=E.goods[g].base,need=Math.max(E.price.materialDemandMin,Math.floor(s.population/E.goods[g].populationDivisor));return Math.max(E.price.min,Math.min(base*E.price.maxBaseMultiplier,Math.ceil(base*(need*E.price.materialDemandMultiplier+1)/(s.stocks[g]+need+1))));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:2});n.version=3;validate(n);return n;}
 function generateContracts(w){
 for(const s of w.settlements){if(w.contracts.some(c=>c.settlement===s.id&&["open","accepted"].includes(c.status)))continue;
 const ranked=goods.map(g=>({g,p:price(s,g),ratio:s.stocks[g]/Math.max(1,s.population)})).sort((a,b)=>b.p-a.p||a.ratio-b.ratio||a.g.localeCompare(b.g));
 const g=ranked[0].g,qty=3+Math.min(3,Math.floor(s.population/500)),reward=qty*(price(s,g)+2);if(s.treasury<reward+8)continue;
 pay(s,"treasury",office(w,s.id),"treasury",reward);w.contracts.push({id:"order:"+w.nextContract++,settlement:s.id,good:g,qty,reward,created:w.day,deadline:w.day+7,status:"open"});
 }
 }
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){
 n=B.advance({...n,version:2},1);n.version=3;
 for(const s of n.settlements){const v=s.type==="деревня";resource(n,s.stocks,"wood",Math.max(1,Math.floor(s.population/(v?35:450))));resource(n,s.stocks,"stone",Math.max(1,Math.floor(s.population/(v?55:550))));for(const g of extra){const use=Math.min(s.stocks[g],Math.floor(s.population/220));resource(n,s.stocks,g,-use);}}
 for(const c of n.contracts)if(["open","accepted"].includes(c.status)&&n.day>c.deadline){const s=n.settlements.find(s=>s.id===c.settlement);pay(office(n,s.id),"treasury",s,"treasury",c.reward);if(c.status==="accepted")event(n,"Срок заказа истёк: "+s.name);c.status="expired";}
 n.contracts=n.contracts.filter(c=>["open","accepted"].includes(c.status)||n.day-c.deadline<30);
 if(n.day%3===0)generateContracts(n);
 }validate(n);return n;}
 function trade(w,g,qty,side){if(B.goods.includes(g))return baseAction(w,n=>B.trade(n,g,qty,side));validate(w);if(!extra.includes(g)||!Number.isInteger(qty)||qty<1||qty>20||!["buy","sell"].includes(side))fail("Некорректная сделка");const n=clone(w),s=local(n),cost=qty*(side==="buy"?price(s,g):Math.max(1,Math.floor(price(s,g)*.65)));
 if(side==="buy"){if(s.stocks[g]<qty)fail("Нет товара");pay(n.hero,"gold",s,"household",cost);s.stocks[g]-=qty;n.hero.cargo[g]+=qty;}else{if(n.hero.cargo[g]<qty)fail("Нет товара");pay(s,"household",n.hero,"gold",cost);n.hero.cargo[g]-=qty;s.stocks[g]+=qty;}event(n,(side==="buy"?"Куплено: ":"Продано: ")+names[g]+" × "+qty);validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 function buyPlot(w,id){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id);if(!p||p.settlement!==n.hero.location||p.owner!=="city"||n.hero.legalStatus==="wanted")fail("Участок недоступен");pay(n.hero,"gold",local(n),"treasury",p.price);p.owner="hero";event(n,"Куплен участок за "+p.price+" монет");validate(n);return n;}
 function sellPlot(w,id){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id);if(!p||p.settlement!==n.hero.location||p.owner!=="hero"||p.kind!==null)fail("Продать можно только пустой участок");const value=Math.floor(p.price*.7);pay(local(n),"treasury",n.hero,"gold",value);p.owner="city";event(n,"Участок продан");validate(n);return n;}
 function rank(w,skill){const x=w.hero.skills[skill]||0;return x>=E.rank.master?"Мастер":x>=E.rank.journeyman?"Подмастерье":"Ученик";}
 function join(w,skill){validate(w);const n=clone(w),s=local(n),g=guild(n,s.id);if(!Object.hasOwn(skills,skill)||!g||n.hero.legalStatus==="wanted"||n.hero.memberships.some(m=>m.settlement===s.id&&m.skill===skill))fail("Гильдия недоступна");pay(n.hero,"gold",g,"treasury",5);n.hero.memberships.push({settlement:s.id,skill});event(n,"Вступление в гильдию: "+skills[skill]);validate(n);return n;}
 function member(w,skill){return w.hero.memberships.some(m=>m.settlement===w.hero.location&&m.skill===skill);}
 function train(w,skill){validate(w);const n=clone(w),g=guild(n,n.hero.location);if(!member(n,skill)||!g||n.hero.lastWorked===n.day)fail("Требуется членство и свободный день");pay(n.hero,"gold",g,"treasury",E.training.cost);n.hero.skills[skill]=(n.hero.skills[skill]||0)+E.training.skillGain;n.hero.lastWorked=n.day;event(n,"Обучение: "+skills[skill]);validate(n);return n;}
 function plan(w,id,kind){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id);if(!p||p.owner!=="hero"||p.settlement!==n.hero.location||p.kind!==null||!Object.hasOwn(buildings,kind))fail("Невозможно начать строительство");if((kind==="forge"||kind==="bakery")&&!member(n,buildings[kind].skill))fail("Требуется членство в местной гильдии");if(kind==="farm"&&local(n).type!=="деревня")fail("Ферма доступна в деревне");p.kind=kind;event(n,"Проект: "+buildings[kind].name);validate(n);return n;}
 function build(w,id,hire=false){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id),b=p&&buildings[p.kind];if(!p||p.owner!=="hero"||p.settlement!==n.hero.location||!b||p.stage>=3||n.hero.lastWorked===n.day)fail("Стройка недоступна");if(!hire&&(n.hero.skills.building||0)<E.construction.manualSkill)fail("Нужен навык строительства "+E.construction.manualSkill+" или наём рабочих");if(hire)pay(n.hero,"gold",local(n),"household",E.construction.hireCost);for(const [g,q] of Object.entries(b.stages[p.stage]))resource(n,n.hero.cargo,g,-q);p.stage++;n.hero.lastWorked=n.day;if(!hire)n.hero.skills.building=(n.hero.skills.building||0)+1;event(n,b.name+": "+(p.stage===3?"готово":"этап "+p.stage+"/3"));validate(n);return n;}
 function operate(w,id){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id),b=p&&buildings[p.kind];if(!p||p.owner!=="hero"||p.settlement!==n.hero.location||p.stage!==3||!b||p.kind==="house"||n.hero.lastWorked===n.day||(n.hero.skills[b.skill]||0)<b.level)fail("Предприятие недоступно: проверьте навык и свободный день");if((p.kind==="forge"||p.kind==="bakery")&&!member(n,b.skill))fail("Требуется гильдия");
 if(p.kind==="forge"){resource(n,n.hero.cargo,"ore",-4);resource(n,n.hero.cargo,"tools",2);}if(p.kind==="bakery"){resource(n,n.hero.cargo,"grain",-5);resource(n,n.hero.cargo,"bread",5);}if(p.kind==="farm"){resource(n,n.hero.cargo,"grain",8);}
 n.hero.skills[b.skill]=(n.hero.skills[b.skill]||0)+1;n.hero.lastWorked=n.day;event(n,b.name+": партия произведена");validate(n);return n;}
 function accept(w,id){validate(w);const n=clone(w),c=n.contracts.find(c=>c.id===id);if(!c||c.settlement!==n.hero.location||c.status!=="open"||n.hero.legalStatus==="wanted")fail("Заказ недоступен");c.status="accepted";event(n,"Принят заказ: "+names[c.good]);validate(n);return n;}
 function deliver(w,id){validate(w);const n=clone(w),c=n.contracts.find(c=>c.id===id);if(!c||c.settlement!==n.hero.location||c.status!=="accepted"||n.day>c.deadline||n.hero.cargo[c.good]<c.qty)fail("Заказ не готов");const s=local(n);n.hero.cargo[c.good]-=c.qty;s.stocks[c.good]+=c.qty;pay(office(n,s.id),"treasury",n.hero,"gold",c.reward);c.status="done";n.hero.reputation++;n.hero.skills.trade=(n.hero.skills.trade||0)+1;event(n,"Заказ выполнен: "+c.reward+" монет");validate(n);return n;}
 function cancel(w,id){validate(w);const n=clone(w),c=n.contracts.find(c=>c.id===id);if(!c||c.status!=="accepted")fail("Нельзя отменить заказ");const s=n.settlements.find(s=>s.id===c.settlement);pay(office(n,s.id),"treasury",s,"treasury",c.reward);c.status="expired";event(n,"Заказ отменён");validate(n);return n;}
 return Object.freeze({version:3,goods,names,skills,buildings,generate,validate,encode,decode,advance,trade,travel,price,totals,neighbors:B.neighbors,offers:B.offers,work:(w,id)=>baseAction(w,n=>B.work(n,id)),buyPlot,sellPlot,rank,join,train,plan,build,operate,accept,deliver,cancel});
}
const HCSociety=createSociety(typeof module!=='undefined'&&module.exports?require('./world16.js'):HCEconomy,typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance);
if(typeof module!=='undefined'&&module.exports)module.exports=HCSociety;
