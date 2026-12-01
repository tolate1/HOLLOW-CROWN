
/* 0.27 — Last Light. World-space light, contact shadows, readable objectives.
   All layers are visual only. No change to navigation, collisions or combat. */
const lightSpec27={
 2:{shadow:'#293126',warm:'#e3bd78',cool:'#677663',cloth:'#896344',metal:'#a68b60',stone:'#928675'},
 3:{shadow:'#242e2a',warm:'#d9c69b',cool:'#758b82',cloth:'#556a60',metal:'#a69d7d',stone:'#969b8e'},
 4:{shadow:'#252b2a',warm:'#e4ad74',cool:'#737f7f',cloth:'#714e43',metal:'#b5a080',stone:'#91948a'}
};
const shadeCache27=new Map(),lampCache27=new Map();
function lamps27(t){
 if(lampCache27.has(t))return lampCache27.get(t);
 const a=[],plan=cityPlan(t);
 for(const h of plan.houses){
  if(h.suburb12||h.connector18||!['inn','market','smith','guild','keep','cathedral','chapel','hall'].includes(h.variant))continue;
  const x=Math.round(h.x+h.w*.5),y=Math.round(h.y+h.h+12);
  if(!solidAt(x,y,t,1)&&roadDistance10(x,y,t)<=3)a.push({x,y,kind:h.variant==='smith'?'forge':'lantern'});
 }
 const p=plan.plaza18;
 for(const [dx,dy] of [[-p.w/2+5,-p.h/2+5],[p.w/2-5,p.h/2-5]]){
  const x=Math.round(p.x+dx),y=Math.round(p.y+dy);
  if(!solidAt(x,y,t,5)&&!a.some(z=>Math.hypot(z.x-x,z.y-y)<20))a.push({x,y,kind:'inlay'});
 }
 lampCache27.set(t,a);return a;
}
function shadeLayer27(t){
 if(shadeCache27.has(t))return shadeCache27.get(t);
 const canvas=document.createElement('canvas');canvas.width=980;canvas.height=880;
 const ctx=canvas.getContext('2d');ctx.translate(320,320);
 const p=lightSpec27[t],plan=cityPlan(t);
 function shape(points,color,opacity){ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 for(const h of [...plan.houses,...plan.walls,...plan.connectors18]){
  const x=h.x,y=h.y+h.h,w=h.w,d=h.wall?8:Math.min(24,Math.max(9,h.h*.36));
  shape([[x-3,y-3],[x+w+7,y-3],[x+w+7+d*1.3,y+d*.62],[x+d*.8,y+d*.62]],p.shadow,.16);
  shape([[x-2,y-2],[x+w+8,y-2],[x+w+8+d*.65,y+d*.32],[x+d*.45,y+d*.32]],p.shadow,.20);
  shape([[x-2,y-1],[x+w+6,y-1],[x+w+9,y+3],[x,y+3]],p.shadow,.29);
 }
 ctx.globalAlpha=1;
 for(const l of lamps27(t)){
  const r=l.kind==='forge'?23:l.kind==='inlay'?15:19;
  const gr=ctx.createRadialGradient(l.x,l.y,1,l.x,l.y,r);gr.addColorStop(0,p.warm+'35');gr.addColorStop(.40,p.warm+'1c');gr.addColorStop(1,p.warm+'00');
  ctx.fillStyle=gr;ctx.fillRect(l.x-r,l.y-r,r*2,r*2);
 }
 shadeCache27.set(t,canvas);return canvas;
}
const roadsBefore27=roads,detailsBefore27=cityDetails;
roads=function(n,ox,oy){
 roadsBefore27(n,ox,oy);if(n>=2)g.drawImage(shadeLayer27(Math.min(4,n)),-320,-320);
};
function lamp27(l,t){
 const {x,y,kind}=l,p=lightSpec27[t];
 if(kind==='inlay'){
  poly([[x-4,y],[x,y-3],[x+4,y],[x,y+3]],p.shadow);
  rect(x-2,y-1,5,2,p.metal);rect(x,y-1,1,2,p.warm);return;
 }
 // Mounted light, never a free-standing collision object.
 rect(x-2,y-13,5,8,'#30332b');rect(x-3,y-14,7,2,p.metal);
 rect(x-1,y-12,3,5,kind==='forge'?'#e6a45e':'#d8bf84');rect(x,y-12,1,3,'#f1db9d');rect(x-3,y-6,7,1,p.metal);
}
cityDetails=function(n,objects){
 detailsBefore27(n,objects);if(n<2)return;
 const t=Math.min(4,n);for(const l of lamps27(t))objects.push([l.y-.2,()=>lamp27(l,t)]);
};
/* Lighting is evaluated in world space, not attached to the camera.
   Screen wash is cached; local objective/attack signals are drawn afterwards. */
let washCache27=null;
light20=function(t){
 const key=W+','+H+','+t;
 if(washCache27?.key!==key){
  const a=document.createElement('canvas');a.width=W;a.height=H;const ctx=a.getContext('2d');
  const p=lightSpec27[t],grad=ctx.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,p.warm+'0a');grad.addColorStop(.48,'#252b2600');grad.addColorStop(1,p.cool+'16');
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  const vg=ctx.createRadialGradient(W*.5,H*.48,Math.min(W,H)*.34,W*.5,H*.48,Math.hypot(W,H)*.68);
  vg.addColorStop(0,'#171e1a00');vg.addColorStop(.68,'#171e1a12');vg.addColorStop(1,'#171e1a33');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);washCache27={key,canvas:a};
 }g.drawImage(washCache27.canvas,0,0);
};
/* Replace the tiny marker with a ground bracket and an overhead, stateful capture cue. */
const markBefore27=mark25;
function captureVisual27(x,y,progress,done){
 const c=contract25(),p=c?.id==='road'?roadPlan25(c.stage)[nextSite25(c)]:null;
 const active=!done&&p&&p.x===x&&p.y===y;
 const near=playing&&Math.hypot(hero.x-x,hero.y-y)<=13;
 const threatened=active&&foes.some(f=>f.hp>0&&Math.hypot(f.x-x,f.y-y)<34&&clearLine(f.x,f.y,x,y));
 return {active,near,threatened,progress:clamp21(progress),done};
}
mark25=function(x,y,progress,done){
 const s=captureVisual27(x,y,progress,done),color=done?'#a2bd8f':s.threatened?'#c58a6b':'#e0c68e';
 g.save();try{
  const r=13;g.globalAlpha=.75;
  for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   pixelLine08(x+dx*r,y+dy*7,x+dx*(r-5),y+dy*7,'#292e27',3);
   pixelLine08(x+dx*r,y+dy*7,x+dx*r,y+dy*3,'#292e27',3);
   pixelLine08(x+dx*r,y+dy*7,x+dx*(r-5),y+dy*7,color,1);
   pixelLine08(x+dx*r,y+dy*7,x+dx*r,y+dy*3,color,1);
  }
  g.globalAlpha=1;
  if(done){rect(x-2,y-2,2,2,color);rect(x,y,2,2,color);rect(x+2,y-4,2,4,color);return}
  if(!s.active)return;
  const yy=s.near?Math.min(y-43,hero.y-43):y-17;
  if(s.near){
   rect(x-14,yy-2,28,7,'#292e26');rect(x-13,yy-1,26,5,'#595547');
   rect(x-12,yy,24*s.progress,3,color);
   if(s.threatened){rect(x-1,yy-8,2,4,color);rect(x-1,yy-3,2,1,color)}
  }else{
   poly([[x-4,yy],[x,yy-5],[x+4,yy],[x,yy+5]],'#2e3429');
   poly([[x-2,yy],[x,yy-3],[x+2,yy],[x,yy+3]],color);
  }
 }finally{g.restore()}
};
const hudBefore27=updateHUD;
updateHUD=function(){
 hudBefore27();if(!hero||!contractHUD25)return;
 const c=contract25();if(c?.id!=='road'||goal25(c).complete)return;
 const p=roadPlan25(c.stage)[nextSite25(c)];if(!p)return;
 const v=captureVisual27(p.x,p.y,hold25.time/1.2,false);
 if(v.near){text22(contractHUD25.v,v.threatened?'Угроза':Math.round(v.progress*100)+'%');}
};
