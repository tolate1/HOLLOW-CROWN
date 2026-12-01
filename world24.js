// HOLLOW CROWN 0.24 — diplomacy and border economics.
function createDiplomacy(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),realm=(w,s)=>w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===s.province).kingdom);
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pair(w,a,b){return w.diplomacy.relations.find(t=>t.a===a&&t.b===b||t.a===b&&t.b===a);}
 function hash(...parts){let h=2166136261;for(const c of JSON.stringify(parts))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function state(score){return score>=70?"pact":score<=22?"embargo":"neutral";}
 function validate(w){if(w?.version!==10)fail("Неподдерживаемая версия хроники");B.validate({...w,version:9});const d=w.diplomacy;if(!d||!Array.isArray(d.relations)||!Array.isArray(d.requests)||!ok(d.tariffs)||!ok(d.lastRequest+1)||d.lastRequest>w.day)fail("Неверная дипломатия");const ids=new Set(w.kingdoms.map(k=>k.id)),pairs=new Set();
 for(const t of d.relations){const key=[t.a,t.b].sort().join("|");if(!ids.has(t.a)||!ids.has(t.b)||t.a===t.b||pairs.has(key)||!ok(t.score)||t.score>100||t.state!==state(t.score)||!ok(t.changed)||t.changed>w.day)fail("Неверные отношения");pairs.add(key);}if(pairs.size!==ids.size*(ids.size-1)/2)fail("Не хватает отношений");
 const requests=new Set();for(const q of d.requests){const key=q.from+"|"+q.to;if(!pair(w,q.from,q.to)||!ok(q.day)||q.day>w.day||!["pending","approved","rejected"].includes(q.status)||q.status==="pending"&&requests.has(key))fail("Неверное прошение");if(q.status==="pending")requests.add(key);}return true;}
 function migrate(old){if(old.version===10){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=10;w.diplomacy={relations:[],requests:[],tariffs:0,lastRequest:-1};for(let i=0;i<w.kingdoms.length;i++)for(let j=i+1;j<w.kingdoms.length;j++){const a=w.kingdoms[i],b=w.kingdoms[j],score=35+hash(w.seed,a.id,b.id)%46;w.diplomacy.relations.push({a:a.id,b:b.id,score,state:state(score),changed:w.day});}validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:9});n.version=10;validate(n);return n;}
 function request(w,to){validate(w);const n=clone(w),s=local(n),k=realm(n,s),t=pair(n,k.id,to);if(!t||s.id!==k.capital||!s.politics.heroTermEnd||n.hero.legalStatus==="wanted"||n.hero.politics.influence<5||n.diplomacy.lastRequest===n.day||n.diplomacy.requests.some(q=>q.from===k.id&&q.to===to&&q.status==="pending"))fail("Нужны полномочия советника столицы и влияние 5");if(n.hero.gold<5)fail("Недостаточно денег");n.hero.gold-=5;k.treasury+=5;n.diplomacy.lastRequest=n.day;n.diplomacy.requests.push({from:k.id,to,day:n.day,status:"pending"});event(n,"Подано прошение о торговых переговорах");validate(n);return n;}
 function change(w,t,delta){const old=t.state;t.score=clamp(t.score+delta);t.state=state(t.score);if(t.state!==old){t.changed=w.day;event(w,w.kingdoms.find(k=>k.id===t.a).name+" / "+w.kingdoms.find(k=>k.id===t.b).name+": "+({neutral:"нейтралитет",pact:"торговый договор",embargo:"эмбарго"}[t.state]));}}
 function tick(w){if(w.day%30!==0)return;const d=w.diplomacy;for(const t of d.relations){const towns=w.settlements.filter(s=>[t.a,t.b].includes(realm(w,s).id)),grievance=towns.reduce((n,s)=>n+s.grievances.crown,0)/towns.length;const delta=(grievance>=65?-4:grievance<25?3:0)+hash(w.seed,t.a,t.b,w.day)%7-3;change(w,t,delta);}
 for(const q of d.requests.filter(q=>q.status==="pending")){const t=pair(w,q.from,q.to),k=w.kingdoms.find(k=>k.id===q.from),cap=w.settlements.find(s=>s.id===k.capital);if(t.score>=35&&cap.grievances.crown<75&&w.hero.legalStatus!=="wanted"){change(w,t,12);q.status="approved";}else q.status="rejected";event(w,"Торговые переговоры: "+(q.status==="approved"?"приняты":"отклонены"));}d.requests=d.requests.filter(q=>q.status==="pending"||w.day-q.day<=120);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:9},1);n.version=10;tick(n);}validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id)||w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20)fail("Нет дороги или нужен отдых");const n=advance(w);n.hero.location=id;n.hero.vitals.fatigue=Math.min(100,n.hero.vitals.fatigue+8);event(n,"Прибытие: "+local(n).name);return n;}
 const api={...B,version:10,generate,encode,decode,validate,advance,travel,pair,request};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
const HCDiplomacy=createDiplomacy(typeof module!=='undefined'&&module.exports?require('./world23.js'):HCLogistics);
if(typeof module!=='undefined'&&module.exports)module.exports=HCDiplomacy;
