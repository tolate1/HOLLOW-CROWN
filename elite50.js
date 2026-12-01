/* 0.50 — Oathbreakers renewed: readable elite attack rhythms and individual weapon animation. */
const patternBefore50=pattern23,tickEliteBefore50=eliteTick23;
pattern23=function(f){
 const p=patternBefore50(f);if(!beginning40())return p;
 if(f.elite23==='sentinel')return {...p,recover:1.25};
 if(f.elite23==='marshal'&&f.hp<=f.max/2)return {...p,recover:p.shape==='cone'?.45:1.25};
 return p
};
eliteTick23=function(f,dt,evading){
 const x=f.x,y=f.y,ret=tickEliteBefore50(f,dt,evading);
 if(beginning40())track48(f,x,y);return ret
};
function eliteOpt50(f){
 const p=f.ePattern23||pattern23(f),m=gait48.get(f)||{moving:false,distance:0,angle:f.eFace23||0};
 const burst=fx.find(e=>e.kind==='eliteBurst23'&&Math.hypot(e.x-f.x,e.y-f.y)<2);
 const wind=f.eState23==='wind',recover=f.eState23==='recover',kind=f.elite23;
 const phase=wind?'wind':burst?'swing':recover?'recover':f.flash>0?'hurt':'idle';
 return {role:kind+'50',body:kind==='raider'?'leather':'mail',head:kind==='raider'?'hood48':'helmet',weapon:kind==='marshal'?4:kind==='raider'?5:0,
  angle:wind||recover||burst?f.eFace23||0:m.moving?m.angle:f.eFace23||0,
  moving:phase==='idle'&&m.moving,distance:m.distance,phase,
  progress:wind?clamp21(1-f.eTimer23/p.wind):burst?clamp21(1-burst.t/.25):recover?clamp21(1-f.eTimer23/p.recover):0,
  strikeShape:p.shape,fierce:kind==='marshal'&&f.hp<=f.max/2}
}
function spear50(x,y,a){
 const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,pt=(t,k)=>[x+dx*t+nx*k,y+dy*t+ny*k];
 pixelLine08(...pt(-13,0),...pt(21,0),'#342e24',3);
 pixelLine08(...pt(-12,0),...pt(20,0),'#a28b64',1);
 poly([pt(19,-3),pt(30,0),pt(19,3),pt(21,0)],'#343f3d');
 poly([pt(20,-2),pt(29,0),pt(21,0)],'#c8d1bb');
 poly([pt(21,0),pt(29,0),pt(20,2)],'#778a80')
}
const eliteBodyBefore50=eliteBody23;
eliteBody23=function(x,y,f){
 if(!beginning40()||!playing)return eliteBodyBefore50(x,y,f);
 const o=eliteOpt50(f),scale=f.elite23==='marshal'?1.27:f.elite23==='sentinel'?1.08:1;
 g.save();try{g.translate(x,y);g.scale(scale,scale);g.translate(-x,-y);drawPerson47(x,y,o)}finally{g.restore()}
};
function elitePhaseText50(f){
 if(f.eState23==='wind')return (f.ePattern23||pattern23(f)).shape==='line'?'Колющий удар':'Размашистый удар';
 if(f.eState23==='recover')return f.elite23==='marshal'&&(f.ePattern23?.recover||0)===.45?'Готовит продолжение':'Открыт';
 return f.elite23==='marshal'&&f.hp<=f.max/2?'Фаза II':f.elite23==='sentinel'?'Защита':f.elite23==='raider'?'Дистанция':'Фаза I'
}
