/* 0.33 Warband: tactical ordinary enemies in new city rosters. */
const tactics33={guard:{speed:23,wind:.48,hold:25},scout:{speed:34,wind:.32,hold:32},knight:{speed:15,wind:.62,hold:23}};
const spawnBefore33=spawnStage;
spawnStage=function(n){const a=spawnBefore33(n);return n<2?a:a.map((f,i)=>f.elite23?f:{...f,tactic33:f.type,side33:i%2?1:-1})};
function validTactic33(f){return !f.elite23&&Object.prototype.hasOwnProperty.call(tactics33,f.tactic33)&&f.type===f.tactic33}
function threatCount33(f){return foes.reduce((n,a)=>n+(a!==f&&a.hp>0&&(a.wind>0||a.eState23==='wind')&&Math.hypot(a.x-hero.x,a.y-hero.y)<65?1:0),0)}
function attackSlot33(f){return threatCount33(f)<(hero.stage>=4?2:1)}
function walkToward33(f,x,y,speed,dt){
 const dx=x-f.x,dy=y-f.y,len=Math.hypot(dx,dy);if(len<.1)return false;
 const step=Math.min(len,speed*dt),nx=f.x+dx/len*step,ny=f.y+dy/len*step;
 if(!clearLine(f.x,f.y,nx,ny))return false;
 const ox=f.x,oy=f.y;moveUnit(f,nx-ox,ny-oy);return Math.hypot(f.x-ox,f.y-oy)>.01
}
function orbit33(f,d,speed,dt,radius,retreat=false){
 const a=Math.atan2(f.y-hero.y,f.x-hero.x),side=f.side33===-1?-1:1,theta=retreat&&d<radius?0:side*.36;
 for(const sign of [1,-1]){
  const x=hero.x+Math.cos(a+theta*sign)*radius,y=hero.y+Math.sin(a+theta*sign)*radius;
  if(!blocked(x,y)&&clearLine(f.x,f.y,x,y)&&walkToward33(f,x,y,speed,dt))return true
 }return false
}
function pressure33(f,dt){
 const t=tactics33[f.tactic33],dx=hero.x-f.x,dy=hero.y-f.y,d=Math.hypot(dx,dy);
 f.flash=Math.max(0,(f.flash||0)-dt);f.cd=Math.max(0,(f.cd||0)-dt);
 if(d>180)return;
 if(!clearLine(f.x,f.y,hero.x,hero.y)){approach23(f,dt,t.speed,15);return}
 const open=attackSlot33(f);
 if(d<20&&f.cd===0&&open){f.wind=t.wind;f.angle=Math.atan2(dy,dx);return}
 if(f.tactic33==='scout'&&f.cd>0&&d<37){orbit33(f,d,t.speed*.86,dt,t.hold,true);return}
 if(!open&&d<40){
  if(f.tactic33!=='knight')orbit33(f,d,t.speed*.7,dt,t.hold);
  else if(d<17)orbit33(f,d,t.speed*.5,dt,t.hold,true);
  return
 }
 if(f.cd>0&&d<24)return;
 if(d>15)walkToward33(f,hero.x,hero.y,t.speed,dt)
}
const artBefore33=combatArt;
combatArt=function(){
 artBefore33();if(!playing||hero.stage<2||!motion21())return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const f of foes){
  if(!validTactic33(f)||f.hp<=0||f.wind>0||f.cd<=0||f.cd>.85||f.tactic33!=='scout'||Math.hypot(f.x-hero.x,f.y-hero.y)>=37)continue;
  const a=Math.atan2(hero.y-f.y,hero.x-f.x),x=f.x+Math.cos(a)*5,y=f.y+Math.sin(a)*5;
  g.globalAlpha=Math.min(.55,f.cd);rect(x-2,y+2,3,1,'#a89b79');rect(x+2,y+4,2,1,'#80745b')
 }}finally{g.restore()}
};
