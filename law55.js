/* 0.55 — City watch: independent local law, witnessed assaults and persistent residents. */
const patrol55=[{x:214,y:145},{x:365,y:145}],cityGuardHP55=24;
function validCityLaw55(l){
 if(!record45(l)||l.v!==1||!finite45(l.bounty,0,1e9)||!Number.isInteger(l.assaults)||l.assaults<0||!Number.isInteger(l.fatal)||l.fatal<0||!record45(l.people)||!Array.isArray(l.pending)||l.pending.length>1000)return false;
 const pos=p=>record45(p)&&finite45(p.x,-300,600)&&finite45(p.y,-300,500);
 if(!Object.entries(l.people).every(([id,s])=>townsfolk54.some(p=>p.id===id)&&record45(s)&&finite45(s.hp,0,10)&&finite45(s.fear,0,25)&&(s.corpse===null||pos(s.corpse))))return false;
 if(!l.pending.every(q=>pos(q)&&townsfolk54.some(p=>p.id===q.witness)&&finite45(q.left,0,4)&&[60,100].includes(q.fine)))return false;
 const g=l.guard;
 return pos(g)&&finite45(g.hp,0,cityGuardHP55)&&finite45(g.angle,-7,7)&&finite45(g.wind44,0,.65)&&finite45(g.recover44,0,1.15)&&finite45(g.replacement44,0,30)&&[0,1].includes(g.patrol)&&Array.isArray(g.route)&&g.route.length<=500&&g.route.every(pos)&&(g.last===null||pos(g.last))&&(g.goal===null||pos(g.goal))&&finite45(g.wait,0,.6)
}
function cityLaw55(h=hero){return beginning40(h)?world35(h)?.law55:null}
function initCityLaw55(){
 if(!beginning40())return null;
 const w=world35();
 if(!w.law55)w.law55={v:1,bounty:0,assaults:0,fatal:0,pending:[],people:{},guard:{...patrol55[0],hp:cityGuardHP55,max:cityGuardHP55,angle:0,wind44:0,recover44:0,replacement44:0,patrol:1,route:[],last:null,goal:null,wait:0}};
 const l=w.law55;
 for(const p of townsfolk54)l.people[p.id]??={hp:10,fear:0,corpse:null};
 return l
}
function townState55(id,h=hero){return cityLaw55(h)?.people[id]}
function townDay55(p,h=hero){const s=townState55(p.id,h);return working42(world35(h)?.life42?.minute??480)&&!(s?.fear>0)}
function route55(a,b){
 if(segmentTown54(a,b))return [{x:b.x,y:b.y}];
 const raw=[a,...pathTo(a.x,a.y,b.x,b.y,2),b],out=[];let i=0;
 while(i<raw.length-1){
  let j=raw.length-1;while(j>i&&!segmentTown54(raw[i],raw[j]))j--;
  if(j===i)return [];
  if(Math.hypot(raw[i].x-raw[j].x,raw[i].y-raw[j].y)>.01)out.push({x:raw[j].x,y:raw[j].y});i=j
 }return out
}
function reportCity55(l,t,seen,fatal){
 const fine=fatal?100:60;l.assaults++;if(fatal)l.fatal++;
 if(t.kind==='watch'||seen.guard){l.bounty+=fine;l.guard.last={x:hero.x,y:hero.y};l.guard.wait=0}
 else if(seen.witness)l.pending.push({witness:seen.witness,left:4,fine,x:hero.x,y:hero.y})
}
function cityHit55(t,amount){
 const l=initCityLaw55(),g=l.guard,s=t.kind==='watch'?g:townState55(t.p.id);
 if(!s||s.hp<=0)return false;
 const witness=visibleTown54().find(({p,v})=>p.id!==t.p?.id&&Math.hypot(v.x-hero.x,v.y-hero.y)<=95&&clearLine(v.x,v.y,hero.x,hero.y));
 const seen={guard:g.hp>0&&Math.hypot(g.x-hero.x,g.y-hero.y)<=100&&segmentTown54(g,hero),witness:witness?.p.id};
 s.hp=Math.max(0,s.hp-amount);
 if(t.kind==='watch'){if(s.hp===0){s.wind44=0;s.route=[];s.replacement44=30}}
 else{ s.fear=25;if(!s.hp)s.corpse={x:t.v.x,y:t.v.y};else if(!seen.witness)seen.witness=t.p.id }
 reportCity55(l,t,seen,s.hp===0);
 for(const {p,v} of visibleTown54())if(Math.hypot(v.x-hero.x,v.y-hero.y)<=95&&clearLine(v.x,v.y,hero.x,hero.y))townState55(p.id).fear=25;
 fx.push(materialEvent51({x:t.v.x,y:t.v.y,t:.38,kind:'hit',angle:attackFacing,weapon:Math.max(0,hero.weapon)},t.kind==='watch'?'metal':'cloth'));
 save();return true
}
const swingBefore55=swing;
swing=function(){
 if(!cityLocal54())return swingBefore55();
 const l=initCityLaw55(),before=foes.map(f=>f.hp);swingBefore55();
 if(hero.weapon===-1&&foes.some((f,i)=>f.hp<before[i]))return;
 const targets=visibleTown54().map(a=>({...a,kind:'resident'}));
 if(l.guard.hp>0)targets.push({kind:'watch',v:l.guard});
 const hits=targets.filter(t=>hitGeometry49(hero.x,hero.y,attackFacing,t.v.x,t.v.y,weapon49())).sort((a,b)=>Math.hypot(a.v.x-hero.x,a.v.y-hero.y)-Math.hypot(b.v.x-hero.x,b.v.y-hero.y));
 for(const t of hero.weapon===-1?hits.slice(0,1):hits)cityHit55(t,Math.max(1,(hero.weapon===-1?1:items[hero.weapon].power)+(hero.talent||0)))
};
function tickCityLaw55(dt){
 if(!playing||!Number.isFinite(dt)||dt<=0)return;
 const l=initCityLaw55();if(!l)return;
 const g=l.guard,step=Math.min(.05,dt),local=cityLocal54();
 for(const s of Object.values(l.people))s.fear=Math.max(0,s.fear-step);
 for(const q of l.pending){q.left=Math.max(0,q.left-step);if(q.left<=1e-6&&l.people[q.witness]?.hp>0){l.bounty+=q.fine;g.last={x:q.x,y:q.y};g.wait=0}}
 l.pending=l.pending.filter(q=>q.left>1e-6);
 if(!g.hp){
  g.replacement44=Math.max(0,g.replacement44-step);
  if(g.replacement44<=0&&(!local||Math.hypot(hero.x-patrol55[1].x,hero.y-patrol55[1].y)>85))Object.assign(g,{...patrol55[1],hp:cityGuardHP55,max:cityGuardHP55,angle:Math.PI,wind44:0,recover44:0,replacement44:0,patrol:0,route:[],last:null,goal:null,wait:0});
  return
 }
 const x=g.x,y=g.y,dist=local?Math.hypot(hero.x-x,hero.y-y):Infinity,seen=local&&dist<=105&&segmentTown54(g,hero);
 g.recover44=Math.max(0,g.recover44-step);
 if(!local||!l.bounty)g.wind44=0;
 if(g.wind44>0){
  g.wind44=Math.max(0,g.wind44-step);
  if(g.wind44<=1e-6){
   g.wind44=0;g.recover44=1.15;fx.push({x,y,t:.2,kind:'guardArc48',a:g.angle});
   if(dist<=24&&seen&&Math.cos(Math.atan2(hero.y-y,hero.x-x)-g.angle)>.5&&dodgeTime<=0&&!parryImpact32(g)){
    hero.hp=Math.max(0,hero.hp-hurtAmount46(9));fx.push(materialEvent51({x:hero.x,y:hero.y,t:.3,kind:'hurt',angle:g.angle},heroMaterial51()))
   }
  }return
 }
 if(l.bounty&&seen){
  g.last={x:hero.x,y:hero.y};
  if(dist<=20){if(g.recover44<=0){g.angle=Math.atan2(hero.y-y,hero.x-x);g.wind44=.65}return}
 }
 if(!l.bounty)g.last=null;
 const target=g.last||patrol55[g.patrol];
 if(Math.hypot(target.x-x,target.y-y)<3){if(g.last)g.last=null;else g.patrol=1-g.patrol;g.route=[];g.goal=null;g.wait=0;return}
 g.wait=Math.max(0,g.wait-step);
 if(g.wait<=0&&(!g.route.length||!g.goal||Math.hypot(g.goal.x-target.x,g.goal.y-target.y)>8)){
  g.route=route55(g,target);g.goal={...target};g.wait=.6
 }
 const p=g.route[0];if(!p)return;
 const dx=p.x-x,dy=p.y-y,n=Math.hypot(dx,dy),v=Math.min(n,(l.bounty?34:20)*step);
 if(n<.001){g.route.shift();return}
 const q={x:x+dx/n*v,y:y+dy/n*v};
 if(segmentTown54(g,q)){g.x=q.x;g.y=q.y;g.angle=Math.atan2(dy,dx);if(v>=n-.001)g.route.shift()}else{g.route=[];g.wait=0}
 track48(g,x,y)
}
const startBefore55=start,tickBefore55=battleTick,addBefore55=addResidents42,artBefore55=combatArt,hudBefore55=updateHUD,actionBefore55=action35,interactBefore55=interact35,shopBefore55=nearShop54;
start=function(i){const ret=startBefore55(i);if(playing&&initCityLaw55())save();return ret};
battleTick=function(dt){const ret=tickBefore55(dt);if(playing)tickCityLaw55(dt);return ret};
nearShop54=function(kind){return !cityLaw55()?.bounty&&!cityLaw55()?.pending.length&&shopBefore55(kind)};
action35=function(){
 if(cityLocal54()){
  const l=cityLaw55(),g=l?.guard;
  if(g?.hp>0&&l.bounty&&Math.hypot(hero.x-g.x,hero.y-g.y)<=18&&segmentTown54(g,hero))return {kind:'fine55',p:g,label:'Штраф города · '+l.bounty};
  const a=actionBefore55();if(a?.kind==='talk54'&&a.shop&&(l?.bounty||l?.pending.length))return {...a,shop:null,label:'Поговорить · '+a.resident.name};return a
 }return actionBefore55()
};
interact35=function(){
 const a=action35(),l=cityLaw55();
 if(a?.kind==='fine55'){
  if(!safeInteraction41()||l.guard.wind44>0||hero.gold<l.bounty)return false;
  hero.gold-=l.bounty;l.bounty=0;l.guard.last=null;l.guard.goal=null;l.guard.route=[];l.guard.wait=0;l.guard.recover44=0;save();sound(330);return true
 }return interactBefore55()
};
addResidents42=function(objects){
 addBefore55(objects);if(!cityLocal54())return;
 const l=cityLaw55();if(!l)return;
 const g=l.guard;objects.push([g.y,()=>drawGuard44(g,l)]);
 for(const s of Object.values(l.people))if(!s.hp&&s.corpse){const q=s.corpse;objects.push([q.y,()=>{rect(q.x-7,q.y-2,14,4,'#40372d');rect(q.x+4,q.y-3,4,4,'#a68c6d')}])}
};
combatArt=function(){
 artBefore55();if(!cityLocal54())return;
 const g55=cityLaw55()?.guard;if(!g55)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));if(g55.hp>0&&g55.wind44>0)guardSector48(g55);for(const e of fx)if(e.kind==='guardArc48')guardTrail48(e)}finally{g.restore()}
};
updateHUD=function(){
 hudBefore55();if(!cityLocal54()||!refs22)return;
 const l=cityLaw55(),n=refs22.nodes;if(l?.bounty){text22(n.objective,'Розыск · торговый город');text22(n.count,l.bounty+' мон.');meter22(n.progress,100)}
 else if(l?.pending.length){text22(n.objective,'Нападение замечено');text22(n.count,'Свидетель');meter22(n.progress,0)}
};
// All save validators and their constant dependencies must exist before boot.
bootChronicles45();
