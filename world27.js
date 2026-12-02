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
 // Independent layout revision preserves existing room saves.
 const plans={"house":[124,100,[[12,20,32,20],[78,34,28,18]]],"inn":[168,116,[[14,20,36,22],[104,26,44,20]]],"church":[152,180,[[54,20,44,24],[24,80,40,18]]],"library":[172,128,[[12,20,44,24],[106,62,38,22]]],"forge":[140,116,[[18,42,32,20],[94,20,30,24]]],"bakery":[146,112,[[18,20,36,26],[86,42,40,20]]],"market":[192,138,[[62,22,68,24],[18,72,40,24]]],"guild":[168,128,[[56,24,44,22],[114,66,34,22]]],"hall":[180,148,[[66,24,48,24],[18,76,38,22]]],"elder":[128,108,[[14,24,36,20],[78,38,32,20]]],"castle":[204,188,[[80,20,44,26],[26,84,48,24]]],"treasury":[144,112,[[20,24,44,24],[94,48,28,20]]],"mint":[156,122,[[20,44,38,24],[102,20,32,24]]],"sanitation":[136,104,[[14,20,38,22],[82,40,32,20]]],"court":[176,146,[[60,22,56,24],[24,76,48,20]]],"academy":[180,140,[[20,34,48,24],[118,22,42,26]]],"credit":[144,108,[[20,24,46,22],[98,40,28,20]]],"warehouse":[192,144,[[18,30,52,30],[128,60,44,28]]],"jail":[144,130,[[18,26,42,20],[98,62,30,24]]],"farm":[146,108,[[16,24,38,24],[90,44,36,20]]]};
 const partitions={"house":["v",54,54,78],"inn":["v",76,56,84],"forge":["v",60,56,84],"library":["h",56,64,96],"church":["h",62,62,90],"market":["h",60,82,114],"guild":["h",58,70,100],"hall":["h",62,74,106],"castle":["h",66,84,120],"court":["h",60,72,104],"warehouse":["v",86,80,110],"jail":["h",58,56,88]};
 function roomWalls(type,width,height){
  const spec=partitions[type];if(!spec)return [];
  const [axis,pos,gapStart,gapEnd]=spec,limit=axis==="h"?width:height;
  const wall=(start,end,i)=>axis==="h"?{id:"wall:"+i,kind:"partition",x:start,y:pos,w:end-start,h:4}:{id:"wall:"+i,kind:"partition",x:pos,y:start,w:4,h:end-start};
  return [wall(0,gapStart,0),wall(gapEnd,limit,1)];
 }
 // Approved furniture footprints; no dynamic search in the movement hot path.
 const furnishings={"church":[["bench",90,80,40,14],["bench",90,112,40,14],["chest",14,18,18,14]],"library":[["shelf",112,16,44,22],["shelf",12,84,38,20],["table",72,88,26,16]],"market":[["crate",14,20,24,18],["crate",150,22,22,18],["counter",132,84,42,18]],"guild":[["rack",12,20,28,20],["bench",118,20,30,12],["table",18,82,32,18]],"hall":[["bench",12,20,34,14],["bench",132,20,34,14],["bench",120,80,36,14]],"house":[["chest",12,72,22,14],["rack",82,12,24,12]],"inn":[["bed",14,74,34,20],["table",112,68,34,18]],"forge":[["crate",16,18,24,16],["rack",100,80,24,18]],"bakery":[["crate",18,74,26,18],["table",92,14,32,18]],"castle":[["bench",18,26,42,16],["bench",146,26,42,16],["chest",148,92,28,18],["table",26,132,42,20]],"treasury":[["chest",14,70,26,18],["shelf",98,16,28,18]],"elder":[["chest",16,72,24,16]],"mint":[["crate",18,16,26,16],["table",100,72,32,18]],"sanitation":[["crate",18,70,26,16],["rack",92,16,24,14]],"court":[["bench",12,22,30,14],["bench",132,22,30,14],["bench",118,84,38,14]],"academy":[["shelf",12,78,42,20],["table",116,80,38,22]],"credit":[["shelf",94,12,30,18],["chest",18,74,22,14]],"warehouse":[["crate",14,90,36,24],["crate",122,16,42,24],["rack",140,112,34,16]],"jail":[["bench",16,84,34,16],["rack",106,20,24,18]],"farm":[["crate",14,70,26,18],["rack",98,14,32,18]]};
 function planRoom(b,revision){
 const level=b.level||1,defs=furniture[b.type];if(!defs)fail("Неизвестный тип помещения");
 let width=200,height=144,stations,walls=[],fixtures=[],entry={...spawn};
 if(revision===1||revision===2||revision===3){
 const [w,h,slots]=plans[b.type];width=w;height=h;
 if(revision>=2)walls=roomWalls(b.type,width,height);
 if(revision===3)fixtures=furnishings[b.type].map(([kind,x,y,w,h],i)=>({id:'fixture:'+i,kind,x,y,w,h}));
 stations=defs.map(([kind,label,role],i)=>{const [x,y,w,h]=slots[i];return {id:"station:"+i,kind,label,role,x,y,w,h,approach:{x:x+Math.floor(w/4)*2,y:y+h+8}};});
 if(level>=2){const y=height+4;stations.push({id:"station:2",kind:"table",label:"Дополнительное оборудование",role:"inspect",x:14,y,w:34,h:20,approach:{x:30,y:y+28}});height+=48;}
 entry={x:Math.floor(width/4)*2,y:height-12};
 }else{
 stations=defs.map(([kind,label,role],i)=>({id:"station:"+i,kind,label,role,x:18+i*112,y:24,w:52,h:26,approach:{x:44+i*112,y:58}}));
 if(level>=2)stations.push({id:"station:2",kind:"table",label:"Дополнительное оборудование",role:"inspect",x:74,y:82,w:52,h:24,approach:{x:100,y:114}});
 }
 return {id:b.id,type:b.type,label:b.label,level,width,height,stations,buildings:revision>=2?[...stations,...walls,...fixtures]:stations,...(revision>=2?{walls}:{}),...(revision===3?{fixtures}:{}),spawn:{...entry},exit:{...entry}};
 }
 function layout(w,id){const b=building(w,id);if(!allowed(b))fail("В здание нельзя войти");return planRoom(b,w.roomLayout);}
 const near=(a,b,r=6)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=r;
 function validate(w){if(w?.version!==13)fail("Неподдерживаемая версия хроники");B.validate({...w,version:12});const r=w.hero.room;if(r!==null){if(!r||w.justice.custody||typeof r.building!=="string"||!allowed(building(w,r.building)))fail("Недопустимый интерьер");const d=layout(w,r.building);if(!N.passable(d,r.x,r.y)||!near(w.hero.scene,N.entrance(building(w,r.building))))fail("Недопустимая позиция в помещении");}return true;}
 function migrate(old){if(old.version===13){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=13;w.hero.room=null;validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,k,args){validate(w);if(k==="travel"&&w.hero.room)fail("Сначала выйдите из здания");const n=B[k]({...w,version:12},...args);n.version=13;if(n.justice.custody||n.hero.location!==w.hero.location)n.hero.room=null;validate(n);return n;}
 function enter(w,id){validate(w);const b=building(w,id);if(w.hero.room||w.justice.custody||!allowed(b)||!near(w.hero.scene,N.entrance(b)))fail("Подойдите к входу доступного здания");const n=clone(w);n.hero.room={building:id,...layout(w,id).spawn};validate(n);return n;}
 function leave(w){validate(w);if(!w.hero.room||!near(w.hero.room,layout(w,w.hero.room.building).exit))fail("Подойдите к выходу");const n=clone(w);n.hero.room=null;validate(n);return n;}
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
 const api={...B,version:13,generate,encode,decode,validate,layout,planRoom,allowed,enter,leave,recordStep,recordInteriorStep,available,actions,use,describe};
 for(const k of ["advance","travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender"])api[k]=(w,...args)=>baseAction(w,k,args);
 return Object.freeze(api);
}
function interiorSVG(d,p){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const stone=["treasury","castle","mint","court","jail","church","academy"].includes(d.type),floor=stone?"#55554c":"#66503b",wall=stone?"#78786c":"#785941";
 let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+d.width+' '+d.height+'" role="group" aria-label="'+esc(d.label)+'" tabindex="0"><defs><pattern id="roomfloor" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="'+floor+'"/><path d="M0 0H20M0 10H20M10 0V10" stroke="#262c24" stroke-opacity=".35" stroke-width=".6"/></pattern><radialGradient id="roomlight"><stop stop-color="#f8c679" stop-opacity=".24"/><stop offset="1" stop-color="#f8c679" stop-opacity="0"/></radialGradient></defs><g transform="scale('+(d.width/200)+' '+(d.height/144)+')"><rect width="200" height="144" fill="#222820"/><rect x="4" y="4" width="192" height="136" fill="url(#roomfloor)"/><path d="M4 140V4H196V140H112V136H88V140Z" fill="none" stroke="'+wall+'" stroke-width="8"/><path d="M10 10H190" stroke="#a79572" stroke-opacity=".65"/><rect x="86" y="133" width="28" height="11" fill="#ad946a"/><path d="M90 140H110" stroke="#3a3025" stroke-width="2"/><circle cx="100" cy="30" r="95" fill="url(#roomlight)" pointer-events="none"/>';
 if(d.level>=2)a+='<path d="M65 70H135V126H65Z" fill="#78624c" stroke="#ad946a" stroke-dasharray="2 2" opacity=".6"/>';
 a+='</g>';
 for(const wall of d.walls||[])a+='<rect x="'+wall.x+'" y="'+wall.y+'" width="'+wall.w+'" height="'+wall.h+'" fill="#8d8069" stroke="#40392e" stroke-width=".8"/>';
 a+='<rect x="'+(d.exit.x-8)+'" y="'+(d.height-6)+'" width="16" height="6" fill="#ad946a"/>';
 for(const s of d.fixtures||[]){const c=s.kind==='shelf'||s.kind==='rack'?'#66503b':s.kind==='bed'?'#a69b83':'#8c704e';a+='<g transform="translate('+s.x+' '+s.y+')"><rect width="'+s.w+'" height="'+s.h+'" rx="1" fill="'+c+'" stroke="#40392e"/><path d="M2 3H'+(s.w-2)+'M2 '+(s.h-3)+'H'+(s.w-2)+'" stroke="#b49a72" stroke-width="1"/>';if(s.kind==='shelf'||s.kind==='rack'){for(let x=3;x<s.w-3;x+=4)a+='<rect x="'+x+'" y="4" width="2" height="'+(s.h-8)+'" fill="#9a8a6c"/>';}a+='</g>';}
 for(const s of d.stations){a+='<g data-station="'+esc(s.id)+'" transform="translate('+s.x+' '+s.y+')" role="button" tabindex="0" aria-label="'+esc(s.label)+'"><title>'+esc(s.label)+'</title><rect x="0" y="0" width="'+s.w+'" height="'+s.h+'" rx="2" fill="#241f19" opacity=".6"/><g transform="scale('+(s.w/52)+' '+(s.h/26)+')">';
 const k=s.kind;
 if(k==="bed")a+='<rect width="52" height="26" rx="2" fill="#74563d" stroke="#332c24"/><rect x="3" y="3" width="46" height="20" fill="#a69b83"/><rect x="5" y="5" width="11" height="16" fill="#d8cbb1"/><rect x="18" y="3" width="31" height="20" fill="#64705b"/><path d="M23 3V23M43 3V23" stroke="#a1a48a"/>';
 else if(k==="shelf"||k==="rack") {a+='<rect width="52" height="26" fill="#57402b" stroke="#29271e"/><path d="M2 12H50M2 24H50" stroke="#aa8b60" stroke-width="2"/>';for(let i=0;i<8;i++)a+='<rect x="'+(4+i*6)+'" y="'+(3+i%2)+'" width="4" height="8" fill="'+["#a08756","#65715c","#85554b"][i%3]+'"/>';}
 else if(k==="anvil")a+='<rect x="5" y="17" width="42" height="8" fill="#614832"/><path d="M0 4H52L41 12H32V21H18V12H8Z" fill="#777d76" stroke="#363c38"/><path d="M6 4H45" stroke="#c1c2a8"/>';
 else if(k==="oven")a+='<rect width="52" height="26" rx="4" fill="#888377" stroke="#4b4539"/><path d="M17 25V14Q26 3 35 14V25Z" fill="#382a20"/><path d="M21 24L26 14L31 24" fill="#d28442"/>';
 else if(k==="chest"||k==="crate")a+='<rect width="52" height="26" rx="2" fill="#896c43" stroke="#392c20"/><path d="M3 4H49M5 22H47M10 1V25M42 1V25" stroke="#4f4230" stroke-width="3"/><rect x="23" y="9" width="6" height="8" fill="#c6a05d"/>';
 else if(k==="altar"||k==="throne")a+='<rect x="1" y="2" width="50" height="23" fill="#87816f" stroke="#403d33"/><path d="M8 5H44V21H8Z" fill="#8b5248"/><path d="M26 6V20M20 11H32" stroke="#c2aa68" stroke-width="2"/>';
 else a+='<rect width="52" height="26" rx="2" fill="#90704a" stroke="#3b2e23"/><path d="M3 5H49M3 21H49" stroke="#b89969"/><rect x="9" y="7" width="15" height="12" fill="#c5b795"/><path d="M11 10H21M11 13H21M11 16H18" stroke="#82745c" stroke-width=".8"/><rect x="34" y="8" width="9" height="8" fill="#555e4d"/>';
 a+='</g></g><circle cx="'+s.approach.x+'" cy="'+s.approach.y+'" r="2" fill="#bda778" opacity=".6"/>';}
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
