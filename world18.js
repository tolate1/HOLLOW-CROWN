// HOLLOW CROWN 0.18 — civic authority, currency and building levels.
// Geometry is versioned independently from the save schema. Old saves retain their exact map.
function layoutDistrict(w,id,list){
 if(w.districtLayout!==1)return {settlement:id,cols:4,width:320,height:Math.ceil(list.length/4)*70+24,buildings:list.map((b,i)=>({...b,x:12+(i%4)*78,y:12+Math.floor(i/4)*70,w:58,h:46}))};
 const town=w.settlements.find(s=>s.id===id),cols=town.type==="деревня"?3:town.type==="столица"?5:4;
 let seed=2166136261;for(const c of String(w.seed)+":"+id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const variation=(n,k)=>((Math.imul(seed^n,1597334677)>>>12)%k);
 const xs=[16],axis=Math.floor(cols/2);
 for(let i=1;i<cols;i++)xs.push(xs[i-1]+82+2*variation(i,5)+(i===axis?26:0));
 const width=xs.at(-1)+58+18,rows=Math.max(1,Math.ceil(list.length/cols)),ys=[12];
 for(let i=1;i<rows;i++)ys.push(ys[i-1]+74+2*variation(i+17,6)+(i===1?26:0));
 const height=ys.at(-1)+76,shift=row=>row===0?0:2*variation(row+41,5)-4;
 const buildings=list.map((b,i)=>({...b,x:xs[i%cols]+shift(Math.floor(i/cols)),y:ys[Math.floor(i/cols)],w:58,h:46}));
 const roads=[],taskPoints=[];
 const road=(x,y,w,h,kind="street")=>roads.push({x,y,w,h,kind});
 road(4,4,8,height-8);
 for(let i=1;i<cols;i++){
  const left=xs[i-1]+58,right=xs[i],gap=right-left,mid=left+gap/2;
  const rw=i===axis?gap-12:12;
  road(mid-rw/2,4,rw,height-8,i===axis?"avenue":"lane");
 }
 road(width-12,4,8,height-8);
 for(let i=0;i<rows;i++){
  const y=ys[i]+50;road(4,y,width-8,14);
  for(const x of [6,...xs.map(x=>x+28+shift(i)),width-6])taskPoints.push({x,y:y+2});
 }
 // Open civic square connected to both the transverse street and the central avenue.
 if(rows>1){
  const center=(xs[axis-1]+58+xs[axis])/2,span=Math.min(154,width-16);
  road(Math.round(center-span/2),ys[0]+50,span,ys[1]-ys[0]-56,"square");
 }
 return {settlement:id,cols,width,height,layout:1,buildings,roads,taskPoints};
}
function createCivic(B){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,clamp=x=>Math.max(0,Math.min(100,x)),fail=m=>{throw Error(m);};
 const types={treasury:"Городская казна",hall:"Ратуша",elder:"Дом старосты",church:"Церковь",market:"Рынок",guild:"Гильдия",library:"Библиотека",castle:"Королевский замок",mint:"Монетный двор",sanitation:"Двор уборщиков"};
 const local=w=>w.settlements.find(s=>s.id===w.hero.location),region=(w,s)=>w.provinces.find(p=>p.id===s.province),king=(w,s)=>w.kingdoms.find(k=>k.id===region(w,s).kingdom);
 const event=(w,text)=>{w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();};
 function pay(a,ak,b,bk,n){if(!ok(n)||a[ak]<n)fail("Недостаточно денег");a[ak]-=n;b[bk]+=n;}
 function consume(w,bag,g,n){if(!ok(n)||bag[g]<n)fail("Недостаточно ресурса: "+B.names[g]);bag[g]-=n;(g==="wood"||g==="stone"?w.materialLedger:w.account.goods)[g].consumed+=n;}
 function expected(w,s){const t=["treasury",s.type==="деревня"?"elder":"hall","church","sanitation"];if(s.type!=="деревня")t.push("market","guild","library");if(king(w,s).capital===s.id)t.push("castle","mint");return t;}
 function civic(w,s,type){return w.civicBuildings.find(b=>b.settlement===s.id&&b.type===type);}
 function mintAuthority(w,k,r){
 const terms=w.royal?.terms;if(!Array.isArray(terms))return r.authority===k.ruler;
 const mandate=terms.find(t=>t.kingdom===k.id&&r.day>t.start&&(t.end===null||r.day<=t.end));
 const expected=mandate?mandate.authority:k.id+":ruler";
 return r.authority===expected&&w.people.some(p=>p.id===expected&&p.scope===k.id);
 }
 function validate(w){
 if(w?.version!==4)fail("Неподдерживаемая версия хроники");B.validate({...w,version:3});
 const c=w.currency;if(!c||![c.initial,c.issued,c.archivedIssued].every(ok)||!Array.isArray(c.records)||c.records.length>120||c.initial+c.issued!==w.account.money||w.account.money!==B.totals(w).money||c.archivedIssued+c.records.reduce((n,r)=>n+r.amount,0)!==c.issued)fail("Нарушена история эмиссии");
 const mints=new Set();for(const r of c.records){const k=w.kingdoms.find(k=>k.id===r.kingdom);if(!k||r.settlement!==k.capital||!mintAuthority(w,k,r)||!ok(r.day)||r.day>w.day||r.day%30!==0||r.day===0||!ok(r.amount)||r.amount<1||r.ore!==Math.ceil(r.amount/5)||mints.has(k.id+":"+r.day))fail("Недопустимая эмиссия");mints.add(k.id+":"+r.day);}
 if(!Array.isArray(w.civicBuildings))fail("Нет зданий");
 const ids=new Set(),ss=new Map(w.settlements.map(s=>[s.id,s]));
 for(const b of w.civicBuildings){const s=ss.get(b.settlement);if(!s||!expected(w,s).includes(b.type)||b.id!==s.id+":civic:"+b.type||ids.has(b.id)||!ok(b.level)||b.level<1||b.level>3)fail("Неверное общественное здание");ids.add(b.id);}
 for(const s of w.settlements){if(!expected(w,s).every(t=>ids.has(s.id+":civic:"+t))||!ok(s.dirt)||s.dirt>100||!s.grievances||!["mayor","nobility","crown"].every(k=>ok(s.grievances[k])&&s.grievances[k]<=100)||!ok(s.cleaningPaid)||!ok(s.cleaningShifts))fail("Неверное состояние города");}
 for(const p of w.plots)if(!ok(p.level)||p.level>3||(p.stage===3?p.level<1:p.level!==0))fail("Неверный уровень постройки");return true;
 }
 function migrate(old){if(old.version===4){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=4;w.currency={initial:w.account.money,issued:0,archivedIssued:0,records:[]};w.civicBuildings=[];
 for(const s of w.settlements){s.dirt=12+(s.population%17);s.grievances={mayor:Math.floor(s.unrest/2),nobility:Math.floor(s.unrest/3),crown:Math.floor(s.unrest/4)};s.cleaningPaid=0;s.cleaningShifts=0;for(const t of expected(w,s))w.civicBuildings.push({id:s.id+":civic:"+t,settlement:s.id,type:t,level:t==="castle"?2:1});}
 for(const p of w.plots)p.level=p.stage===3?1:0;validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:3});n.version=4;for(const p of n.plots)if(p.stage===3&&p.level===0)p.level=1;validate(n);return n;}
 function cost(level){return {wood:4*level,stone:5*level,tools:level,gold:12*level};}
 function payUpgrade(w,s,b,fund){const c=cost(b.level);if(fund.treasury<c.gold||["wood","stone","tools"].some(g=>s.stocks[g]<c[g]))return false;for(const g of ["wood","stone","tools"])consume(w,s.stocks,g,c[g]);pay(fund,"treasury",s,"household",c.gold);b.level++;event(w,s.name+": "+types[b.type]+" — уровень "+b.level);return true;}
 function mint(w,k){const s=w.settlements.find(s=>s.id===k.capital),m=civic(w,s,"mint"),pop=w.settlements.filter(t=>region(w,t).kingdom===k.id).reduce((n,t)=>n+t.population,0);
 const target=Math.max(150,Math.floor(pop/9)),amount=Math.min(Math.max(0,target-k.treasury),20*m.level,5*s.stocks.ore);
 if(amount<=0)return;const ore=Math.ceil(amount/5);consume(w,s.stocks,"ore",ore);k.treasury+=amount;w.account.money+=amount;w.currency.issued+=amount;
 w.currency.records.push({day:w.day,kingdom:k.id,settlement:s.id,authority:k.ruler,amount,ore});if(w.currency.records.length>120)w.currency.archivedIssued+=w.currency.records.shift().amount;event(w,k.name+": монетный двор выпустил "+amount+" монет");}
 function decisions(w){
 for(const s of w.settlements){const p=region(w,s),k=king(w,s),yard=civic(w,s,"sanitation");
 s.dirt=clamp(s.dirt+Math.max(1,Math.ceil(s.population/550)));
 if(s.dirt>=20&&s.treasury>=12){const wage=2+yard.level;pay(s,"treasury",s,"household",wage);s.dirt=clamp(s.dirt-5*yard.level);s.cleaningPaid+=wage;}
 const g=s.grievances,before={...g};
 g.mayor=clamp(g.mayor+(s.dirt>=45?2:s.dirt<25?-1:0)+(s.hunger>=30?2:0)+(s.treasury<8?1:0));
 g.nobility=clamp(g.nobility+(s.hunger>=35?2:s.hunger<15?-1:0)+(p.treasury>100&&s.hunger>=30?1:0));
 g.crown=clamp(g.crown+(s.hunger>=40?2:s.hunger<15?-1:0)+(k.taxRate>=16?1:k.taxRate<=8?-1:0));
 for(const [key,label] of [["mayor","местной власти"],["nobility","знати"],["crown","короны"]])if(before[key]<65&&g[key]>=65)event(w,s.name+": протест против "+label);
 if(w.day%7===0){
 if(g.mayor>=55||s.dirt>=45){if(yard.level<3&&s.treasury>=45)payUpgrade(w,s,yard,s);else if(s.treasury>=15){pay(s,"treasury",s,"household",5);s.dirt=clamp(s.dirt-6);g.mayor=clamp(g.mayor-4);}}
 if(g.nobility>=55&&p.treasury>=20){pay(p,"treasury",s,"household",10);g.nobility=clamp(g.nobility-4);event(w,s.name+": областная знать выделила помощь");}
 if(s.treasury>=110&&s.dirt<30){const b=[civic(w,s,"treasury"),civic(w,s,s.type==="деревня"?"elder":"hall")].find(b=>b.level<3);if(b)payUpgrade(w,s,b,s);}
 }}
 if(w.day%30===0)for(const k of w.kingdoms){const towns=w.settlements.filter(s=>region(w,s).kingdom===k.id),avg=towns.reduce((n,s)=>n+s.grievances.crown,0)/towns.length;
 if(avg>=50&&k.taxRate>5&&w.royal?.office?.kingdom!==k.id){k.taxRate--;event(w,k.name+": налог снижен до "+k.taxRate+"%");}
 const cap=towns.find(s=>s.id===k.capital);mint(w,k);
 if(k.treasury>=250&&avg<40){const b=[civic(w,cap,"castle"),civic(w,cap,"mint")].find(b=>b.level<3);if(b)payUpgrade(w,cap,b,k);}
 }}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail("Можно пропустить от 1 до 30 дней");let n=clone(w);for(let i=0;i<days;i++){n=B.advance({...n,version:3},1);n.version=4;decisions(n);}validate(n);return n;}
 function offers(w){const s=local(w),wage=2+Math.min(4,Math.floor((w.hero.skills.cleaning||0)/5));return [...B.offers(w),{id:"cleaner",name:"Уборщик улиц",skill:"cleaning",wage,reason:w.hero.lastWorked===w.day?"Смена уже завершена":s.treasury<wage?"В казне нет денег":s.dirt<5?"Город уже чист":""}];}
 function work(w,id){if(id!=="cleaner")return baseAction(w,n=>B.work(n,id));validate(w);const j=offers(w).find(j=>j.id===id);if(j.reason)fail(j.reason);const n=clone(w),s=local(n);pay(s,"treasury",n.hero,"gold",j.wage);s.dirt=clamp(s.dirt-8-Math.min(6,n.hero.skills.cleaning||0));s.grievances.mayor=clamp(s.grievances.mayor-2);s.cleaningPaid+=j.wage;s.cleaningShifts++;n.hero.skills.cleaning=(n.hero.skills.cleaning||0)+1;n.hero.lastWorked=n.day;event(n,"Уборка улиц: заработано "+j.wage+" монет");validate(n);return n;}
 function travel(w,id){validate(w);if(!B.neighbors(w).some(s=>s.id===id))fail("Нет прямой дороги");const n=advance(w);n.hero.location=id;event(n,"Прибытие: "+local(n).name);return n;}
 function upgrade(w,id){validate(w);const n=clone(w),p=n.plots.find(p=>p.id===id);if(!p||p.owner!=="hero"||p.settlement!==n.hero.location||p.stage!==3||p.level>=3||n.hero.lastWorked===n.day)fail("Улучшение недоступно");const c=cost(p.level);for(const g of ["wood","stone","tools"])consume(n,n.hero.cargo,g,c[g]);pay(n.hero,"gold",local(n),"household",c.gold);p.level++;n.hero.lastWorked=n.day;event(n,B.buildings[p.kind].name+": уровень "+p.level);validate(n);return n;}
 function operate(w,id){validate(w);const p=w.plots.find(p=>p.id===id);let n=baseAction(w,x=>B.operate(x,id));if(p.level>1){const extra=p.level-1;if(p.kind==="forge"){consume(n,n.hero.cargo,"ore",2*extra);n.hero.cargo.tools+=extra;n.account.goods.tools.produced+=extra;}if(p.kind==="bakery"){consume(n,n.hero.cargo,"grain",extra);n.hero.cargo.bread+=extra;n.account.goods.bread.produced+=extra;}if(p.kind==="farm"){n.hero.cargo.grain+=2*extra;n.account.goods.grain.produced+=2*extra;}}validate(n);return n;}
 function district(w,id){const s=w.settlements.find(s=>s.id===id);if(!s)fail("Нет поселения");const list=[...w.civicBuildings.filter(b=>b.settlement===id).map(b=>({...b,label:types[b.type],owner:"public",stage:3})),...w.plots.filter(p=>p.settlement===id).map(p=>({...p,type:p.kind||"plot",label:p.kind?B.buildings[p.kind].name:"Участок"}))];return layoutDistrict(w,id,list);}
 const api={...B,version:4,types,generate,encode,decode,validate,advance,offers,work,travel,upgrade,operate,cost,district,layoutDistrict};
 for(const k of ["trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
function districtSVG(d){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function building(b){const {x,y,w,h,level:l,type:t,stage}=b;const color=["castle","mint","treasury"].includes(t)?"#a8a397":t==="church"?"#b6b5a0":"#a68b69",roof=t==="church"?"#596a70":t==="castle"?"#646b6b":"#775044";let a='<g transform="translate('+x+' '+y+')" data-level="'+l+'" data-type="'+esc(t)+'"><title>'+esc(b.label)+' · '+(l?"ур. "+l:"этап "+stage)+'</title><rect width="'+w+'" height="'+h+'" rx="1" fill="#546342" stroke="'+(b.owner==="hero"?"#d3b46b":"#77775c")+'"/>';
 if(!l&&stage===0)return a+'<path d="M5 5H53V40H5Z" fill="none" stroke="#96936a" stroke-dasharray="3 3"/></g>';
 if(!l&&stage===1)return a+'<rect x="7" y="12" width="44" height="27" fill="#898879" stroke="#c0b9a2"/></g>';
 if(!l&&stage===2)return a+'<path d="M8 38V12H50V38Z M8 12L29 3L50 12" fill="#9d8765" stroke="#554738" stroke-width="2"/><path d="M14 38V12M44 38V12M8 24H50" stroke="#69543e" stroke-width="2"/></g>';
 const hh=16+l*5,top=39-hh;
 a+='<rect x="8" y="'+top+'" width="43" height="'+hh+'" fill="'+color+'" stroke="#514c40"/><path d="M5 '+top+' L29 '+(top-9)+' L54 '+top+' Z" fill="'+roof+'" stroke="#423e36"/><rect x="25" y="29" width="9" height="10" fill="#44413a"/>';
 for(let i=0;i<l;i++)a+='<rect x="13" y="'+(top+4+i*6)+'" width="6" height="4" fill="#394748"/><rect x="40" y="'+(top+4+i*6)+'" width="6" height="4" fill="#394748"/>';
 if(t==="castle"){for(const xx of [4,44])a+='<path d="M'+xx+' 37V7h3V3h4v4h4V3h3v34Z" fill="#858b84" stroke="#4b514a"/>';}
 if(t==="church")a+='<path d="M29 5V-2M25 1H33" stroke="#d4bd7d" stroke-width="2"/>';
 if(t==="treasury"||t==="mint")a+='<circle cx="29" cy="'+(top+6)+'" r="4" fill="#c2a15d" stroke="#6e603b"/>';
 if(t==="market")a+='<path d="M6 22H53L49 29H10Z" fill="#a88c4e" stroke="#6b5d3c"/>';
 if(l>=2)a+='<rect x="5" y="38" width="50" height="3" fill="#ada38d"/><path d="M9 '+(top+2)+'H50" stroke="#d2c2a0"/>';
 if(l===3)a+='<path d="M8 28H50M22 '+top+'V37M36 '+top+'V37" stroke="#655746" stroke-width="2"/><rect x="1" y="23" width="8" height="17" fill="'+color+'" stroke="#514c40"/>';return a+'</g>';}
 let body='<rect width="'+d.width+'" height="'+d.height+'" fill="#3d5038"/>';if(d.layout===1){for(const r of d.roads)body+='<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="'+(r.kind==="square"?"#a29479":"#8d8266")+'"/>';}else{for(let i=0;i<Math.ceil(d.buildings.length/d.cols);i++)body+='<rect x="0" y="'+(i*70+59)+'" width="'+d.width+'" height="13" fill="#8d8266"/>';for(let i=1;i<d.cols;i++)body+='<rect x="'+(i*78-2)+'" y="0" width="9" height="'+d.height+'" fill="#8d8266"/>';}return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+d.width+' '+d.height+'" role="img" aria-label="Схема городских зданий">'+body+d.buildings.map(building).join("")+'</svg>';
}
const HCCivic=createCivic(typeof module!=='undefined'&&module.exports?require('./world17.js'):HCSociety);
if(typeof module!=='undefined'&&module.exports)module.exports={HCCivic,districtSVG};
