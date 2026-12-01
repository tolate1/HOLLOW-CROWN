// HOLLOW CROWN 0.27 — enterable rooms and contextual stations.
function createInteriors(B,N){
 const clone=x=>JSON.parse(JSON.stringify(x)),fail=m=>{throw Error(m);};
 const furniture={
 treasury:[["counter","Стол казначея","budget"],["chest","Казённый сундук","inspect"]],
 hall:[["table","Стол совета","politics"],["shelf","Городские записи","inspect"]],
 elder:[["table","Стол старосты","politics"],["shelf","Записи поселения","inspect"]],
 church:[["altar","Алтарь","rite"],["bench","Скамьи","inspect"]],
 market:[["counter","Торговый прилавок","trade"],["crate","Товарные ящики","inspect"]],
 guild:[["table","Стол мастера","train"],["shelf","Реестр гильдии","inspect"]],
 library:[["shelf","Книжные полки","read"],["table","Письменный стол","inspect"]],
 castle:[["throne","Королевский зал","permit"],["table","Стол управления","budget"]],
 mint:[["anvil","Монетный пресс","inspect"],["chest","Запас металла","budget"]],
 sanitation:[["rack","Инструменты уборщика","clean"],["crate","Инвентарь службы","inspect"]],
 court:[["table","Судебный стол","court"],["bench","Место свидетелей","inspect"]],
 academy:[["table","Исследовательский стол","research"],["shelf","Архив формул","inspect"]],
 inn:[["bed","Кровать постояльца","inn"],["counter","Стойка трактирщика","inspect"]],
 credit:[["counter","Стол кредитора","credit"],["chest","Денежный сундук","inspect"]],
 warehouse:[["crate","Приёмка товаров","store"],["rack","Складские полки","inspect"]],
 jail:[["bench","Караульное помещение","inspect"],["rack","Реестр заключённых","inspect"]],
 house:[["bed","Кровать","home"],["table","Домашний стол","inspect"]],
 forge:[["anvil","Наковальня","produce"],["rack","Инструменты кузнеца","inspect"]],
 bakery:[["oven","Печь","produce"],["table","Стол пекаря","inspect"]],
 farm:[["rack","Сельские инструменты","produce"],["crate","Запасы фермы","inspect"]]
 };
 const spawn={x:100,y:132},exitPoint={x:100,y:132};
 function building(w,id){return B.district(w,w.hero.location).buildings.find(b=>b.id===id);}
 function allowed(b){return !!b&&b.stage===3&&!!furniture[b.type]&&(b.owner==="public"||b.owner==="hero");}
 function layout(w,id){const b=building(w,id);if(!allowed(b))fail("В здание нельзя войти");const level=b.level||1,defs=furniture[b.type],stations=defs.map(([kind,label,role],i)=>({id:"station:"+i,kind,label,role,x:18+i*112,y:24,w:52,h:26,approach:{x:44+i*112,y:58}}));if(level>=2)stations.push({id:"station:2",kind:"table",label:"Дополнительное оборудование",role:"inspect",x:74,y:82,w:52,h:24,approach:{x:100,y:114}});return {id:b.id,type:b.type,label:b.label,level,width:200,height:144,stations,buildings:stations,spawn:{...spawn},exit:{...exitPoint}};}
 const near=(a,b,r=6)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=r;
 function validate(w){if(w?.version!==13)fail("Неподдерживаемая версия хроники");B.validate({...w,version:12});const r=w.hero.room;if(r!==null){if(!r||w.justice.custody||typeof r.building!=="string"||!allowed(building(w,r.building)))fail("Недопустимый интерьер");const d=layout(w,r.building);if(!N.passable(d,r.x,r.y)||!near(w.hero.scene,N.entrance(building(w,r.building))))fail("Недопустимая позиция в помещении");}return true;}
 function migrate(old){if(old.version===13){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=13;w.hero.room=null;validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,k,args){validate(w);if(k==="travel"&&w.hero.room)fail("Сначала выйдите из здания");const n=B[k]({...w,version:12},...args);n.version=13;if(n.justice.custody||n.hero.location!==w.hero.location)n.hero.room=null;validate(n);return n;}
 function enter(w,id){validate(w);const b=building(w,id);if(w.hero.room||w.justice.custody||!allowed(b)||!near(w.hero.scene,N.entrance(b)))fail("Подойдите к входу доступного здания");const n=clone(w);n.hero.room={building:id,...spawn};validate(n);return n;}
 function leave(w){validate(w);if(!w.hero.room||!near(w.hero.room,exitPoint))fail("Подойдите к выходу");const n=clone(w);n.hero.room=null;validate(n);return n;}
 function recordStep(w,p){if(w.hero.room)return false;return B.recordStep(w,p);}
 function recordInteriorStep(w,p){const a=w.hero.room;if(!a||w.justice.custody||!p||Math.abs(a.x-p.x)+Math.abs(a.y-p.y)!==2||!N.passable(layout(w,a.building),p.x,p.y))return false;w.hero.room={building:a.building,x:p.x,y:p.y};return true;}
 function available(w){if(!w.hero.room)return [];return layout(w,w.hero.room.building).stations.filter(s=>near(w.hero.room,s.approach));}
 function actions(w,station){const r=w.hero.room;if(!r)return [];const s=layout(w,r.building).stations.find(s=>s.id===station);if(!s)return [];const b=building(w,r.building),a=[];
 const add=(id,label,method,args=[])=>a.push({id,label,method,args});
 if(s.role==="clean")add("clean","Начать смену уборщика","work",["cleaner"]);
 if(s.role==="inn")add("rest","Отдохнуть · 3 монеты","rest",["inn"]);
 if(s.role==="home")add("rest","Отдохнуть дома","rest",["home"]);
 if(s.role==="rite")add("rite","Совершить обряд · 2","rite");
 if(s.role==="read")for(const [id,q] of Object.entries(B.books))add("book:"+id,q.name+" · "+q.fee,"read",[id]);
 if(s.role==="research")for(const [id,q] of Object.entries(B.studies))add("study:"+id,q.name+" · "+q.fee,"research",[id]);
 if(s.role==="train")for(const skill of Object.keys(B.skills)){add("join:"+skill,"Вступить: "+B.skills[skill],"join",[skill]);add("train:"+skill,"Учиться: "+B.skills[skill],"train",[skill]);}
 if(s.role==="trade")for(const g of B.goods){add("buy:"+g,"Купить "+B.names[g]+" ×1","trade",[g,1,"buy"]);add("sell:"+g,"Продать "+B.names[g]+" ×1","trade",[g,1,"sell"]);}
 if(s.role==="store")for(const g of B.goods){add("deposit:"+g,"Сложить "+B.names[g],"store",[g,1,"deposit"]);add("withdraw:"+g,"Забрать "+B.names[g],"store",[g,1,"withdraw"]);}
 if(s.role==="credit"){add("borrow","Заём 10 монет","borrow",[10]);for(const l of w.hero.finance.loans.filter(l=>l.balance&&l.settlement===w.hero.location))add("repay:"+l.id,"Погасить "+Math.min(10,l.balance),"repay",[l.id,Math.min(10,l.balance)]);}
 if(s.role==="court"){add("clerk","Смена писаря","work",["clerk"]);add("advocate","Смена законника","work",["advocate"]);for(const t of w.justice.trials.filter(t=>t.status==="pending"&&t.settlement===w.hero.location))add("hearing:"+t.id,"Слушание с законником · 5","hearing",[t.id,"counsel"]);}
 if(s.role==="permit")add("permit","Получить лицензию · 10","permit");
 if(s.role==="politics")add("campaign","Провести собрание · 2","campaign");
 if(s.role==="produce")add("produce","Производственная смена","operate",[b.id]);
 return a;}
 function use(w,station,id){validate(w);if(!available(w).some(s=>s.id===station))fail("Подойдите к рабочему месту");const a=actions(w,station).find(a=>a.id===id);if(!a)fail("Действие недоступно здесь");return baseAction(w,a.method,a.args);}
 function describe(w,station){const r=w.hero.room;if(!r)return "";const s=layout(w,r.building).stations.find(s=>s.id===station),town=w.settlements.find(s=>s.id===w.hero.location);if(!s)return "";if(s.role==="budget"){const k=w.kingdoms.find(k=>k.id===w.provinces.find(p=>p.id===town.province).kingdom);return "Городская казна: "+town.treasury+" · королевская: "+k.treasury;}return s.label;}
 const api={...B,version:13,generate,encode,decode,validate,layout,allowed,enter,leave,recordStep,recordInteriorStep,available,actions,use,describe};
 for(const k of ["advance","travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender"])api[k]=(w,...args)=>baseAction(w,k,args);
 return Object.freeze(api);
}
function interiorSVG(d,p){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const stone=["treasury","castle","mint","court","jail","church","academy"].includes(d.type),floor=stone?"#55554c":"#66503b",wall=stone?"#78786c":"#785941";
 let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 144" role="group" aria-label="'+esc(d.label)+'" tabindex="0"><defs><pattern id="roomfloor" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="'+floor+'"/><path d="M0 0H20M0 10H20M10 0V10" stroke="#262c24" stroke-opacity=".35" stroke-width=".6"/></pattern><radialGradient id="roomlight"><stop stop-color="#f8c679" stop-opacity=".24"/><stop offset="1" stop-color="#f8c679" stop-opacity="0"/></radialGradient></defs><rect width="200" height="144" fill="#222820"/><rect x="4" y="4" width="192" height="136" fill="url(#roomfloor)"/><path d="M4 140V4H196V140H112V136H88V140Z" fill="none" stroke="'+wall+'" stroke-width="8"/><path d="M10 10H190" stroke="#a79572" stroke-opacity=".65"/><rect x="86" y="133" width="28" height="11" fill="#ad946a"/><path d="M90 140H110" stroke="#3a3025" stroke-width="2"/><circle cx="100" cy="30" r="95" fill="url(#roomlight)" pointer-events="none"/>';
 if(d.level>=2)a+='<path d="M65 70H135V126H65Z" fill="#78624c" stroke="#ad946a" stroke-dasharray="2 2" opacity=".6"/>';
 for(const s of d.stations){a+='<g data-station="'+esc(s.id)+'" transform="translate('+s.x+' '+s.y+')" role="button" tabindex="0" aria-label="'+esc(s.label)+'"><title>'+esc(s.label)+'</title><rect x="2" y="3" width="'+s.w+'" height="'+s.h+'" rx="2" fill="#241f19" opacity=".6"/>';
 const k=s.kind;
 if(k==="bed")a+='<rect width="52" height="26" rx="2" fill="#74563d" stroke="#332c24"/><rect x="3" y="3" width="46" height="20" fill="#a69b83"/><rect x="5" y="5" width="11" height="16" fill="#d8cbb1"/><rect x="18" y="3" width="31" height="20" fill="#64705b"/><path d="M23 3V23M43 3V23" stroke="#a1a48a"/>';
 else if(k==="shelf"||k==="rack") {a+='<rect width="52" height="26" fill="#57402b" stroke="#29271e"/><path d="M2 12H50M2 24H50" stroke="#aa8b60" stroke-width="2"/>';for(let i=0;i<8;i++)a+='<rect x="'+(4+i*6)+'" y="'+(3+i%2)+'" width="4" height="8" fill="'+["#a08756","#65715c","#85554b"][i%3]+'"/>';}
 else if(k==="anvil")a+='<rect x="5" y="17" width="42" height="8" fill="#614832"/><path d="M0 4H52L41 12H32V21H18V12H8Z" fill="#777d76" stroke="#363c38"/><path d="M6 4H45" stroke="#c1c2a8"/>';
 else if(k==="oven")a+='<rect width="52" height="26" rx="4" fill="#888377" stroke="#4b4539"/><path d="M17 25V14Q26 3 35 14V25Z" fill="#382a20"/><path d="M21 24L26 14L31 24" fill="#d28442"/>';
 else if(k==="chest"||k==="crate")a+='<rect width="52" height="26" rx="2" fill="#896c43" stroke="#392c20"/><path d="M3 4H49M5 22H47M10 1V25M42 1V25" stroke="#4f4230" stroke-width="3"/><rect x="23" y="9" width="6" height="8" fill="#c6a05d"/>';
 else if(k==="altar"||k==="throne")a+='<rect x="1" y="2" width="50" height="23" fill="#87816f" stroke="#403d33"/><path d="M8 5H44V21H8Z" fill="#8b5248"/><path d="M26 6V20M20 11H32" stroke="#c2aa68" stroke-width="2"/>';
 else a+='<rect width="52" height="26" rx="2" fill="#90704a" stroke="#3b2e23"/><path d="M3 5H49M3 21H49" stroke="#b89969"/><rect x="9" y="7" width="15" height="12" fill="#c5b795"/><path d="M11 10H21M11 13H21M11 16H18" stroke="#82745c" stroke-width=".8"/><rect x="34" y="8" width="9" height="8" fill="#555e4d"/>';
 a+='</g><circle cx="'+s.approach.x+'" cy="'+s.approach.y+'" r="2" fill="#bda778" opacity=".6"/>';}
 return a+'<g id="room-hero" transform="translate('+p.x+' '+p.y+')" pointer-events="none"><ellipse cy="3" rx="4" ry="2" fill="#222820"/><rect x="-2.5" y="-5" width="5" height="7" fill="#c8b47d" stroke="#42392b" stroke-width=".7"/><rect x="-2" y="-9" width="4" height="4" fill="#c29b77"/></g></svg>';
}
function mountInterior(host,w,api,N,act){
 const d=api.layout(w,w.hero.room.building);host.innerHTML=interiorSVG(d,w.hero.room);const map=host.querySelector("svg"),hero=map.querySelector("#room-hero"),controls=document.createElement("div"),status=document.createElement("p"),menu=document.createElement("div");controls.className="econ-line district-controls";menu.className="econ-line";status.setAttribute("aria-live","polite");let path=[],running=false;
 function btn(label,fn,root=controls){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;root.append(b);return b;}
 function refresh(){const p=w.hero.room;hero.setAttribute("transform","translate("+p.x+" "+p.y+")");menu.replaceChildren();const near=api.available(w);status.textContent=near.length?near.map(s=>api.describe(w,s.id)).join(" · "):d.label+" · уровень "+d.level;for(const s of near){const opts=api.actions(w,s.id);if(opts.length){const select=document.createElement("select");select.setAttribute("aria-label",s.label);for(const a of opts){const o=document.createElement("option");o.value=a.id;o.textContent=a.label;select.append(o);}menu.append(select);btn("Выполнить",()=>act(n=>api.use(n,s.id,select.value)),menu);}}if(Math.abs(p.x-d.exit.x)+Math.abs(p.y-d.exit.y)<=6)btn("Выйти на улицу",()=>act(n=>api.leave(n)),menu);}
 function step(next){if(api.recordInteriorStep(w,next))refresh();}
 function manual(dx,dy){path=[];step(N.move(d,w.hero.room,dx,dy));}
 function tick(){if(!host.isConnected||!path.length){running=false;return;}step(path.shift());requestAnimationFrame(tick);}
 function go(pos){const r=N.route(d,w.hero.room,pos);if(r){path=r;if(!running){running=true;requestAnimationFrame(tick);}}}
 host.hcGo=go;for(const g of map.querySelectorAll("[data-station]")){const s=d.stations.find(s=>s.id===g.getAttribute("data-station"));g.style.cursor="pointer";g.onclick=()=>go(s.approach);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();go(s.approach);}};}
 const dirs={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]};map.addEventListener("keydown",e=>{if(dirs[e.key]){e.preventDefault();manual(...dirs[e.key]);}});
 for(const [label,dx,dy] of [["←",-2,0],["↑",0,-2],["↓",0,2],["→",2,0]])btn(label,()=>manual(dx,dy));btn("К выходу",()=>go(d.exit));host.append(status,controls,menu);refresh();
}
const HCInteriors=createInteriors(typeof module!=='undefined'&&module.exports?require('./world26.js'):HCScene,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation);
if(typeof module!=='undefined'&&module.exports)module.exports={HCInteriors,interiorSVG};
