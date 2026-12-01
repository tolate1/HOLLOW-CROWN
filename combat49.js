/* 0.49 — Edge discipline: shared weapon geometry, commitment and feedback. */
const weaponSpecs49=[
 {reach:29,cone:.25,wind:.13,cool:.46,label:'Быстрый клинок'},
 {reach:33,cone:.10,wind:.19,cool:.58,label:'Широкий взмах'},
 {reach:38,cone:.55,wind:.26,cool:.78,label:'Точный дальний удар'}
];
function weapon49(id=hero?.weapon,h=hero){
 if(id===-1)return {reach:14,cone:.5,wind:.13,cool:.46,label:'Кулаки'};
 const p=weaponSpecs49[id]||weaponSpecs49[0];
 return beginning40(h)?p:{...p,cone:.25,wind:.13,cool:[.46,.53,.67][id]||.46}
}
function hitGeometry49(x,y,a,tx,ty,s){
 const dx=tx-x,dy=ty-y;
 return Math.hypot(dx,dy)<=s.reach&&Math.cos(Math.atan2(dy,dx)-a)>s.cone&&clearLine(x,y,tx,ty)
}
function weaponInfo49(id){
 const p=weapon49(id);
 return ' · '+p.label+' · '+Math.round(p.wind*1000)+' мс замах'
}
function trace49(e){
 const s=weapon49(e.weapon08),half=Math.acos(s.cone),p=clamp21(1-e.t/.24),n=motion21()?15:7;
 const extent=motion21()?Math.min(1,.32+p*2.4):1;
 g.save();try{
  g.globalAlpha=clamp21((1-p)*1.5);
  for(let i=0;i<n;i++){
   const k=i/(n-1);if(k>extent)continue;
   const a=e.a-half+2*half*k;
   let r=s.reach;while(r>2&&!clearLine(e.x,e.y,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r))r-=2;
   if(r<=2)continue;
   const x=e.x+Math.cos(a)*(r-1),y=e.y+Math.sin(a)*(r-1);
   rect(x,y,2,1,e.weapon08===2?'#bda8ce':'#d5bc87');
   if(i%2===0)rect(x,y-1,1,1,'#f3ead3');
  }
 }finally{g.restore()}
}
const artBefore49=combatArt;
combatArt=function(){
 artBefore49();if(!playing||!beginning40())return;
 // Interior rendering previously suppressed all weapon arcs; the same trace is now drawn in every location.
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const e of fx)if(e.kind==='arc'&&e.owner08==='hero')trace49(e);
 }finally{g.restore()}
};
