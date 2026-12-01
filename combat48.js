/* 0.48 — Ash and iron: local hostile silhouettes, displacement-driven locomotion and guard strike feedback. */
let gait48=new WeakMap();
function track48(f,x,y){
 const old=gait48.get(f)||{distance:0,angle:f.angle||0,moving:false};
 const dx=f.x-x,dy=f.y-y,n=Math.hypot(dx,dy);
 old.moving=n>.01&&n<12;
 if(old.moving){old.distance=(old.distance+n)%480;old.angle=Math.atan2(dy,dx)}
 gait48.set(f,old);return old
}
const startBefore48=start,tickBefore48=battleTick;
start=function(i){gait48=new WeakMap();return startBefore48(i)};
battleTick=function(dt){
 const local=playing&&beginning40()&&!road36()&&hero.stage===1&&!room41();
 const list=local?[...foes.filter(f=>f.wild40&&f.hp>0),law43()?.guard].filter(Boolean):[];
 const before=list.map(f=>[f,f.x,f.y]);
 const ret=tickBefore48(dt);
 if(local&&playing)for(const [f,x,y] of before)track48(f,x,y);
 return ret
};
function hostileOpt48(f,guard=false){
 const m=gait48.get(f)||{distance:0,moving:false,angle:f.angle||0};
 const wind=guard?f.wind44:f.wind;
 const arc=fx.find(e=>e.kind===(guard?'guardArc48':'arc')&&!e.owner08&&Math.hypot(e.x-f.x,e.y-f.y)<2);
 const duration=guard?.65:f.type==='scout'?.32:.48;
 const hurt=guard?fx.some(e=>e.kind==='hit'&&Math.hypot(e.x-f.x,e.y-f.y)<4):f.flash>0;
 const phase=wind>0?'wind':arc?'swing':hurt?'hurt':'idle';
 const role=guard?'watch48':f.type==='scout'?'scout48':'bandit48';
 return {role,body:guard?'mail':f.type==='scout'?null:'leather',head:guard?'helmet':f.type==='scout'?'hood48':null,weapon:guard?0:f.type==='scout'?3:0,angle:wind>0?f.angle:arc?arc.a:m.moving?m.angle:f.angle||0,moving:phase==='idle'&&m.moving,distance:m.distance,phase,progress:wind>0?clamp21(1-wind/duration):arc?clamp21(1-arc.t/.2):0}
}
const actorBefore48=actor;
actor=function(x,y,col,player,entity=null){
 if(!playing||player||!beginning40()||!entity?.wild40)return actorBefore48(x,y,col,player,entity);
 drawPerson47(x,y,hostileOpt48(entity))
};
function guardReach48(x,y,a){
 let r=0;for(let n=2;n<=24;n+=2){if(!clearLine(x,y,x+Math.cos(a)*n,y+Math.sin(a)*n))break;r=n}
 return r
}
function guardSector48(f){
 const a=f.angle,half=Math.acos(.5),q=clamp21(1-f.wind44/.65),points=[[f.x,f.y]];
 for(let j=0;j<=16;j++){const t=a-half+2*half*j/16,r=guardReach48(f.x,f.y,t);points.push([f.x+Math.cos(t)*r,f.y+Math.sin(t)*r])}
 g.save();try{g.globalAlpha=.12+.1*q;poly(points,'#ad6040');g.globalAlpha=.65+.25*q;
 for(let j=1;j<points.length-1;j++)pixelLine08(...points[j],...points[j+1],q>.75?'#e4b47e':'#b78760',1);
 }finally{g.restore()}
}
const drawGuardBefore48=drawGuard44;
drawGuard44=function(f,l){
 if(f.hp<=0)return drawGuardBefore48(f,l);
 drawPerson47(f.x,f.y,hostileOpt48(f,true));
 if(f.wind44>0){
  rect(f.x-8,f.y-36,16,3,'#332e27');rect(f.x-7,f.y-35,14*clamp21(1-f.wind44/.65),1,'#e0b078')
 }else if(l.bounty){rect(f.x-1,f.y-35,2,5,'#cfa36e');rect(f.x-1,f.y-28,2,2,'#cfa36e')}
};
function guardTrail48(e){
 const t=clamp21(1-e.t/.2),half=Math.acos(.5),n=motion21()?12:5;
 g.save();try{g.globalAlpha=1-t;for(let i=0;i<n;i++){
  const a=e.a-half+2*half*i/(n-1),r=Math.min(guardReach48(e.x,e.y,a),20);
  if(r<4)continue;
  rect(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,2,1,i%3===0?'#ead7a7':'#b99c73')
 }}finally{g.restore()}
}
const artBefore48=combatArt;
combatArt=function(){
 artBefore48();if(!villageOutside43())return;
 const l=law43();if(!l)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 if(l.guard.hp>0&&l.guard.wind44>0)guardSector48(l.guard);
 for(const e of fx)if(e.kind==='guardArc48')guardTrail48(e);
 }finally{g.restore()}
};
