/* 0.41 — Behind closed doors: persistent enterable village rooms. */
const roomSpecs41=[
 {name:'Дом плотника',loot:{gold:7,rations:0,sword:true},furniture:[['bed',16,20,28,40],['table',61,45,31,22],['shelf',117,17,23,12],['chest',116,74,22,13],['hearth',62,10,33,18]]},
 {name:'Дом земледельца',loot:{gold:4,rations:2,sword:false},furniture:[['bed',114,17,28,40],['table',26,52,32,23],['shelf',15,17,27,13],['chest',25,86,22,13],['hearth',62,10,33,18]]},
 {name:'Дорожный склад',loot:{gold:12,rations:1,sword:false},furniture:[['shelf',15,15,36,13],['shelf',108,15,34,13],['barrel',20,44,18,18],['barrel',20,68,18,18],['table',98,51,30,23],['chest',112,88,22,13]]}
];
let plans41=null;
function houses41(){
 if(plans41)return plans41;
 const base=worldPlan35(1),avoid=[base.cache,base.west,base.east,...supplies40(),branchGate37(branches37[0],1)].filter(Boolean),out=[];
 for(const h of layout(1)){
  if(out.length>=roomSpecs41.length)break;
  const p={x:Math.round(h.x+h.w/2),y:h.y+h.h+12};
  if(solidAt(p.x,p.y,1,2)||avoid.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<33)||!pathTo(35,145,p.x,p.y,1).length)continue;
  const s=roomSpecs41[out.length],id='village-house:'+h.x+':'+h.y;
  out.push({...s,id,door:p,house:h});avoid.push(p)
 }
 return plans41=out
}
function room41(h=hero){const id=world35(h)?.inside41?.id;return id?houses41().find(p=>p.id===id)||null:null}
const roomBounds41={x0:8,y0:12,x1:148,y1:120},roomExit41={x:78,y:116},roomSpawn41={x:78,y:101};
function roomBlocked41(r,x,y){
 const b=roomBounds41;if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)return true;
 return r.furniture.some(([k,a,b,w,h])=>x>a-3&&x<a+w+3&&y>b-3&&y<b+h+3)
}
function chestPoint41(r){const [k,x,y,w,h]=r.furniture.find(a=>a[0]==='chest');return {x:x+w/2,y:y+h+6}}
function insideState41(){const w=world35();if(!w)return null;w.rooms41??={};return w.rooms41}
const blockedBefore41=blocked,clampBefore41=clampWorld38,exitsBefore41=exits39,placeBefore41=place37;
blocked=function(x,y){const r=room41();return r?roomBlocked41(r,x,y):blockedBefore41(x,y)};
clampWorld38=function(){if(!room41())return clampBefore41();hero.x=Math.max(8,Math.min(148,hero.x));hero.y=Math.max(12,Math.min(120,hero.y))};
exits39=function(){return room41()?[]:exitsBefore41()};
place37=function(h=hero){const r=room41(h);return r?'interior:'+r.id:placeBefore41(h)};
const actionBefore41=action35,interactBefore41=interact35;
action35=function(){
 if(!playing||!beginning40())return actionBefore41();
 const r=room41(),near=p=>Math.hypot(hero.x-p.x,hero.y-p.y)<=14&&clearLine(hero.x,hero.y,p.x,p.y);
 if(r){
  if(near(roomExit41))return {kind:'roomExit41',p:roomExit41,label:'Выйти из дома'};
  const p=chestPoint41(r);
  if(!world35().rooms41?.[r.id]?.opened&&near(p))return {kind:'chest41',p,label:'Обыскать сундук'};
  return null
 }
 const old=actionBefore41();if(old)return old;
 if(hero.stage!==1||road36())return null;
 const q=houses41().find(h=>near(h.door));return q?{kind:'roomEnter41',r:q,p:q.door,label:'Войти · '+q.name}:null
};
function safeInteraction41(){
 return playing&&hero.hp>0&&attackWind<=0&&dodgeTime<=0&&parry32.window<=0&&!foes.some(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<25&&clearLine(f.x,f.y,hero.x,hero.y))
}
function roomReset41(){fx=[];keys={};attackWind=0;dodgeTime=0;parry32.window=0;parry32.charge=0;clearHold25();hold34=0}
interact35=function(){
 const a=action35();if(!a||!['roomEnter41','roomExit41','chest41'].includes(a.kind))return interactBefore41();
 if(!safeInteraction41())return false;
 const w=world35(),r=room41();
 if(a.kind==='roomEnter41'){
  w.inside41={id:a.r.id,outside:{foes:structuredClone(foes),drops:structuredClone(drops),contract:structuredClone(hero.contract25??null)}};
  insideState41();hero.x=roomSpawn41.x;hero.y=roomSpawn41.y;foes=[];drops=[];hero.contract25=null;roomReset41();discover37();save();sound(330);return true
 }
 if(!r)return false;
 if(a.kind==='roomExit41'){
  const outside=w.inside41.outside;delete w.inside41;
  hero.x=r.door.x;hero.y=r.door.y+6;if(blocked(hero.x,hero.y))hero.y=r.door.y;
  foes=structuredClone(outside.foes);drops=structuredClone(outside.drops);hero.contract25=structuredClone(outside.contract);
  roomReset41();save();sound(330);return true
 }
 const states=insideState41();if(states[r.id]?.opened)return false;
 states[r.id]={opened:true};hero.gold+=r.loot.gold;w.rations40=rationCount40()+r.loot.rations;
 if(r.loot.sword&&!w.cacheTaken){w.cacheTaken=true;if(!hero.bag.includes(0))hero.bag.push(0);if(hero.weapon===-1)hero.weapon=0}
 save();sound(540);return true
};
const startBefore41=start;
start=function(i){
 const h=saves[i],r=room41(h);
 if(r&&(!Number.isFinite(h.x)||!Number.isFinite(h.y)||roomBlocked41(r,h.x,h.y))){h.x=roomSpawn41.x;h.y=roomSpawn41.y}
 return startBefore41(i)
};
const sceneBefore41=scene,artBefore41=combatArt,hudBefore41=updateHUD;
function furniture41(f,opened){
 const [kind,x,y,w,h]=f;
 rect(x-2,y+h-2,w+5,5,'#332d25');rect(x,y,w,h,'#40342a');
 if(kind==='bed'){
  rect(x+2,y+2,w-4,h-4,'#796247');rect(x+4,y+4,w-8,10,'#c1b59a');rect(x+3,y+15,w-6,h-19,'#716d58');rect(x+3,y+15,w-6,3,'#9a9071');rect(x+3,y+h-6,w-6,3,'#4a483b');
  for(let a=x+6;a<x+w-4;a+=5)rect(a,y+19,1,h-25,'#89836a')
 }else if(kind==='chest'){
  rect(x+1,y+2,w-2,h-3,'#806145');rect(x+1,y+2,w-2,3,'#b29466');rect(x+3,y+3,2,h-5,'#453e30');rect(x+w-5,y+3,2,h-5,'#453e30');
  if(opened){rect(x+3,y-5,w-6,7,'#67513c');rect(x+3,y+2,w-6,4,'#282722')}else rect(x+w/2-2,y+5,4,4,'#c9b076')
 }else if(kind==='hearth'){
  rect(x+1,y+1,w-2,h-2,'#6c6a59');for(let a=x+2;a<x+w-2;a+=7)rect(a,y+1,5,3,'#92907a');
  rect(x+7,y+6,w-14,h-7,'#332d25');rect(x+11,y+h-5,w-22,3,'#a85c37');rect(x+14,y+h-8,5,6,'#d3a05f')
 }else if(kind==='barrel'){
  rect(x+2,y+2,w-4,h-4,'#876747');rect(x+2,y+4,w-4,2,'#a98b60');rect(x+2,y+h-5,w-4,2,'#4b493d');rect(x+5,y+6,1,h-12,'#ad8959')
 }else{
  rect(x+1,y+1,w-2,h-2,'#86694c');rect(x+1,y+1,w-2,2,'#b09a71');for(let a=y+5;a<y+h-2;a+=5)rect(x+2,a,w-4,1,'#66523c');
  if(kind==='shelf')for(let a=x+4;a<x+w-3;a+=7){rect(a,y+3,4,5,'#b4a077');rect(a,y+2,3,1,'#d1bd92')}
  else{rect(x+5,y+5,6,5,'#b9aa87');rect(x+w-10,y+6,5,6,'#695d48');rect(x+w-9,y+6,3,1,'#c5a677')}
 }
}
scene=function(){
 const r=playing?room41():null;if(!r)return sceneBefore41();
 const ox=Math.round(W/2-hero.x),oy=Math.round(H/2-hero.y);rect(0,0,W,H,'#242722');g.save();try{
 g.translate(ox,oy);rect(-4,-8,164,140,'#332f28');rect(0,0,156,128,'#554b3b');
 for(let y=8;y<124;y+=6)for(let x=8;x<148;x+=16){const v=pixelNoise(x,y,411);rect(x,y,16,6,v<.3?'#7a674d':v>.8?'#8d795a':'#827052');rect(x,y+5,16,1,'#5c4e3c');rect(x+(y%12?0:8),y,1,5,'#61523e')}
 rect(0,0,156,9,'#51463a');rect(0,8,8,116,'#51463a');rect(148,8,8,116,'#51463a');rect(0,124,68,4,'#4b4135');rect(88,124,68,4,'#4b4135');
 rect(1,2,154,2,'#aa936e');rect(2,10,2,110,'#887353');rect(151,10,2,110,'#8f7856');
 for(const x of [36,108]){rect(x,1,17,7,'#383c33');rect(x+2,2,13,4,'#8c9a82');rect(x+8,2,1,4,'#524e40')}
 rect(68,119,20,9,'#3e352b');rect(70,120,16,2,'#ab9870');
 const opened=!!world35().rooms41?.[r.id]?.opened;
 const objects=r.furniture.map(f=>[f[2]+f[4],()=>furniture41(f,opened)]);
 objects.push([hero.y,()=>actor(hero.x,hero.y,'#404b55',true)]);objects.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 }finally{g.restore()}
};
combatArt=function(){
 if(room41())return;
 artBefore41();if(!playing||!beginning40()||hero.stage!==1||road36())return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const r of houses41()){const {x,y}=r.door;rect(x-5,y-3,10,3,'#65563e');rect(x-4,y-3,8,1,'#bca477');rect(x-1,y-1,2,2,'#c6ae79')}
 }finally{g.restore()}
};
updateHUD=function(){
 hudBefore41();const r=playing?room41():null;if(!r||!refs22)return;
 const n=refs22.nodes,opened=!!world35().rooms41?.[r.id]?.opened;
 text22(n.region,r.name);text22(n.chapter,'Интерьер · деревня');text22(n.objective,opened?'Осмотр завершён':'Обыщите помещение');text22(n.count,opened?'✓':'Сундук');meter22(n.progress,opened?100:0)
};
