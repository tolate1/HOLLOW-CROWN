// HOLLOW CROWN 0.20 — civic factions, elections and bounded policy budgets.
function createPolitics(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const blocs={crown:{name:"Сторонники короны",aim:"Порядок и лояльность"},commons:{name:"Союз горожан",aim:"Чистые улицы и доступная еда"},guilds:{name:"Ремесленный союз",aim:"Работа и развитие торговли"},faith:{name:"Церковная община",aim:"Помощь бедным"},reform:{name:"Сторонники реформ",aim:"Снижение налогов и подотчётность"}};
 const policies={clean:{name:"Благоустройство",cost:9},food:{name:"Продовольственная помощь",cost:12},trade:{name:"Поддержка ремесла",cost:10},charity:{name:"Помощь семьям",cost:8},audit:{name:"Проверка расходов",cost:6}};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),region=(w,s)=>w.provinces.find(p=>p.id===s.province),king=(w,s)=>w.kingdoms.find(k=>k.id===region(w,s).kingdom);
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function hash(...parts){let h=2166136261;for(const c of JSON.stringify(parts))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function faction(p){if(p.role==="child")return null;if(p.opinions.crown>=65||p.opinions.nobility>=70)return "reform";if(p.piety>=72)return "faith";if(["smith","bake","merchant","mason","scribe"].includes(p.job))return "guilds";if(p.opinions.mayor>=35||p.hunger>=35||["cleaner","farm","wood","unemployed"].includes(p.job))return "commons";return "crown";}
 function census(w,s){const rows=Object.fromEntries(Object.keys(blocs).map(k=>[k,0]));for(const p of B.settlementResidents(w,s.id)){const f=faction(p);if(f)rows[f]++;}return rows;}
 function council(w,s){return s.politics;}
 function validate(w){
 if(w?.version!==6)fail("Неподдерживаемая версия хроники");B.validate({...w,version:5});
 if(!w.hero.politics||!Array.isArray(w.hero.politics.memberships)||!ok(w.hero.politics.influence)||!ok(w.hero.politics.lastAction+1)||w.hero.politics.lastAction>w.day)fail("Неверные политические данные героя");
 const ss=new Map(w.settlements.map(s=>[s.id,s])),seen=new Set();for(const m of w.hero.politics.memberships){if(!ss.has(m.settlement)||seen.has(m.settlement)||!Object.hasOwn(blocs,m.bloc))fail("Неверное членство");seen.add(m.settlement);}
 for(const s of w.settlements){const c=council(w,s);if(!c||!ok(c.term)||!ok(c.nextElection)||c.nextElection<=w.day||!ok(c.policyCount)||!ok(c.spent)||!ok(c.heroVotes)||!ok(c.lastElection)||c.lastElection>w.day||!Object.hasOwn(blocs,c.leading)||!Array.isArray(c.candidates)||c.candidates.length>1||!Array.isArray(c.history)||c.history.length>12||!ok(c.heroTermEnd)||!ok(c.lastPolicy+1)||c.lastPolicy>w.day)fail("Неверный совет");
 if(c.heroTermEnd!==0&&c.heroTermEnd!==c.nextElection)fail("Неверный срок советника");if(c.candidates.some(x=>x!=="hero"))fail("Неверный кандидат");for(const h of c.history){if(!ok(h.day)||h.day>w.day||!ok(h.votes)||!ok(h.total)||h.votes>h.total||typeof h.won!=="boolean")fail("Неверные выборы");}}
 return true;
 }
 function migrate(old){if(old.version===6){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=6;w.hero.politics={memberships:[],influence:0,lastAction:-1};for(const s of w.settlements){const counts=census(w,s);s.politics={term:0,nextElection:(Math.floor(w.day/30)+1)*30,leading:Object.keys(blocs).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b))[0],heroVotes:0,heroTermEnd:0,candidates:[],lastElection:w.day,lastPolicy:-1,policyCount:0,spent:0,history:[]};}validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:5});n.version=6;validate(n);return n;}
 function member(w,s){return w.hero.politics.memberships.find(m=>m.settlement===s.id);}
 function dailyAction(w){if(w.hero.politics.lastAction===w.day)fail("Сегодня политическое действие уже совершено");w.hero.politics.lastAction=w.day;}
 function joinBloc(w,id){validate(w);const n=clone(w),s=local(n);if(!Object.hasOwn(blocs,id)||member(n,s)||n.hero.legalStatus==="wanted")fail("Вступление недоступно");dailyAction(n);n.hero.politics.memberships.push({settlement:s.id,bloc:id});event(n,"Вступление: "+blocs[id].name);validate(n);return n;}
 function leaveBloc(w){validate(w);const n=clone(w),s=local(n);if(!member(n,s)||s.politics.candidates.includes("hero")||s.politics.heroTermEnd)fail("Нельзя выйти во время кандидатуры или срока");dailyAction(n);n.hero.politics.memberships=n.hero.politics.memberships.filter(m=>m.settlement!==s.id);event(n,"Выход из объединения");validate(n);return n;}
 function campaign(w){validate(w);const n=clone(w),s=local(n),m=member(n,s);if(!m||n.hero.legalStatus==="wanted")fail("Нужно членство");dailyAction(n);pay(n.hero,"gold",s,"household",2);const supporters=B.settlementResidents(n,s.id).filter(p=>faction(p)===m.bloc).sort((a,b)=>b.relation-a.relation||a.id.localeCompare(b.id)).slice(0,4);for(const p of supporters)p.relation=Math.min(100,p.relation+2);n.hero.politics.influence+=1;event(n,"Собрание: "+blocs[m.bloc].name);validate(n);return n;}
 function eligibility(w){const s=local(w),m=member(w,s);return !m?"Нужно членство":w.hero.legalStatus==="wanted"?"Требуется легальный статус":w.hero.reputation<2?"Нужна репутация 2":(w.hero.skills.literacy||0)<2?"Нужна грамотность 2":w.hero.politics.influence<3?"Нужно влияние 3":s.politics.candidates.includes("hero")?"Кандидатура уже подана":s.politics.heroTermEnd?"Вы уже советник":w.hero.politics.lastAction===w.day?"Действие уже совершено":"";}
 function nominate(w){validate(w);const reason=eligibility(w);if(reason)fail(reason);const n=clone(w),s=local(n);dailyAction(n);s.politics.candidates=["hero"];event(n,"Герой выдвинут в местный совет");validate(n);return n;}
 function election(w,s){const c=s.politics,counts=census(w,s),m=member(w,s),eligible=B.settlementResidents(w,s.id).filter(p=>p.role!=="child"),total=eligible.length;let votes=0;const ran=c.candidates.includes("hero")&&m&&w.hero.legalStatus!=="wanted";
 if(ran){for(const p of eligible){const score=(faction(p)===m.bloc?35:0)+Math.max(0,p.relation)*.8+Math.min(20,w.hero.politics.influence*2)+Math.min(15,w.hero.reputation*3);if(hash(w.seed,s.id,p.id,w.day)%100<score)votes++;}}
 const won=!!ran&&total>0&&votes>=Math.ceil(total*.5);c.heroVotes=votes;c.term++;c.lastElection=w.day;c.nextElection=w.day+30;c.heroTermEnd=won?c.nextElection:0;c.candidates=[];c.leading=won?m.bloc:Object.keys(blocs).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b))[0];c.history.push({day:w.day,votes,total,won});if(c.history.length>12)c.history.shift();if(ran)event(w,s.name+": выборы совета — "+votes+"/"+total+(won?", герой избран":", герой не избран"));}
 function executePolicy(w,s,id,hero){const p=policies[id],c=s.politics;if(!p||s.treasury<p.cost)return false;
 const needy=B.settlementResidents(w,s.id).filter(x=>x.role!=="child").sort((a,b)=>b.hunger-a.hunger||a.id.localeCompare(b.id));
 if(id==="food"&&s.stocks.bread<6)return false;
 if(id==="trade"&&!w.institutions.some(i=>i.settlement===s.id&&i.type==="guild"))return false;
 if(id==="charity"&&!needy.length)return false;
 if(id==="trade"){pay(s,"treasury",w.institutions.find(i=>i.settlement===s.id&&i.type==="guild"),"treasury",p.cost);}
 else {pay(s,"treasury",s,"household",p.cost);}
 if(id==="clean"){s.dirt=clamp(s.dirt-14);s.grievances.mayor=clamp(s.grievances.mayor-5);}
 if(id==="food"){s.stocks.bread-=6;w.account.goods.bread.consumed+=6;for(const a of needy.slice(0,6))a.hunger=clamp(a.hunger-8);s.grievances.mayor=clamp(s.grievances.mayor-3);}
 if(id==="charity"){const families=[...new Set(needy.map(a=>a.household))].slice(0,4);for(const h of families)w.households.find(x=>x.id===h).gold+=2;}
 if(id==="audit"){s.grievances.mayor=clamp(s.grievances.mayor-4);s.grievances.nobility=clamp(s.grievances.nobility-2);}
 c.lastPolicy=w.day;c.policyCount++;c.spent+=p.cost;if(hero)w.hero.politics.influence++;event(w,s.name+": совет — "+p.name);return true;}
 function propose(w,id){validate(w);const n=clone(w),s=local(n);if(s.politics.heroTermEnd<=n.day||n.hero.legalStatus==="wanted"||s.politics.lastPolicy===n.day)fail("Нужно быть действующим советником; одна мера в день");dailyAction(n);if(!executePolicy(n,s,id,true))fail("Не хватает бюджета или ресурсов");validate(n);return n;}
 function tick(w){for(const s of w.settlements){const c=s.politics;if(w.day===c.nextElection)election(w,s);if(w.day%7===0&&c.lastPolicy!==w.day&&!c.heroTermEnd){const id=s.dirt>=40?"clean":s.hunger>=35?"food":c.leading==="guilds"?"trade":c.leading==="faith"?"charity":c.leading==="reform"?"audit":null;if(id&&s.treasury>=policies[id].cost+12)executePolicy(w,s,id,false);}}}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:5},1);n.version=6;tick(n);}validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 const api={...B,version:6,blocs,policies,generate,encode,decode,validate,advance,travel,faction,census,member,joinBloc,leaveBloc,campaign,eligibility,nominate,propose};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
