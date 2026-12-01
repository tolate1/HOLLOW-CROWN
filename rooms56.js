/* 0.56 — Behind the doors: city workshops and homes. */
const roomSpecs56=[
 {owner:'smith54',name:'Кузница Герольда',anchor:[276,180],floor:'stone',loot:{gold:16,rations:0,sword:false},furniture:[['hearth',18,12,43,23],['anvil56',22,54,24,16],['rack56',110,16,30,18],['table',102,48,35,20],['chest',115,83,22,13]],inside:{x:65,y:57}},
 {owner:'baker54',name:'Лавка Марты',anchor:[66,183],floor:'wood',loot:{gold:6,rations:3,sword:false},furniture:[['shelf',15,14,39,13],['shelf',106,14,34,13],['counter56',19,43,48,20],['barrel',118,44,18,18],['chest',24,83,22,13]],inside:{x:87,y:47}},
 {owner:'scribe54',name:'Дом писаря',anchor:[332,76],floor:'wood',loot:{gold:10,rations:1,sword:false},furniture:[['bed',16,18,28,40],['shelf',110,15,32,14],['desk56',98,49,38,21],['hearth',62,10,33,18],['chest',114,83,22,13]],inside:{x:82,y:65}}
];
let plans56=null;
function houses56(){
 if(plans56)return plans56;
 const out=[];
 for(const s of roomSpecs56){
  const h=cityPlan(2).houses.find(h=>h.x===s.anchor[0]&&h.y===s.anchor[1]);if(!h)continue;
  const door={x:Math.round(h.x+h.w/2),y:h.y+h.h+12};
  if(solidAt(door.x,door.y,2,2)||!pathTo(15,145,door.x,door.y,2).length)continue;
  const r={...s,id:'city-house:'+h.x+':'+h.y,stage:2,door,house:h};
  if([roomSpawn41,roomExit41,chestPoint41(r),s.inside].every(p=>!roomBlocked41(r,p.x,p.y)))out.push(r)
 }return plans56=out
}
function roomsFor56(stage){return stage===1?houses41():stage===2?houses56():[]}
function ownerInside56(r=room41()){
 if(!r?.owner)return null;
 const p=townPlans54get().find(p=>p.id===r.owner),s=townState55(r.owner);
 if(!p||!s||s.hp<=0||townDay55(p)||town54()?.people[p.id]>.001)return null;
 return {p,v:{...r.inside,angle:Math.PI/2,moving:false,distance:0,working:false}}
}
function roomPath56(r,a,b){
 const queue=[a],seen=new Set([a.x+','+a.y]);let i=0;
 while(i<queue.length&&queue.length<20000){
  const p=queue[i++];if(Math.hypot(p.x-b.x,p.y-b.y)<3)return true;
  for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const q={x:p.x+dx,y:p.y+dy},k=q.x+','+q.y;if(!seen.has(k)&&!roomBlocked41(r,q.x,q.y)){seen.add(k);queue.push(q)}}
 }return false
}
const furnitureBefore56=furniture41,addBefore56=addResidents42,actionBefore56=action35,interactBefore56=interact35,artBefore56=combatArt,hudBefore56=updateHUD,surfaceBefore56=surface51;
surface51=function(h=hero){return room41(h)?.floor||surfaceBefore56(h)};
furniture41=function(f,opened){
 const [kind,x,y,w,h]=f;
 if(!['anvil56','rack56','counter56','desk56'].includes(kind))return furnitureBefore56(f,opened);
 rect(x-2,y+h-2,w+5,5,'#342f28');
 if(kind==='anvil56'){
  rect(x+6,y+7,w-12,h-7,'#68563e');rect(x+4,y+h-4,w-8,4,'#463c31');
  poly([[x,y+2],[x+w-5,y],[x+w,y+4],[x+w-6,y+8],[x+5,y+8]],'#3c4745');rect(x+4,y+2,w-9,2,'#acb6a7');rect(x+9,y+8,7,3,'#63716b')
 }else if(kind==='rack56'){
  rect(x,y,w,h,'#4e4133');rect(x+2,y+2,w-4,2,'#b19b73');
  for(let i=0;i<3;i++){rect(x+5+i*8,y+4,2,11,'#899892');rect(x+3+i*8,y+12,6,2,'#ae9668')}
 }else{
  rect(x,y,w,h,'#514332');rect(x+2,y+2,w-4,h-6,'#927653');rect(x+2,y+2,w-4,2,'#bba27b');
  if(kind==='counter56')for(let i=0;i<4;i++){rect(x+5+i*10,y+6,7,5,'#b89c64');rect(x+6+i*10,y+6,5,1,'#ddc18a')}
  else{rect(x+6,y+6,12,8,'#c7b78d');for(let i=0;i<3;i++)rect(x+8,y+8+i*2,8,1,'#887958');rect(x+w-9,y+8,3,4,'#393c35')}
 }
};
addResidents42=function(objects){
 addBefore56(objects);const a=ownerInside56();
 if(a)objects.push([a.v.y,()=>drawPerson47(a.v.x,a.v.y,{role:a.p.id,angle:a.v.angle,weapon:-1})])
};
action35=function(){
 const a=actionBefore56();if(a)return a;
 const n=ownerInside56();
 if(n&&Math.hypot(hero.x-n.v.x,hero.y-n.v.y)<=17&&clearLine(hero.x,hero.y,n.v.x,n.v.y))return {kind:'talk56',p:n.v,resident:n.p,label:'Поговорить · '+n.p.name};
 return null
};
interact35=function(){
 const a=action35(),r=room41();
 if(a?.kind==='talk56'){
  if(!safeInteraction41())return false;
  talk42={place:place37(),left:7,name:a.resident.name,job:a.resident.job,message:a.resident.hint};sound(330);return true
 }
 if(a?.kind==='roomEnter41'&&a.r.stage===2){
  const g=cityLaw55()?.guard;if(g?.hp>0&&cityLaw55().bounty&&Math.hypot(hero.x-g.x,hero.y-g.y)<25&&segmentTown54(g,hero))return false
 }
 const witness=a?.kind==='chest41'&&r?.stage===2?ownerInside56(r):null;
 const seen=witness&&Math.hypot(hero.x-witness.v.x,hero.y-witness.v.y)<=95&&clearLine(witness.v.x,witness.v.y,hero.x,hero.y);
 const ok=interactBefore56();
 if(ok&&a?.kind==='chest41'&&r?.stage===2){
  const l=initCityLaw55();l.thefts56=(l.thefts56||0)+1;
  if(seen){l.pending.push({witness:witness.p.id,left:4,fine:25,x:r.door.x,y:r.door.y});talk42={place:place37(),left:5,name:witness.p.name,job:witness.p.job,message:'Это чужие вещи. Я сообщу страже.'}}
  save()
 }return ok
};
combatArt=function(){
 artBefore56();if(!cityLocal54())return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));for(const r of houses56()){const {x,y}=r.door;rect(x-5,y-3,10,3,'#65563e');rect(x-4,y-3,8,1,'#bca477');rect(x-1,y-1,2,2,'#c6ae79')}}finally{g.restore()}
};
updateHUD=function(){
 hudBefore56();const r=playing?room41():null;
 if(r?.stage!==2||!refs22)return;
 const n=refs22.nodes,l=cityLaw55();text22(n.region,r.name);
 if(l?.bounty){text22(n.objective,'Розыск · торговый город');text22(n.count,l.bounty+' мон.');meter22(n.progress,100)}
 else if(l?.pending.length){text22(n.objective,'Кража замечена');text22(n.count,'Свидетель');meter22(n.progress,0)}
};
