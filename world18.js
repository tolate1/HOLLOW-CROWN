// HOLLOW CROWN 0.18 — civic authority, currency and building levels.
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
 function macroDistrict(d,hash){
 // Stable append-only plot order; row positions depend on settlement identity, not building stage or level.
 const salt=hash(d.settlement),kind=d.townType==="деревня"?"village":d.townType==="столица"?"capital":"town";
 const max=kind==="village"?3:kind==="capital"?5:4,width=24+max*76+20;
 const buildings=[],streets=[],spine=[{x:6,y:0}];let cursor=0,row=0,top=14;
 while(cursor<d.buildings.length){
  const n=hash(salt+':row:'+row),capacity=Math.max(2,max-(row%3===1?1:0)),lane=top+62+(n%3)*2;
  let x=22+2*(n%5),points=[{x:6,y:lane}],first=x;
  for(let col=0;col<capacity&&cursor<d.buildings.length;col++,cursor++){
   const b=d.buildings[cursor],v=hash(b.id),landmark=/:civic:(castle|church|hall)$/.test(b.id);
   const bw=landmark?64:44+2*(v%8),bh=landmark?50:38+2*(Math.floor(v/8)%6);
   const bx=x+2*(Math.floor(v/48)%3),by=lane-10-bh-2*(Math.floor(v/144)%3);
   const e={x:bx+2*Math.floor(bw/4),y:lane};
   buildings.push({...b,x:bx,y:by,w:bw,h:bh,footprint:{x:bx,y:by,w:bw,h:bh},entrance:e});
   points.push(e);x+=76;
  }
  points.push({x:Math.min(width-4,x-12),y:lane+2*((n%3)-1)});
  streets.push({kind:row%3===0?"main":"lane",points});
  spine.push({x:6,y:lane});
  top=lane+24+2*(n%4);row++;
 }
 const height=top+8;spine.push({x:6,y:height});
 streets.push({kind:"main",points:spine});
 const square=buildings.find(b=>b.type==="hall"||b.type==="elder");
 const plaza=square?{x:square.entrance.x-19,y:square.entrance.y-5,w:38,h:18}:null;
 return {...d,layoutVersion:3,layoutKind:kind,width,height,cols:max,buildings,streets,plaza};
 }
 function compactDistrict(d,hash){
 // Geometry is immutable for a given settlement and stable when institutions are appended.
 const salt=hash(d.settlement),kind=d.townType==='деревня'?'village':d.townType==='столица'?'capital':'town';
 const width=kind==='village'?336:kind==='capital'?620:480,pattern=kind==='village'?[4,3,4,3]:kind==='capital'?[7,6,8,7]:[5,6,4,5];
 const buildings=[],streets=[],spine=[];let cursor=0,row=0,lane=76,plaza=null;
 while(cursor<d.buildings.length){
  const n=hash(salt+':compact:'+row),axis=2*Math.round((width/2+2*((n%7)-3))/2),capacity=pattern[row%pattern.length],left=[],right=[];
  spine.push({x:axis,y:lane});
  for(let col=0;col<capacity&&cursor<d.buildings.length;col++,cursor++){
   const b=d.buildings[cursor],v=hash(b.id),landmark=/:civic:(castle|church|hall|elder)$/.test(b.id),side=col%2===0?-1:1,rank=Math.floor(col/2);
   const bw=landmark?62:42+2*(v%8),bh=landmark?50:38+2*(Math.floor(v/8)%6);
   const cx=axis+side*(50+70*rank)+2*((Math.floor(v/48)%3)-1),ey=lane+2*((Math.floor(v/144)%5)-2);
   const bx=cx-2*Math.floor(bw/4),by=ey-bh-10,e={x:cx,y:ey};
   buildings.push({...b,x:bx,y:by,w:bw,h:bh,footprint:{x:bx,y:by,w:bw,h:bh},entrance:e});
   (side<0?left:right).push(e);
   if(b.type==='hall'||b.type==='elder')plaza={x:axis-18,y:lane-5,w:82,h:20};
  }
  for(const [side,arm] of [[-1,left],[1,right]])if(arm.length){
   arm.sort((a,b)=>side*(a.x-b.x));const points=[{x:axis,y:lane},...arm],last=arm.at(-1);
   if(row===0&&side<0)points.push({x:6,y:last.y},{x:6,y:64});else points.push({x:Math.max(6,Math.min(width-6,last.x+side*14)),y:last.y+2*((n%3)-1)});
   streets.push({kind:row===0?'main':side<0&&row%2?'lane':side>0&&row%2===0?'lane':'alley',points});
  }
  lane+=72+2*(n%4);row++;
 }
 const height=spine.at(-1).y+28;
 streets.push({kind:'main',points:[{x:spine[0].x,y:0},...spine,{x:spine.at(-1).x,y:height}]});
 return {...d,layoutVersion:d.layoutVersion===5?5:4,layoutKind:kind,width,height,cols:Math.max(...pattern),buildings,streets,plaza};
 }
 function layoutDistrict(d){
 // Stable lot anchors remain compatible with every saved scene and existing entrance.
 // Collision footprints are strict subsets of the old rectangles, independent of mutable kind/level.
 const hash=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h;};
 if(d.layoutVersion===4||d.layoutVersion===5)return compactDistrict(d,hash);
 if(d.layoutVersion===3)return macroDistrict(d,hash);
 const buildings=d.buildings.map(b=>{
 const n=hash(b.id), landmark=/:civic:(castle|church|hall)$/.test(b.id);
 const left=landmark?0:2+2*(n%5),right=landmark?0:2+2*(Math.floor(n/5)%5),top=landmark?0:2*(Math.floor(n/25)%5),bottom=2*(Math.floor(n/125)%3);
 return {...b,footprint:{x:b.x+left,y:b.y+top,w:b.w-left-right,h:b.h-top-bottom},entrance:{x:b.x+28,y:b.y+52}};
 });
 const rows=Math.ceil(buildings.length/4),streets=[],salt=hash(d.settlement);
 for(let row=0;row<rows;row++){const y=64+row*70;const points=[{x:0,y}];for(let col=0;col<4;col++)points.push({x:44+78*col,y:y+2*((hash(salt+':'+row+':'+col)%3)-1)});points.push({x:d.width,y});streets.push({kind:row%3===0?'main':'lane',points});}
 for(const col of [0,1,2,3]){const x=6+78*col;const points=[{x,y:0}];for(let row=0;row<rows;row++)points.push({x:x+(col===0?0:2*((hash(salt+':cross:'+col+':'+row)%3)-1)),y:64+70*row});points.push({x,y:d.height});streets.push({kind:col===1?'main':'alley',points});}
 const square=buildings.find(b=>b.type==='hall'||b.type==='elder');
 const plaza=square?{x:square.entrance.x-16,y:square.entrance.y-6,w:32,h:18}:null;
 return {...d,layoutVersion:2,buildings,streets,plaza};
 }
 function district(w,id){const s=w.settlements.find(s=>s.id===id);if(!s)fail("Нет поселения");const list=[...w.civicBuildings.filter(b=>b.settlement===id).map(b=>({...b,label:types[b.type],owner:"public",stage:3})),...w.plots.filter(p=>p.settlement===id).map(p=>({...p,type:p.kind||"plot",label:p.kind?B.buildings[p.kind].name:"Участок"}))];return layoutDistrict({settlement:id,townType:s.type,layoutVersion:w.districtLayout??2,cols:4,width:320,height:Math.ceil(list.length/4)*70+24,buildings:list.map((b,i)=>({...b,x:12+(i%4)*78,y:12+Math.floor(i/4)*70,w:58,h:46}))});}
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
 let body='<rect width="'+d.width+'" height="'+d.height+'" fill="#46543b"/>';
 for(const road of d.streets||[]){const pts=road.points.map(p=>p.x+','+p.y).join(' '),width=road.kind==='main'?12:road.kind==='lane'?9:5;body+='<polyline points="'+pts+'" fill="none" stroke="#514d3b" stroke-width="'+(width+3)+'" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="#9a8b6a" stroke-width="'+width+'" stroke-linejoin="round"/>';}
 if(d.plaza){const p=d.plaza;body+='<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" rx="3" fill="#aaa18a" stroke="#796e58"/>';}
 const shapes=d.buildings.map(b=>{const f=b.footprint||b,old='translate('+b.x+' '+b.y+')',next='translate('+f.x+' '+f.y+') scale('+(f.w/58)+' '+(f.h/46)+')';return building({...b,w:58,h:46}).replace(old,next);}).join("");
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+d.width+' '+d.height+'" role="img" aria-label="Схема городских зданий">'+body+shapes+'</svg>';
}
const HCCivic=createCivic(typeof module!=='undefined'&&module.exports?require('./world17.js'):HCSociety);
if(typeof module!=='undefined'&&module.exports)module.exports={HCCivic,districtSVG};
