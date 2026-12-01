// HOLLOW CROWN 0.16 — bounded economy and careers, pure model.
function createEconomy(Base,config){
 const E=config.economy;
 const goods=["grain","bread","ore","tools"],names={grain:"Зерно",bread:"Хлеб",ore:"Руда",tools:"Инструменты"};
 const jobNames={farm:"Батрак",bake:"Пекарь",smith:"Подмастерье кузнеца",guard:"Помощник стражи",haul:"Носильщик"};
 const jobs=Object.fromEntries(Object.keys(jobNames).map(id=>[id,{name:jobNames[id],...E.jobs[id]}]));
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const fail=m=>{throw Error(m);};
 function totals(w){let money=w.hero.gold;const stock=Object.fromEntries(goods.map(g=>[g,w.hero.cargo?.[g]||0]));for(const a of [...w.kingdoms,...w.provinces,...w.settlements,...w.institutions])money+=a.treasury;for(const s of w.settlements){money+=s.household;for(const g of goods)stock[g]+=s.stocks[g];}if(w.logistics){for(const a of [...w.logistics.warehouses,...w.logistics.shipments.filter(x=>x.status==="moving")])for(const g of goods)stock[g]+=a.cargo[g]||0;}return {money,stock};}
 function validate(w){
 if(w?.version!==2)fail("Неподдерживаемая версия хроники");Base.validate({...w,version:1});
 if(!w.account||!ok(w.account.money)||!Array.isArray(w.events)||w.events.length>80||!ok(w.hero.lastWorked+1)||w.hero.lastWorked>w.day||!w.hero.cargo||!goods.every(g=>ok(w.hero.cargo[g])))fail("Повреждённые данные экономики");
 for(const s of w.settlements)if(!ok(s.household)||!ok(s.hunger)||s.hunger>100||!ok(s.unrest)||s.unrest>100||!goods.every(g=>ok(s.stocks[g]))||!Number.isInteger(s.fertility)||s.fertility<0||s.fertility>100)fail("Повреждённые данные поселения");
 const t=totals(w);if(t.money!==w.account.money)fail("Нарушен баланс денег");
 for(const g of goods){const a=w.account.goods?.[g];if(!a||![a.initial,a.produced,a.consumed].every(ok)||a.initial+a.produced-a.consumed!==t.stock[g])fail("Нарушен баланс ресурса "+g);}
 return true;
 }
 function migrate(old){if(old.version===2){validate(old);return clone(old);}Base.validate(old);const w=clone(old);w.version=2;for(const s of w.settlements){s.household=s.population*4;s.hunger=0;s.unrest=0;s.stocks.tools=Math.max(2,Math.floor(s.population/25));}w.hero.cargo=Object.fromEntries(goods.map(g=>[g,0]));w.hero.lastWorked=-1;w.events=[];const t=totals(w);w.account={money:t.money,goods:Object.fromEntries(goods.map(g=>[g,{initial:t.stock[g],produced:0,consumed:0}]))};validate(w);return w;}
 function generate(seed){return migrate(Base.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function event(w,text){w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();}
 function demand(s,g){return Math.max(E.price.coreDemandMin,Math.floor(s.population/E.goods[g].populationDivisor));}
 function price(s,g){if(!goods.includes(g))fail("Неизвестный товар");const base=E.goods[g].base;return clamp(Math.ceil(base*(demand(s,g)*E.price.coreDemandMultiplier+1)/(s.stocks[g]+demand(s,g)+1)),E.price.min,base*E.price.maxBaseMultiplier);}
 function change(w,s,g,n){if(!Number.isSafeInteger(n)||s.stocks[g]+n<0)fail("Недостаточно ресурсов");s.stocks[g]+=n;w.account.goods[g][n>0?"produced":"consumed"]+=Math.abs(n);}
 function transfer(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function local(w){return w.settlements.find(s=>s.id===w.hero.location);}
 function weather(w){let h=2166136261;for(const c of w.seed+":"+w.day){h=Math.imul(h^c.codePointAt(0),16777619)>>>0;}return h%100<13?55:h%100>87?125:100;}
 function simulateDay(w){
 w.day++;
 const byId=new Map(w.settlements.map(s=>[s.id,s])),provs=new Map(w.provinces.map(p=>[p.id,p])),kings=new Map(w.kingdoms.map(k=>[k.id,k])),rain=weather(w),season=Math.floor((w.day-1)/30)%4;
 for(const s of w.settlements){
 const village=s.type==="деревня",seasonFactor=[100,125,105,55][season];
 const harvest=Math.floor(demand(s,"grain")*(village?3.5:.38)*s.fertility/75*rain/100*seasonFactor/100);
 change(w,s,"grain",harvest);change(w,s,"ore",Math.floor(demand(s,"ore")*(village?1.4:.3)));
 const baked=Math.min(s.stocks.grain,Math.ceil(demand(s,"bread")*(village?.8:1.55)));
 change(w,s,"grain",-baked);change(w,s,"bread",baked);
 const tools=Math.min(s.stocks.ore,Math.floor(demand(s,"tools")*(village?.2:1.1)));change(w,s,"ore",-tools);change(w,s,"tools",tools);
 const wear=Math.min(s.stocks.tools,Math.floor(demand(s,"tools")*.6));change(w,s,"tools",-wear);
 }
 // Immediate shipment along one road; actual goods and money move once. One pass in stable order.
 if(!w.logistics)for(const r of w.roads){const a=byId.get(r.a),b=byId.get(r.b);for(const g of goods){const high=price(a,g)>price(b,g)?a:b,low=high===a?b:a;const unit=price(low,g);if(price(high,g)<=unit)continue;const n=Math.min(Math.max(0,low.stocks[g]-demand(low,g)*2),Math.max(0,demand(high,g)*3-high.stocks[g]),Math.ceil(demand(high,g)/2),Math.floor(high.household/unit));if(n>0){low.stocks[g]-=n;high.stocks[g]+=n;transfer(high,"household",low,"household",n*unit);}}}
 for(const s of w.settlements){
 const need=demand(s,"bread"),eat=Math.min(need,s.stocks.bread);change(w,s,"bread",-eat);const was=s.hunger;
 s.hunger=clamp(s.hunger+(eat<need?Math.ceil(12*(need-eat)/need):-5),0,100);s.unrest=clamp(s.unrest+(s.hunger>=30?3:-2),0,100);
 if(was<30&&s.hunger>=30)event(w,s.name+": нехватка продовольствия");
 if(was>=30&&s.hunger<30)event(w,s.name+": продовольственный кризис ослабевает");
 if(w.day%7===0){
 const p=provs.get(s.province),k=kings.get(p.kingdom),tax=Math.min(s.household,Math.floor(s.population*k.taxRate/100/4));transfer(s,"household",s,"treasury",tax);const share=Math.floor(tax/4);transfer(s,"treasury",p,"treasury",share);transfer(s,"treasury",k,"treasury",share);
 const stipend=Math.min(s.treasury,Math.max(1,Math.floor(s.population/25)));transfer(s,"treasury",s,"household",stipend);
 if(s.hunger>=30){const relief=Math.min(k.treasury,Math.max(1,Math.ceil(s.population/40)));transfer(k,"treasury",s,"household",relief);const church=w.institutions.find(i=>i.settlement===s.id&&i.type==="church");if(church){const alms=Math.min(church.treasury,Math.ceil(s.population/50));transfer(church,"treasury",s,"household",alms);}event(w,s.name+": выделена помощь — "+relief+" монет из королевской казны");}
 }}
 }
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");const n=clone(w);for(let i=0;i<days;i++)simulateDay(n);validate(n);return n;}
 function offers(w){const s=local(w);return Object.entries(jobs).filter(([id])=>id==="farm"?s.type==="деревня":id==="smith"||id==="bake"?s.type!=="деревня":true).map(([id,j])=>{const level=w.hero.skills[j.skill]||0,wage=j.wage+Math.min(E.wageBonus.max,Math.floor(level/E.wageBonus.levelDivisor));let reason=w.hero.lastWorked===w.day?"Смена уже завершена":s.treasury<wage?"В казне нет денег":id==="bake"&&s.stocks.grain<3?"Нет зерна":id==="smith"&&s.stocks.ore<2?"Нет руды":id==="smith"&&w.hero.legalStatus==="wanted"?"Требуется легальный статус":"";return {id,name:j.name,skill:j.skill,wage,reason};});}
 function work(w,id){validate(w);const job=offers(w).find(j=>j.id===id);if(!job||job.reason)fail(job?.reason||"Работа недоступна");const n=clone(w),s=local(n);transfer(s,"treasury",n.hero,"gold",job.wage);if(id==="farm")change(n,s,"grain",6);if(id==="bake"){change(n,s,"grain",-3);change(n,s,"bread",3);}if(id==="smith"){change(n,s,"ore",-2);change(n,s,"tools",1);}if(id==="guard")s.unrest=Math.max(0,s.unrest-2);if(id==="haul"){/* paid public warehouse labor, no new goods */}n.hero.skills[job.skill]=(n.hero.skills[job.skill]||0)+E.work.skillGain;n.hero.lastWorked=n.day;event(n,job.name+": заработано "+job.wage+" монет");validate(n);return n;}
 function neighbors(w){return w.roads.filter(r=>r.a===w.hero.location||r.b===w.hero.location).map(r=>w.settlements.find(s=>s.id===(r.a===w.hero.location?r.b:r.a)));}
 function travel(w,id){validate(w);if(!neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w,1);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 function trade(w,g,qty,side){validate(w);if(!goods.includes(g)||!Number.isInteger(qty)||qty<1||qty>20||!["buy","sell"].includes(side))fail("Недопустимая сделка");const n=clone(w),s=local(n),unit=side==="buy"?price(s,g):Math.max(1,Math.floor(price(s,g)*.65)),cost=unit*qty;if(side==="buy"){if(s.stocks[g]<qty)fail("Нет товара");transfer(n.hero,"gold",s,"household",cost);s.stocks[g]-=qty;n.hero.cargo[g]+=qty;}else{if(n.hero.cargo[g]<qty)fail("Нет товара у героя");transfer(s,"household",n.hero,"gold",cost);n.hero.cargo[g]-=qty;s.stocks[g]+=qty;}event(n,(side==="buy"?"Куплено: ":"Продано: ")+names[g]+" × "+qty+" / "+cost+" монет");validate(n);return n;}
 return Object.freeze({version:2,goods,names,generate,validate,encode,decode,advance,offers,work,neighbors,travel,trade,price,totals});
}
const HCEconomy=createEconomy(typeof module!=='undefined'&&module.exports?require('./world15.js'):HCWorld,typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance);
if(typeof module!=='undefined'&&module.exports)module.exports=HCEconomy;