function residentPositions(w,d,E,N){
 const homes=new Map(w.households.map(h=>[h.id,h])),byId=new Map(d.buildings.map(b=>[b.id,b])),church=d.buildings.find(b=>b.type==="church"),people=E.settlementResidents(w,d.settlement),out=[],occupied=new Set();
 const offsets=[];for(let ring=0;ring<=5;ring++)for(let dy=-ring;dy<=ring;dy++)for(let dx=-ring;dx<=ring;dx++)if(Math.max(Math.abs(dx),Math.abs(dy))===ring)offsets.push([dx*6,dy*6]);
 for(const p of people){const h=homes.get(p.household),home=byId.get(d.settlement+":home:"+h.home)||byId.get(d.settlement+":plot:"+h.home),work=byId.get(E.worksite(w,p)),site=p.location==="church"?church:p.location==="work"?work:p.location==="street"?d.buildings.find(b=>b.type==="hall"||b.type==="elder"):home;const a=site?N.entrance(site):N.start;let pos=null;
 for(const [dx,dy] of offsets){const x=a.x+dx,y=a.y+dy,key=x+","+y;if(N.passable(d,x,y)&&!occupied.has(key)&&out.every(p=>Math.max(Math.abs(p.x-x),Math.abs(p.y-y))>=6)){pos={x,y};occupied.add(key);break;}}
 if(!pos){for(let y=4;y<d.height-4&&!pos;y+=2)for(let x=4;x<d.width-4&&!pos;x+=2){const key=x+","+y;if(N.passable(d,x,y)&&!occupied.has(key)){pos={x,y};occupied.add(key);}}}
 if(pos)out.push({id:p.id,name:p.name,job:p.job,location:p.location,site:site?.id||null,...pos});
 }return out;
}
const HCPolitics=createPolitics(typeof module!=='undefined'&&module.exports?require('./world19.js'):HCPopulation);
if(typeof module!=='undefined'&&module.exports)module.exports={HCPolitics,residentPositions};
