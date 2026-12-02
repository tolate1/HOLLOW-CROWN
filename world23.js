// HOLLOW CROWN 0.23 — physical inventory and delayed trade.
function createLogistics(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);};
 const goods=B.goods,empty=()=>Object.fromEntries(goods.map(g=>[g,0])),size=a=>goods.reduce((n,g)=>n+a[g],0),local=w=>w.settlements.find(s=>s.id===w.hero.location);
 const modes={cart:{name:"Повозка",capacity:12,fee:2},guarded:{name:"Охраняемая повозка",capacity:24,fee:4}};
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function hash(...parts){let h=2166136261;for(const c of JSON.stringify(parts))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;}
 function border(w,a,b){const k=id=>w.provinces.find(p=>p.id===w.settlements.find(s=>s.id===id).province).kingdom;const x=k(a),y=k(b);if(x===y||!w.diplomacy)return {blocked:false,fee:0,kingdom:y};const t=w.diplomacy.relations.find(t=>t.a===x&&t.b===y||t.a===y&&t.b===x);return {blocked:t?.state==="embargo",fee:t?.state==="pact"?1:3,kingdom:y};}
 function route(w,from,to){if(!w.settlements.some(s=>s.id===from)||!w.settlements.some(s=>s.id===to))return null;const prev=new Map([[from,null]]),q=[from];for(let i=0;i<q.length&&!prev.has(to);i++){for(const r of w.roads){const n=r.a===q[i]?r.b:r.b===q[i]?r.a:null;if(n!==null&&!prev.has(n)&&!border(w,q[i],n).blocked){prev.set(n,q[i]);q.push(n);}}}if(!prev.has(to))return null;const p=[];for(let x=to;x!==null;x=prev.get(x))p.push(x);return p.reverse();}
 function warehouse(w,id){return w.logistics.warehouses.find(a=>a.settlement===id);}
 function validCargo(a){return a&&goods.every(g=>ok(a[g]));}
 function validate(w){if(w?.version!==9)fail("Неподдерживаемая версия хроники");B.validate({...w,version:8});const l=w.logistics;if(!l||!Array.isArray(l.warehouses)||!Array.isArray(l.shipments)||!ok(l.nextShipment)||!ok(l.delivered)||!ok(l.lost))fail("Неверная логистика");
 const towns=new Set(w.settlements.map(s=>s.id)),seen=new Set();for(const a of l.warehouses){if(!towns.has(a.settlement)||seen.has(a.settlement)||![40,80,120].includes(a.capacity)||!validCargo(a.cargo)||size(a.cargo)>a.capacity||typeof a.collect!=="boolean")fail("Неверный склад");seen.add(a.settlement);}if(seen.size!==towns.size)fail("Не хватает складов");
 const ids=new Set(),pending=new Map();for(const s of l.shipments){if(!ok(s.id)||s.id>=l.nextShipment||ids.has(s.id)||!["hero","npc"].includes(s.owner)||!Object.hasOwn(modes,s.mode)||!Array.isArray(s.path)||s.path.length<2||new Set(s.path).size!==s.path.length||!s.path.every(t=>towns.has(t))||!s.path.slice(1).every((t,i)=>w.roads.some(r=>r.a===t&&r.b===s.path[i]||r.b===t&&r.a===s.path[i]))||!ok(s.leg)||s.leg>=s.path.length||!ok(s.departed)||s.departed>w.day||!ok(s.nextDay)||!ok(s.fee)||!ok(s.delay)||s.delay>1||!validCargo(s.cargo)||size(s.cargo)>modes[s.mode].capacity||!["moving","arrived"].includes(s.status))fail("Неверный караван");ids.add(s.id);
 if(s.status==="moving"){if(s.leg===s.path.length-1||s.nextDay<=w.day||!size(s.cargo))fail("Неверный маршрут");if(s.owner==="hero"){const dest=s.path.at(-1);pending.set(dest,(pending.get(dest)||0)+size(s.cargo));}}else if(size(s.cargo)||s.leg!==s.path.length-1)fail("Повторная доставка");}
 for(const a of l.warehouses)if(size(a.cargo)+(pending.get(a.settlement)||0)>a.capacity)fail("Переполнение резерва склада");return true;}
 function migrate(old){if(old.version===9){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=9;w.logistics={warehouses:w.settlements.map(s=>({settlement:s.id,capacity:40,cargo:empty(),collect:false})),shipments:[],nextShipment:0,delivered:0,lost:0};validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:8});n.version=9;validate(n);return n;}
 function reserved(w,id){return w.logistics.shipments.filter(s=>s.status==="moving"&&s.owner==="hero"&&s.path.at(-1)===id).reduce((n,s)=>n+size(s.cargo),0);}
 function room(w,id){const a=warehouse(w,id);return a.capacity-size(a.cargo)-reserved(w,id);}
 function store(w,g,q,side){validate(w);const n=clone(w),s=local(n),a=warehouse(n,s.id);if(!goods.includes(g)||!Number.isInteger(q)||q<1||q>24||!["deposit","withdraw"].includes(side))fail("Неверная операция");const from=side==="deposit"?n.hero.cargo:a.cargo,to=side==="deposit"?a.cargo:n.hero.cargo;if(from[g]<q||side==="deposit"&&room(n,s.id)<q)fail("Недостаточно товара или места");from[g]-=q;to[g]+=q;validate(n);return n;}
 function expand(w){validate(w);const n=clone(w),s=local(n),a=warehouse(n,s.id);if(a.capacity>=120)fail("Максимальный склад");const cost=a.capacity/2;pay(n.hero,"gold",s,"treasury",cost);a.capacity+=40;event(n,"Склад расширен");validate(n);return n;}
 function collect(w,value){validate(w);const n=clone(w);warehouse(n,n.hero.location).collect=!!value;validate(n);return n;}
 function quote(w,to,mode){const path=route(w,w.hero.location,to),m=modes[mode];if(!m||!path||path.length<2)return null;const duties=path.slice(1).map((id,i)=>border(w,path[i],id)).filter(t=>t.fee);const transport=(path.length-1)*m.fee;return {path,days:path.length-1,fee:transport+duties.reduce((n,t)=>n+t.fee,0),transport,duties,capacity:m.capacity};}
 function add(w,owner,path,mode,cargo,fee){w.logistics.shipments.push({id:w.logistics.nextShipment++,owner,path,mode,cargo,fee,leg:0,departed:w.day,nextDay:w.day+1,delay:0,status:"moving"});}
 function dispatch(w,to,g,q,mode){validate(w);const n=clone(w),s=local(n),a=warehouse(n,s.id),offer=quote(n,to,mode);if(!offer||!goods.includes(g)||!Number.isInteger(q)||q<1||q>offer.capacity||a.cargo[g]<q||room(n,to)<q||n.logistics.shipments.filter(s=>s.owner==="hero"&&s.status==="moving").length>=8)fail("Маршрут, груз или склад недоступны");if(n.hero.gold<offer.fee)fail("Недостаточно денег");pay(n.hero,"gold",s,"household",offer.transport);for(const d of offer.duties){pay(n.hero,"gold",n.kingdoms.find(k=>k.id===d.kingdom),"treasury",d.fee);n.diplomacy.tariffs+=d.fee;}a.cargo[g]-=q;const cargo=empty();cargo[g]=q;add(n,"hero",offer.path,mode,cargo,offer.fee);event(n,"Караван отправлен: "+B.names[g]+" × "+q);validate(n);return n;}
 function moveShipments(w){const l=w.logistics;for(const s of l.shipments){if(s.status!=="moving"||s.nextDay>w.day)continue;const from=w.settlements.find(t=>t.id===s.path[s.leg]),to=w.settlements.find(t=>t.id===s.path[s.leg+1]),risk=Math.min(35,4+Math.floor((from.unrest+to.unrest)/10)),roll=hash(w.seed,s.id,s.leg,w.day)%100;
 if(!s.delay&&roll<(s.mode==="guarded"?Math.floor(risk/3):risk)){s.delay=1;s.nextDay=w.day+1;if(s.owner==="hero")event(w,"Караван задержан на дороге");continue;}
 s.delay=0;s.leg++;s.nextDay=w.day+1;
 if(s.cargo.bread>1&&hash(w.seed,"spoil",s.id,s.leg)%100<20){s.cargo.bread--;w.account.goods.bread.consumed++;l.lost++;}
 if(s.leg===s.path.length-1){const dest=s.owner==="hero"?warehouse(w,to.id).cargo:to.stocks;for(const g of goods){dest[g]+=s.cargo[g];s.cargo[g]=0;}s.status="arrived";l.delivered++;if(s.owner==="hero")event(w,"Караван прибыл: "+to.name);}
 }l.shipments=l.shipments.filter(s=>s.status==="moving"||w.day-s.nextDay<30);}
 function npcTrade(w){const l=w.logistics;for(const r of w.roads){if(border(w,r.a,r.b).blocked)continue;if(l.shipments.some(s=>s.owner==="npc"&&s.status==="moving"&&s.path.includes(r.a)&&s.path.includes(r.b)))continue;const a=w.settlements.find(s=>s.id===r.a),b=w.settlements.find(s=>s.id===r.b);
 const opts=goods.map(g=>{const pa=B.price(a,g),pb=B.price(b,g),from=pa<=pb?a:b,to=from===a?b:a;const unit=Math.min(pa,pb),spread=Math.abs(pa-pb),need=Math.max(2,Math.floor(to.population/({grain:5,bread:10,ore:70,tools:100,wood:20,stone:20}[g]))),sourceNeed=Math.max(2,Math.ceil(need*from.population/to.population)),free=to.household-w.households.filter(h=>h.settlement===to.id).reduce((n,h)=>n+h.gold,0);const q=Math.min(12,Math.max(0,from.stocks[g]-sourceNeed*2),Math.max(0,need*3-to.stocks[g]),Math.max(0,Math.floor((free-2-border(w,from.id,to.id).fee)/unit)));return {g,from,to,unit,spread,q};}).filter(x=>x.spread>=1&&x.q>0).sort((a,b)=>b.spread*b.q-a.spread*a.q||a.g.localeCompare(b.g));
 const x=opts[0];if(!x)continue;pay(x.to,"household",x.from,"household",x.unit*x.q+2);const duty=border(w,x.from.id,x.to.id);if(duty.fee){pay(x.to,"household",w.kingdoms.find(k=>k.id===duty.kingdom),"treasury",duty.fee);w.diplomacy.tariffs+=duty.fee;}x.from.stocks[x.g]-=x.q;const cargo=empty();cargo[x.g]=x.q;add(w,"npc",[x.from.id,x.to.id],"cart",cargo,2);}
 }
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){
 // Reserve incoming space from automated production during the lower-level tick.
 const caps=n.logistics.warehouses.map(a=>[a.settlement,a.capacity]);for(const a of n.logistics.warehouses)a.capacity-=reserved(n,a.settlement);
 n=B.advance({...n,version:8},1);n.version=9;for(const [id,cap] of caps)warehouse(n,id).capacity=cap;
 moveShipments(n);npcTrade(n);
 }validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id)||w.hero.vitals.fatigue>=85||w.hero.vitals.health<=20)fail("Нет дороги или нужен отдых");const n=advance(w);n.hero.location=id;n.hero.vitals.fatigue=Math.min(100,n.hero.vitals.fatigue+8);event(n,"Прибытие: "+local(n).name);return n;}
 function district(w,id){const d=B.district(w,id),list=[...d.buildings],i=list.length;list.push({id:id+":warehouse",settlement:id,type:"warehouse",label:"Торговый склад",owner:"public",stage:3,level:warehouse(w,id).capacity/40,x:12+i%4*78,y:12+Math.floor(i/4)*70,w:58,h:46});return w.districtLayout===1?B.layoutDistrict(w,id,list):{...d,buildings:list,height:Math.ceil(list.length/4)*70+24};}
 const api={...B,version:9,modes,generate,encode,decode,validate,advance,travel,district,warehouse,room,route,quote,store,expand,collect,dispatch};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
const HCLogistics=createLogistics(typeof module!=='undefined'&&module.exports?require('./world22.js'):HCLivelihood);
if(typeof module!=='undefined'&&module.exports)module.exports=HCLogistics;
