// HOLLOW CROWN 0.28 — day phases and scheduled citizen movement.
function createDayCycle(B,N,positions){
 const clone=x=>JSON.parse(JSON.stringify(x)),fail=m=>{throw Error(m);};
 const phases=[{name:"Утро",hour:"06:00"},{name:"День",hour:"12:00"},{name:"Вечер",hour:"18:00"},{name:"Ночь",hour:"00:00"}];
 function validate(w){if(w?.version!==14)fail("Неподдерживаемая версия хроники");B.validate({...w,version:13});if(!Number.isInteger(w.phase)||w.phase<0||w.phase>=phases.length)fail("Неверное время суток");return true;}
 function migrate(old){if(old.version===14){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=14;w.phase=0;validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,k,args){validate(w);const n=B[k]({...w,version:13},...args);n.version=14;if(k==="advance"||k==="travel")n.phase=0;validate(n);return n;}
 function nextPhase(w){validate(w);if(w.phase===3)return baseAction(w,"advance",[1]);const n=clone(w);n.phase++;validate(n);return n;}
 function schedule(w,d,phase=w.phase){
 if(!Number.isInteger(phase)||phase<0||phase>3)fail("Неверная фаза");
 const local=B.settlementResidents(w,d.settlement),market=d.buildings.find(b=>b.type==="market"),church=d.buildings.find(b=>b.type==="church"),employees=new Map(w.employment.map(e=>[e.worker,e.plot])),tasks=new Map();
 const people=local.map(p=>{let location="home",activity=phase===3?"Сон":"Дома";
 if(phase===1){location=p.location;activity=({work:"Работа",home:"Дома",church:"Служба",street:"Забастовка"})[location];if(location==="work"&&employees.has(p.id))tasks.set(p.id,employees.get(p.id));}
 if(phase===2&&p.role==="adult"&&p.piety>=60&&church){location="church";activity="Вечерняя служба";}
 else if(phase===2&&p.role==="adult"&&market&&p.job!=="retired"){location="work";activity="На рынке";tasks.set(p.id,market.id);}
 return {...p,location,activity};});
 const lookup=new Map(people.map(p=>[p.id,p]));
 const proxy={settlementResidents:()=>people,worksite:(world,p)=>tasks.get(p.id)||B.worksite(world,p)};
 return positions(w,d,proxy,N).map(p=>({...p,activity:lookup.get(p.id).activity}));
 }
 function paths(w,d,from,to){const target=schedule(w,d,to),old=new Map(schedule(w,d,from).map(p=>[p.id,p]));return target.map(p=>{const a=old.get(p.id)||p;return {id:p.id,start:{x:a.x,y:a.y},end:{x:p.x,y:p.y},route:N.route(d,a,p)||[]};});}
 const api={...B,version:14,phases,generate,encode,decode,validate,nextPhase,schedule,paths};
 for(const k of ["advance","travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use"])api[k]=(w,...args)=>baseAction(w,k,args);
 return Object.freeze(api);
}
const ResidentMotion={key:null,positions:new Map(),token:0};
function mountScheduledResidents(host,w,d,E,N,act){
 const map=host.querySelector("svg"),ns="http://www.w3.org/2000/svg",key=w.seed+":"+d.settlement,targets=E.schedule(w,d),group=document.createElementNS(ns,"g"),state=new Map();group.setAttribute("aria-label","Жители района");
 const old=ResidentMotion.key===key?ResidentMotion.positions:new Map();ResidentMotion.key=key;ResidentMotion.positions=new Map();const token=++ResidentMotion.token;
 const make=(tag,attrs)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));return a;};
 for(const p of targets){const g=make("g",{role:"button",tabindex:0,"aria-label":p.name+" · "+p.activity});g.style.cursor="pointer";const title=make("title",{});title.textContent=p.name+" · "+p.activity;g.append(title,make("ellipse",{cx:0,cy:1,rx:2.5,ry:1.4,fill:"#273124"}),make("rect",{x:-1.6,y:-4,width:3.2,height:4,fill:p.location==="street"?"#a56c55":p.location==="church"?"#a1a0b7":"#859076"}),make("rect",{x:-1.3,y:-6,width:2.6,height:2,fill:"#c9a580"}),make("circle",{r:4,fill:"transparent"}));
 const start=old.get(p.id)||p,route=N.route(d,start,p),pos=route?{x:start.x,y:start.y}:{x:p.x,y:p.y};const a={g,p,pos,route:route||[],index:0};state.set(p.id,a);ResidentMotion.positions.set(p.id,pos);g.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
 const talk=()=>{const q=w.hero.scene;if(w.hero.room||Math.abs(q.x-a.pos.x)+Math.abs(q.y-a.pos.y)>10){document.querySelector("#status").textContent="Подойдите ближе к "+p.name;return;}if(w.phase===3){document.querySelector("#status").textContent="Ночное время: жители отдыхают";return;}act(n=>E.talk(n,p.id));};g.onclick=talk;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();talk();}};group.append(g);}
 map.insertBefore(group,map.lastElementChild);
 if(w.phase===3||w.phase===2){const tint=make("rect",{width:d.width,height:d.height,fill:w.phase===3?"#18253c":"#a06b38",opacity:w.phase===3?.24:.12,"pointer-events":"none"});map.insertBefore(tint,group);}
 let last=0;function frame(ts){if(!host.isConnected||ResidentMotion.token!==token)return;if(ts-last<40){requestAnimationFrame(frame);return;}last=ts;let moving=false;for(const [id,a] of state){if(a.index<a.route.length){const p=a.route[a.index++];a.pos=p;ResidentMotion.positions.set(id,p);a.g.setAttribute("transform","translate("+p.x+" "+p.y+")");moving=true;}}if(moving)requestAnimationFrame(frame);}
 if([...state.values()].some(a=>a.route.length))requestAnimationFrame(frame);
}
const HCDayCycle=createDayCycle(typeof module!=='undefined'&&module.exports?require('./world27.js').HCInteriors:HCInteriors,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,typeof module!=='undefined'&&module.exports?require('./world20.js').residentPositions:residentPositions);
if(typeof module!=='undefined'&&module.exports)module.exports=HCDayCycle;
