/* 0.52 — Hours of ash: persistent-clock daylight and world anchored local lighting. */
const hours52=[
 [0,.48,[18,26,34],'Ночь'],[300,.48,[18,26,34],'Ночь'],[360,.30,[75,57,51],'Рассвет'],
 [450,.07,[166,123,74],'Утро'],[600,0,[119,109,79],'День'],[960,0,[119,109,79],'День'],
 [1080,.12,[135,86,52],'Закат'],[1170,.34,[49,43,59],'Сумерки'],[1260,.48,[18,26,34],'Ночь'],[1440,.48,[18,26,34],'Ночь']
];
function daylight52(minute){
 const t=Number.isFinite(minute)?((minute%1440)+1440)%1440:480;
 let i=1;while(i<hours52.length-1&&hours52[i][0]<=t)i++;
 const a=hours52[i-1],b=hours52[i],u=(t-a[0])/(b[0]-a[0]),k=u*u*(3-2*u);
 const mix=(x,y)=>x+(y-x)*k;
 return {dark:mix(a[1],b[1]),rgb:a[2].map((x,j)=>Math.round(mix(x,b[2][j]))),label:a[3]}
}
function atmosphere52(h=hero){
 if(!beginning40(h))return null;
 return daylight52(world35(h)?.life42?.minute)
}
let villageLights52=null;
function exteriorLights52(h=hero){
 if(road36(h))return [];
 if(h.stage===1){
  if(!villageLights52)villageLights52=houses41().map(r=>({x:r.door.x+5,y:r.door.y-4,r:25,kind:'lantern'}));
  return villageLights52
 }
 return lamps27(Math.min(4,h.stage)).filter(l=>l.kind!=='inlay').map(l=>({x:l.x,y:l.y-8,r:l.kind==='forge'?38:28,kind:l.kind}))
}
function interiorLights52(room,day){
 const lights=[];
 for(const [kind,x,y,w,h] of room.furniture)if(kind==='hearth')lights.push({x:x+w/2,y:y+h-4,r:40,kind:'hearth'});
 if(day.dark<.30)for(const x of [44,116])lights.push({x,y:9,r:32,kind:'window'});
 return lights
}
function lightPoints52(h,day){
 const room=room41(h);return room?interiorLights52(room,day):exteriorLights52(h)
}
function lightStrength52(l,day){
 if(l.kind==='window')return Math.max(0,.27-day.dark*.8);
 if(l.kind==='hearth')return .30+day.dark*.20;
 return Math.min(.38,day.dark*.74)
}
let layer52=null;
function lightLayer52(w,h){
 if(!layer52||layer52.width!==w||layer52.height!==h){
  layer52=document.createElement('canvas');layer52.width=w;layer52.height=h
 }return layer52
}
function paintAtmosphere52(ctx,h,day,w,hgt){
 const room=room41(h),dark=room?Math.min(.48,.16+day.dark*.45):day.dark;
 const layer=lightLayer52(w,hgt),a=layer.getContext('2d');
 const ox=Math.round(w/2-h.x),oy=Math.round(hgt/2-h.y);
 a.save();try{
  a.clearRect(0,0,w,hgt);a.globalCompositeOperation='source-over';a.globalAlpha=1;
  a.fillStyle='rgba('+day.rgb.join(',')+','+dark+')';a.fillRect(0,0,w,hgt);
  // A bounded soft fill keeps the player readable; lamps remove darkness only locally.
  a.globalCompositeOperation='destination-out';
  const pool=(x,y,r,power)=>{
   if(x+r<0||y+r<0||x-r>w||y-r>hgt)return;
   const grad=a.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,'rgba(0,0,0,'+power+')');grad.addColorStop(.45,'rgba(0,0,0,'+power*.65+')');grad.addColorStop(1,'rgba(0,0,0,0)');
   a.fillStyle=grad;a.fillRect(x-r,y-r,r*2,r*2)
  };
  if(dark>.1)pool(w/2,hgt/2,36,.26);
  const lights=lightPoints52(h,day).filter(l=>l.x+ox+l.r>=0&&l.y+oy+l.r>=0&&l.x+ox-l.r<=w&&l.y+oy-l.r<=hgt);
  for(const l of lights)pool(l.x+ox,l.y+oy,l.r,lightStrength52(l,day));
  ctx.save();try{
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);
   for(const l of lights){
    const x=l.x+ox,y=l.y+oy,p=lightStrength52(l,day)*.55;if(p<=.01)continue;
    const c=l.kind==='window'?'212,207,166':'219,158,78',gr=ctx.createRadialGradient(x,y,0,x,y,l.r);
    gr.addColorStop(0,'rgba('+c+','+p+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.fillRect(x-l.r,y-l.r,l.r*2,l.r*2)
   }
  }finally{ctx.restore()}
 }finally{a.restore()}
}
const sceneBefore52=scene,hudBefore52=updateHUD;
scene=function(){
 sceneBefore52();if(!playing)return;const d=atmosphere52();if(d)paintAtmosphere52(g,hero,d,W,H)
};
updateHUD=function(){
 hudBefore52();if(!playing||!beginning40()||!refs22)return;
 const d=atmosphere52(),l=world35().life42;if(!d||!l)return;
 const room=room41(),road=road36(),where=room?'Интерьер':road?'Тракт':'Область '+String(hero.stage).padStart(2,'0');
 text22(refs22.nodes.chapter,where+' · '+clockLabel42(l)+' · '+d.label)
};
