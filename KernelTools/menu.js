// Shared settlement stock and household account; stalls do not create duplicate inventories.
function marketBoard(w,E,s,d){
 const h=w.hero,site=d.buildings.find(b=>b.type==="market"&&b.stage===3);
 const vendors=site?E.schedule(w,d).filter(p=>p.location==="work"&&p.site===site.id&&["merchant","bake","farm","wood","mason"].includes(p.job)).map(p=>({id:p.id,name:p.name,job:p.job})).sort((a,b)=>a.id.localeCompare(b.id)):[];
 const goods=E.goods.map(id=>{
  const buy=E.price(s,id),sell=Math.max(1,Math.floor(buy*.65)),stock=s.stocks[id],held=h.cargo[id];
  const category=id==="grain"||id==="bread"?"food":id==="tools"?"goods":"materials";
  const buyReason=stock<1?"Нет товара":h.gold<buy?"Недостаточно денег":"";
  const sellReason=held<1?"Нет товара у героя":s.household<sell?"У рынка недостаточно денег":"";
  return {id,name:E.names[id],category,buy,sell,stock,held,buyReason,sellReason};
 });
 return {settlement:s.id,phase:w.phase,site:site?.id||null,vendors,goods};
}
function menu(w,E){
 const groups={},h=w.hero,s=w.settlements.find(s=>s.id===h.location),id=s.id,k=w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===s.province).kingdom);
 const add=(g,label,method,args=[],reason="")=>{(groups[g]??=[]).push({label,method,args,reason:reason||""});};
 const summary=[`День ${w.day} · ${["Утро","День","Вечер","Ночь"][w.phase]}`,`Здоровье ${h.vitals.health} · голод ${h.vitals.hunger} · усталость ${h.vitals.fatigue}`,`${s.name} · население ${s.population} · казна ${s.treasury} · беспорядки ${s.unrest}`,`Репутация ${h.reputation} · влияние ${h.politics.influence}`];
 if(!h.alive){summary.push("Герой погиб: "+h.adventure.cause);return {groups,summary};}
 if(h.adventure.encounter){const e=h.adventure.encounter;summary.push(`Бой: ${e.kind}, противник ${e.hp}/${e.maxHP}, дистанция ${e.distance}`);add("Бой",e.realtime?"Продолжить экшен-бой":"Сражаться в реальном времени","battleStart",["native_"+w.seed.length+"_"+w.day+"_"+h.adventure.turns]);if(e.realtime)return {groups,summary};for(const [a,t] of [["approach","Сблизиться"],["attack","Ударить"],["guard","Защита"],["withdraw","Отступить"],["flee","Бежать"]])add("Бой",t,"fight",[a]);return {groups,summary};}
 add("Время и быт","Следующий период","nextPhase");add("Время и быт","Следующий день","advance",[1]);add("Время и быт","Поесть","eat");add("Время и быт","Автопитание: "+(h.vitals.autoMeal?"выкл":"вкл"),"autoMeal",[!h.vitals.autoMeal]);for(const [a,t] of [["street","Отдых на улице"],["inn","Отдых в трактире"],["home","Отдых дома"]])add("Время и быт",t,"rest",[a]);
 if(w.justice.custody){summary.push("Заключение до дня "+w.justice.custody.until);return {groups,summary};}
 const d=E.district(w,id),entrance=b=>DistrictNavigation.entrance(b),walk=(g,label,p)=>add(g,label,"walk",[{x:p.x,y:p.y}]);
 if(h.room){
 const layout=E.layout(w,h.room.building);walk("Интерьер","К выходу",layout.exit);add("Интерьер","Выйти на улицу","leave");for(const a of layout.stations)walk("Интерьер",a.label,a.approach);for(const a of E.available(w))for(const opt of E.actions(w,a.id))add("Интерьер",opt.label,"use",[a.id,opt.id]);
 }else{for(const b of d.buildings){walk("Здания","К "+b.label,entrance(b));if(DistrictNavigation.near(d,h.scene)?.id===b.id&&E.allowed(b))add("Здания","Войти: "+b.label,"enter",[b.id]);}}
 if(h.shift){const t=E.currentTask(w);if(t){walk("Смена",t.label,t);add("Смена","Аккуратно","perform",["careful"]);add("Смена","Быстро","perform",["quick"]);}else{const b=E.site(w,h.shift.job);if(b){const job=E.activeJobs[h.shift.job];if(job.inside)walk("Смена","К рабочему месту",E.layout(w,b.id).stations[0].approach);else walk("Смена","К работодателю",entrance(b));}add("Смена","Получить оплату","finishShift");}add("Смена","Отменить","cancelShift");return {groups,summary};}
 for(const n of E.neighbors(w))add("Дороги","В путь: "+n.name,"travel",[n.id]);
 const offers=E.offers(w).slice().sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||b.wage-a.wage||a.id.localeCompare(b.id));
 for(const j of offers){
  let reason=j.reason;
  if(j.active){
   const b=E.site(w,j.id),inside=!!E.activeJobs[j.id].inside;
   if(b&&!reason){
    if(h.room&&h.room.building!==b.id)add("Профессии","К месту: "+j.name,"walk",[],"Сначала выйдите на улицу");
    else if(h.room&&!inside)add("Профессии","К месту: "+j.name,"walk",[],"Сначала выйдите на улицу");
    else walk("Профессии","К месту: "+j.name,h.room?E.layout(w,b.id).stations[0].approach:entrance(b));
    if(inside&&!h.room&&DistrictNavigation.near(d,h.scene)?.id===b.id&&E.allowed(b))add("Профессии","Войти: "+b.label,"enter",[b.id]);
   }
   if(!reason&&!E.atSite(w,j.id))reason=inside&&!h.room?"Войдите в рабочее здание":"Подойдите к месту работы";
  }
  add("Профессии",j.name+" · "+j.wage,"work",[j.id],reason);
 }
 const market=marketBoard(w,E,s,d);
 for(const g of market.goods){
  add("Рынок",g.name+" · купить "+g.buy+" мон. · "+g.stock+" в наличии","trade",[g.id,1,"buy"],g.buyReason);
  add("Рынок",g.name+" · продать "+g.sell+" мон. · "+g.held+" у вас","trade",[g.id,1,"sell"],g.sellReason);
 }
 for(const p of w.plots.filter(p=>p.settlement===id)){const n=p.id.split(":").at(-1);if(p.owner==="city")add("Земля","Участок "+n+" · купить "+p.price,"buyPlot",[p.id]);else if(!p.kind){add("Земля","Продать "+n,"sellPlot",[p.id]);for(const [kind,b] of Object.entries(E.buildings))add("Земля",n+" проект: "+b.name,"plan",[p.id,kind]);}else if(p.stage<3){add("Земля",n+" строить "+E.buildings[p.kind].name,"build",[p.id,false]);add("Земля",n+" нанять строителя","build",[p.id,true]);}else{add("Земля",n+" улучшить","upgrade",[p.id]);if(p.kind!=="house")add("Земля",n+" производство","operate",[p.id]);}}
 if(w.institutions.some(i=>i.settlement===id&&i.type==="guild"))for(const [skill,name] of Object.entries(E.skills)){const m=h.memberships.some(m=>m.settlement===id&&m.skill===skill);add("Гильдия",name+(m?" · обучение":" · вступить"),m?"train":"join",[skill]);}
 for(const c of w.contracts.filter(c=>c.settlement===id&&["open","accepted"].includes(c.status))){if(c.status==="open")add("Заказы","Принять "+E.names[c.good]+" × "+c.qty,"accept",[c.id]);else{add("Заказы","Доставить "+E.names[c.good],"deliver",[c.id]);add("Заказы","Отказаться "+c.id,"cancel",[c.id]);}}
 const residents=E.settlementResidents(w,id);
 const residentCards=residents.map(r=>({id:r.id,name:r.name,job:E.jobs[r.job].name,skill:r.skill,relation:r.relation,hunger:r.hunger,age:r.age,activity:r.location}));
 for(const r of residents){
  const talk=r.lastTalk===w.day?"Уже разговаривали сегодня":"";
  const gift=r.lastGift===w.day?"Подарок уже передан":h.gold<2?"Нужно 2 монеты":"";
  const study=!E.jobs[r.job].skill||r.skill<5?"Нужен наставник с опытом 5":r.relation<6?"Нужно доверие 6":h.lastWorked===w.day||h.social.lastStudy===w.day?"Смена уже занята":h.gold<3?"Нужно 3 монеты":"";
  const petition=h.social.lastPetition===w.day?"Прошение уже подано":r.relation<10||h.reputation<1||r.opinions.mayor<40?"Нужны доверие 10, репутация 1 и недовольный гражданин":"";
  for(const [a,t,reason] of [["talk","разговор",talk],["gift","помощь · 2 мон.",gift],["study","учиться · 3 мон.",study],["petition","прошение",petition]])add("Жители",r.name+" · "+t,a,[r.id],reason);
 }
 const member=E.member(w,s);for(const [a,b] of Object.entries(E.blocs))if(!member)add("Политика","Вступить: "+b.name,"joinBloc",[a]);if(member){add("Политика","Собрание","campaign");add("Политика","Покинуть объединение","leaveBloc");add("Политика","Выдвинуться в совет","nominate",[],E.eligibility(w));}
 if(s.politics.heroTermEnd)for(const [a,b] of Object.entries(E.policies))add("Политика",b.name,"propose",[a]);
 for(const c of h.knowledge.cases.filter(c=>!c.paid)){
  const local=c.kingdom===k.id,days=Math.min(10,Math.max(2,Math.ceil(c.fine/2)));
  add("Право","Оплатить штраф · "+c.fine,"settle",[c.id],!local?"Дело в другом королевстве":h.gold<c.fine?"Недостаточно денег":"");
  add("Право","Отбыть наказание · "+days+" дн.","surrender",[c.id],local?"":"Дело в другом королевстве");
 }
 add("Вера и знания","Церковный обряд","rite");add("Вера и знания","Лицензия на магию","permit");for(const [a,b] of Object.entries(E.books))add("Вера и знания",b.name,"read",[a]);for(const [a,b] of Object.entries(E.studies))add("Вера и знания",b.name,"research",[a]);for(const [a,b] of Object.entries(E.spells))add("Вера и знания",b.name,"cast",[a]);
 for(const q of [10,20,40,60])add("Финансы","Заём "+q,"borrow",[q]);for(const l of h.finance.loans.filter(l=>l.balance&&l.settlement===id))add("Финансы","Погасить "+Math.min(10,l.balance),"repay",[l.id,Math.min(10,l.balance)]);
 for(const p of w.plots.filter(p=>p.settlement===id&&p.owner==="hero"&&p.stage===3&&E.recipes[p.kind])){const employee=w.employment.find(e=>e.plot===p.id);if(employee)add("Предприятия","Уволить "+employee.worker,"fire",[p.id]);else for(const r of residents.filter(r=>r.role==="adult"&&r.skill>=3&&r.relation>=6&&E.jobs[r.job].skill===E.recipes[p.kind].skill))add("Предприятия","Нанять "+r.name,"hire",[p.id,r.id]);}
 const a=E.warehouse(w,id);add("Логистика","Расширить склад","expand");add("Логистика","Сбор продукции: "+(a.collect?"на рынок":"на склад"),"collect",[!a.collect]);for(const g of E.goods){add("Логистика","Сложить "+E.names[g],"store",[g,1,"deposit"]);add("Логистика","Забрать "+E.names[g],"store",[g,1,"withdraw"]);if(a.cargo[g])for(const dest of E.neighbors(w))for(const mode of Object.keys(E.modes))add("Логистика",`Отправить ${E.names[g]} в ${dest.name} (${mode})`,"dispatch",[dest.id,g,1,mode]);}
 for(const other of w.kingdoms.filter(t=>t.id!==k.id))add("Дипломатия","Переговоры: "+other.name,"request",[other.id]);
 if(w.institutions.some(i=>i.settlement===id&&i.type==="shadow")){for(const r of residents.filter(r=>r.relation>=6&&r.role==="adult"))add("Право","Связь: "+r.name,"contact",[r.id]);for(const g of E.shadowGoods)for(const side of ["buy","sell"])add("Право",`${E.names[g]} · ${side==="buy"?"купить":"продать"} (теневой рынок)`,"shadowTrade",[g,1,side]);}
 for(const t of w.justice.trials.filter(t=>t.status==="pending"&&t.settlement===id))for(const a of ["none","self","counsel"])add("Право","Слушание "+t.id+" · "+a,"hearing",[t.id,a]);
 for(const i of h.gear.items){const b=E.catalog[i.id];for(const [a,t] of [["equip","надеть"],["repair","ремонт"],["sellGear","продать"]])add("Экипировка",b.name+" · "+t,a,[i.id]);}for(const slot of ["weapon","armor","shield"])if(h.gear.equipped[slot])add("Экипировка","Снять "+slot,"unequip",[slot]);for(const [id,b] of Object.entries(E.catalog))if(b.materials&&!h.gear.items.some(i=>i.id===id))for(let q=0;q<3;q++)add("Экипировка",b.name+" · "+E.qualities[q],"commissionQuality",[id,q],E.premiumReason(w,id,q));
 if(E.loot(w)){add("Экипировка","Забрать добычу","takeLoot");add("Экипировка","Продать добычу","sellGear",[E.loot(w).id,true]);add("Экипировка","Оставить добычу","discardLoot");}
 const hall=d.buildings.find(b=>["hall","elder"].includes(b.type));if(hall&&!h.room)walk("Служба","К ратуше",entrance(hall));
 if(h.service){add("Служба","Учебная смена","drill",[],E.serviceReason(w,"drill"));add("Служба","Уйти со службы","resign",[],E.serviceReason(w,"resign"));}else add("Служба","Поступить на службу","enlist",[],E.serviceReason(w,"enlist"));
 for(const kind of ["spar","patrol"])add("Служба",kind==="spar"?"Учебный поединок":"Опасный патруль","patrol",[kind],E.patrolReason(w,kind));
 if(w.version>=18){
 const office=w.governance.office;
 if(hall&&!h.room)walk("Управление","К ратуше для государственных дел",entrance(hall));
 if(!office)add("Управление","Получить полномочия главы поселения","appoint",[],E.officeReason(w,"appoint"));
 else {summary.push("Глава поселения: "+w.settlements.find(s=>s.id===office.settlement).name+" · срок до дня "+office.end);
 for(const [id,d] of Object.entries(E.decrees))add("Управление",d.name+" · "+d.cost+" из казны","decree",[id],E.officeReason(w,id));
 add("Управление","Административная смена · 4 монеты","administration",[],E.officeReason(w,"salary"));
 add("Управление","Сложить полномочия","resignOffice",[],E.officeReason(w,"resign"));}
 }
 if(w.version>=19){
 const province=w.provinces.find(p=>p.id===s.province),a=w.regional,office=a.office,group="Область";
 summary.push(province.name+" · областная казна "+province.treasury+" · стаж "+a.credits[province.id]+"/3");
 if(office)summary.push("Наместник: "+w.provinces.find(p=>p.id===office.province).name+" · срок до дня "+office.end);
 if(s.id===province.capital&&hall&&!h.room)walk(group,"К ратуше областной столицы",entrance(hall));
 if(!office)add(group,"Получить полномочия наместника","appointRegion",[],E.regionReason(w,"appointRegion"));
 else{
  add(group,"Сложить полномочия","resignRegion",[],E.regionReason(w,"resignRegion"));
  add(group,"Смена наместника · 6 монет","regionShift",[],E.regionReason(w,"regionShift"));
  const towns=w.settlements.filter(t=>t.province===office.province);
  for(const t of towns){
   add(group,t.name+" · дотация 15","regionGrant",[t.id],E.regionReason(w,"regionGrant",t.id));
   add(group,t.name+" · санитарная служба","regionBuild",[t.id],E.regionReason(w,"regionBuild",t.id));
   for(const a of towns.filter(a=>a.id!==t.id&&w.roads.some(r=>r.a===a.id&&r.b===t.id||r.b===a.id&&r.a===t.id)))add(group,a.name+" → "+t.name+" · 6 хлеба","regionSupply",[a.id,t.id],E.regionReason(w,"regionSupply",t.id,a.id));
  }
 }
 }
 if(w.version>=20){
 const a=w.delegation,office=w.regional.office,group="Главы поселений";
 const current=w.people.find(p=>p.id===s.ruler);
 summary.push("Глава поселения: "+(current?.name||"—"));
 if(office){
 const towns=w.settlements.filter(t=>t.province===office.province);
 for(const t of towns){
 const p=a.posts.find(p=>p.settlement===t.id);
 if(!p){for(const c of E.mayorCandidates(w,t.id).slice(0,5))add(group,t.name+" · "+c.name+" · лояльность "+c.loyalty,"appointMayor",[t.id,c.id],E.mayorReason(w,"appointMayor",t.id,c.id));}
 else{
 const official=w.people.find(x=>x.id===p.ruler);
 summary.push(t.name+" · "+official.name+" · лояльность "+p.loyalty+" · до дня "+p.end);
 for(const [k,v] of Object.entries(E.mayorAgendas))add(group,t.name+" · "+v.name,"mayorAgenda",[t.id,k],E.mayorReason(w,"mayorAgenda",t.id,k));
 add(group,t.name+" · отстранить главу","dismissMayor",[t.id],E.mayorReason(w,"dismissMayor",t.id));
 }
 }
 }
 }
 if(w.version>=21){
 const king=w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===s.province).kingdom),a=w.royal,o=a.office,group="Корона";
 const ruler=w.people.find(p=>p.id===king.ruler);summary.push(king.name+" · "+ruler.name+" · налог "+king.taxRate+"% · казна "+king.treasury);
 if(o)summary.push("Корона · легитимность "+o.legitimacy+"%");
 const castle=d.buildings.find(b=>b.type==="castle");
 if(s.id===king.capital&&castle&&!h.room)walk(group,"К королевскому замку",entrance(castle));
 if(!o)add(group,"Предъявить право на корону · стаж "+a.credits[king.id]+"/3","claimCrown",[],E.royalReason(w,"claimCrown"));
 else {
 add(group,"Отречься","abdicate",[],E.royalReason(w,"abdicate"));
 add(group,"Королевский приём · 8 монет","royalShift",[],E.royalReason(w,"royalShift"));
 const realm=w.kingdoms.find(k=>k.id===o.kingdom);
 for(const rate of [realm.taxRate-1,realm.taxRate+1])if(rate>=5&&rate<=20)add(group,"Установить налог "+rate+"%","royalTax",[rate],E.royalReason(w,"royalTax",rate));
 for(const law of E.royalLaws.filter(l=>l!==realm.law))add(group,"Закон: "+law,"royalLaw",[law],E.royalReason(w,"royalLaw",law));
 for(const p of w.provinces.filter(p=>p.kingdom===o.kingdom)){add(group,p.name+" · дотация 30","royalGrant",[p.id],E.royalReason(w,"royalGrant",p.id));for(const t of w.settlements.filter(s=>s.province===p.id))add(group,t.name+" · помощь населению","royalRelief",[t.id],E.royalReason(w,"royalRelief",t.id));}
 }
 }
 if(w.version>=22){
 const group="Королевский двор",o=w.royal.office;
 const p=w.provinces.find(p=>p.id===s.province),current=w.people.find(x=>x.id===p.ruler);summary.push("Наместник: "+current.name);
 if(o){for(const p of w.provinces.filter(p=>p.kingdom===o.kingdom)){
 const a=w.court.posts.find(a=>a.province===p.id);
 if(!a){for(const c of E.governorCandidates(w,p.id).slice(0,5))add(group,p.name+" · "+c.name+" · лояльность "+c.loyalty,"royalAppointGovernor",[p.id,c.id],E.courtReason(w,"royalAppointGovernor",p.id,c.id));}
 else{const name=w.people.find(x=>x.id===a.ruler).name;summary.push(p.name+" · "+name+" · лояльность "+a.loyalty+" · до дня "+a.end);for(const [k,v] of Object.entries(E.governorAgendas))add(group,p.name+" · "+v.name,"governorAgenda",[p.id,k],E.courtReason(w,"governorAgenda",p.id,k));add(group,p.name+" · отстранить наместника","royalDismissGovernor",[p.id],E.courtReason(w,"royalDismissGovernor",p.id));}
 }}
 }
 if(w.version===23){
 const f=w.families,group="Семья",spouse=f.kin.hero.spouse,children=w.residents.filter(r=>f.kin[r.id].parents.includes("hero"));
 if(spouse){const r=w.residents.find(r=>r.id===spouse);summary.push("Супруг: "+r.name+" · "+w.settlements.find(s=>s.id===r.settlement).name);add(group,"Поддержать семью · 3 монеты","familySupport",[spouse],E.familyReason(w,"familySupport",spouse));add(group,"Назначить супруга наследником","setHeir",[spouse],E.familyReason(w,"setHeir",spouse));}
 else{const church=d.buildings.find(b=>b.type==="church");if(church&&!h.room)walk(group,"К церкви для заключения брака",entrance(church));for(const c of E.familyCandidates(w).slice(0,8))add(group,c.name+" · брак · доверие "+c.relation,"marry",[c.id],E.familyReason(w,"marry",c.id));}
 for(const r of children){summary.push("Ребёнок: "+r.name+" · "+Math.floor(r.ageDays/360)+" лет"+(r.alive?"":" · умер"));if(r.alive&&r.ageDays>=18*360)add(group,r.name+" · назначить наследником","setHeir",[r.id],E.familyReason(w,"setHeir",r.id));}
 if(f.heir)summary.push("Наследник: "+w.residents.find(r=>r.id===f.heir).name);
 }
 // Expose existing eligible hiring actions in the selected resident's context as well.
 for(const a of groups["Предприятия"]||[])if(a.method==="hire")add("Жители",a.label+" · предприятие "+a.args[0].split(":").at(-1),a.method,a.args,a.reason);
 return {groups,summary,market,residentCards};
}
