
/* 0.26 — Crown of Stone. Authored civic identity and a standalone marshal sprite.
   Art only: collision, layout, spawn, combat and economy remain intact. */
const civicPalette26={
 2:{base:'#85755c',edge:'#b8a17b',shadow:'#645b4a',mid:'#9b886b',accent:'#956644',trim:'#c6ad77'},
 3:{base:'#777c70',edge:'#a8b0a0',shadow:'#575f55',mid:'#929588',accent:'#61766a',trim:'#c2c2a9'},
 4:{base:'#70716d',edge:'#a9a89b',shadow:'#4d5551',mid:'#8b8c81',accent:'#8c6654',trim:'#c1aa80'}
};
const baseRoads26=roads,baseBuilding26=building,basePlaza26=drawPlaza18;
function line26(x,y,x2,y2,col,w=1){pixelLine08(x,y,x2,y2,col,w)}
function ring26(x,y,rx,ry,col,w=1,n=32){
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;line26(x+Math.cos(a)*rx,y+Math.sin(a)*ry,x+Math.cos(b)*rx,y+Math.sin(b)*ry,col,w)}
}
function paving26(t,p){
 const {x,y,w,h}=p,s=civicPalette26[t],l=x-w/2,r=x+w/2,u=y-h/2,b=y+h/2;
 // Flat inlaid paving: never suggests an obstacle on the traversable plaza.
 rect(l,u,w,h,s.shadow);rect(l+2,u+2,w-4,h-4,s.base);
 if(t===2){
  for(let yy=u+3;yy<b-3;yy+=5){const shift=Math.floor((yy-u)/5)%2*4;
   for(let xx=l+3-shift;xx<r-3;xx+=8){let a=Math.max(l+3,xx),z=Math.min(r-3,xx+7);
    if(z>a){rect(a,yy,z-a,4,pixelNoise(xx,yy,261)>.55?s.mid:s.base);rect(a,yy,z-a,1,s.edge)}
   }
  }
  for(const yy of [u+5,b-6]){rect(l+5,yy,w-10,2,s.trim);for(let xx=l+7;xx<r-5;xx+=8)rect(xx,yy,3,2,s.accent)}
  // Merchant weights and cross axis are inlaid, not physical furniture.
  ring26(x,y,11,8,s.shadow,2,20);ring26(x,y,8,5,s.trim,1,20);
  line26(x-6,y,x+6,y,s.trim);line26(x,y-5,x,y+5,s.trim);
 }else if(t===3){
  for(let yy=u+3;yy<b-3;yy+=8)for(let xx=l+3;xx<r-3;xx+=8){
   const ww=Math.min(7,r-3-xx),hh=Math.min(7,b-3-yy);rect(xx,yy,ww,hh,((Math.floor((xx-l)/8)+Math.floor((yy-u)/8))%2)?s.mid:s.base);rect(xx,yy,ww,1,s.edge);
  }
  ring26(x,y,16,12,s.shadow,2);ring26(x,y,13,9,s.trim);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;line26(x+Math.cos(a)*5,y+Math.sin(a)*4,x+Math.cos(a)*12,y+Math.sin(a)*8,s.accent,2)}
  poly([[x,y-6],[x+6,y],[x,y+6],[x-6,y]],s.trim);poly([[x,y-3],[x+3,y],[x,y+3],[x-3,y]],s.shadow);
 }else{
  for(let yy=u+3;yy<b-3;yy+=6){rect(l+3,yy,w-6,1,s.shadow);for(let xx=l+3+(Math.floor((yy-u)/6)%2)*6;xx<r-3;xx+=12)rect(xx,yy,1,5,s.shadow)}
  rect(l+4,u+4,w-8,2,s.trim);rect(l+4,b-6,w-8,2,s.trim);rect(l+4,u+4,2,h-8,s.trim);rect(r-6,u+4,2,h-8,s.trim);
  poly([[x,y-15],[x+20,y],[x,y+15],[x-20,y]],s.shadow);
  poly([[x,y-12],[x+16,y],[x,y+12],[x-16,y]],s.accent);
  poly([[x-10,y+5],[x-12,y-5],[x-5,y],[x,y-9],[x+5,y],[x+12,y-5],[x+10,y+5]],s.trim);
  rect(x-9,y+7,18,2,s.trim);
 }
}
drawPlaza18=function(t,p){if(t<2||!civicPalette26[t])return basePlaza26(t,p);paving26(t,p)};
const gutters26=new Map(),gutterLayers26=new Map();
function gutterPlan26(t){
 if(gutters26.has(t))return gutters26.get(t);
 const result=[];
 for(const route of routes18[t]){
  if(route.width<9)continue;
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   for(let u=5;u<len-5;u+=9)for(const side of [-1,1]){
    const x=Math.round(a[0]+dx*u/len-dy/len*(route.width-1)*side),y=Math.round(a[1]+dy*u/len+dx/len*(route.width-1)*side);
    if(solidAt(x,y,t,4)||roadDistance10(x,y,t)>0||result.some(p=>Math.hypot(p.x-x,p.y-y)<5))continue;
    const plaza=cityPlan(t).plaza18;if(Math.abs(x-plaza.x)<plaza.w/2+4&&Math.abs(y-plaza.y)<plaza.h/2+4)continue;
    result.push({x,y,dx:dx/len,dy:dy/len});
   }
  }
 }
 gutters26.set(t,result);return result;
}
roads=function(n,ox,oy){
 baseRoads26(n,ox,oy);if(n<2)return;
 const t=Math.min(4,n),s=civicPalette26[t];
 let layer=gutterLayers26.get(t);
 if(!layer){layer=document.createElement('canvas');layer.width=500;layer.height=350;const ctx=layer.getContext('2d');
  const mark=(x,y,dx,dy,col,w)=>{ctx.fillStyle=col;for(let k=-3;k<=3;k++)ctx.fillRect(Math.round(x+dx*k)+8,Math.round(y+dy*k)+8,w,w)};
  for(const p of gutterPlan26(t)){mark(p.x,p.y,p.dx,p.dy,s.shadow,2);mark(p.x,p.y-1,p.dx,p.dy,s.mid,1)}
  gutterLayers26.set(t,layer);
 }g.drawImage(layer,-8,-8);
};
function frontage26(h,t){
 const {x,y,w,h:z}=h,s=civicPalette26[t],b=y+z;
 if(h.connector18||h.precinct17||h.suburb12)return;
 // Details stay within the existing wall silhouette, preserve shared-wall semantic geometry.
 const role=h.facade18||'cottage',cx=Math.round(x+w/2),yy=b-9;
 if(role==='market'||role==='timber'||role==='granary'){
  const c=role==='market'?'#916147':role==='timber'?'#745d44':'#857451';
  rect(x+5,b-4,w-10,2,'#51483b');rect(x+6,b-5,w-12,1,'#a08a67');
  for(let a=x+6;a<x+w-7;a+=12){rect(a,yy,4,3,c);rect(a,yy,4,1,'#bc9d70');rect(a+1,yy+3,2,3,'#5d4e3c')}
 }else if(role==='guild'||role==='keep'||role==='civic'){
  for(const a of [x+8,x+w-11]){
   rect(a,b-18,3,12,s.shadow);rect(a,b-18,1,12,s.edge);rect(a-1,b-19,5,2,s.trim);rect(a-1,b-6,5,2,s.mid);
  }
  rect(cx-5,b-20,10,2,s.shadow);rect(cx-4,b-18,8,7,s.accent);
  poly([[cx-4,b-11],[cx,b-8],[cx+4,b-11]],s.accent);rect(cx-1,b-17,2,6,s.trim);
 }else if(role==='forge'){
  rect(cx-9,b-5,18,2,'#605246');rect(cx-8,b-6,16,1,'#ad946b');
  rect(cx+6,b-16,5,6,'#433f34');rect(cx+7,b-15,3,3,'#ad794a');
 }else{
  rect(cx-5,b-3,10,2,'#544d3e');rect(cx-4,b-4,8,1,'#a2916f');
 }
}
building=function(h){
 baseBuilding26(h);const t=tier20();if(t<2)return;
 g.save();try{if(h.orientation18==='mirror'&&!h.precinct17){g.translate(2*h.x+h.w,0);g.scale(-1,1)}const cx=h.x+h.w/2,cy=h.y+h.h/2;g.translate(cx,cy);g.scale(.86,.92);g.translate(-cx,-cy);frontage26(h,t)}finally{g.restore()}
};
/* Marshal: independent silhouette, not a scaled knight. Heavy half-cloak, hollow crown,
   articulated poleaxe, blackened iron and second-phase ember apertures. */
const marshalBase26=eliteBody23;
function marshal26(x,y,f){
 const p=f.ePattern23||pattern23(f),phase=f.hp<=f.max/2,wind=f.eState23==='wind',recover=f.eState23==='recover',a=f.eFace23||0;
 const q=wind?clamp21(1-f.eTimer23/p.wind):recover?clamp21(1-f.eTimer23/p.recover):0;
 const flip=Math.cos(a)<-.25?-1:1,back=Math.sin(a)<-.65,front=Math.sin(a)>.65;
 const moving=!wind&&!recover&&motion21()&&Math.hypot(hero.x-x,hero.y-y)>p.trigger;
 const gait=moving?[0,2,3,1,-2,-3][Math.floor(clock/105)%6]:0;
 const X=Math.round(x)+(wind?-2*flip:recover?Math.round(Math.sin(q*Math.PI)*3)*flip:0),Y=Math.round(y)-(moving?Math.abs(gait)%2:0);
 const ink='#232825',black='#393d36',iron='#575d55',edge='#9b9c83',gold='#c4ab73',cloth=phase?'#79453a':'#523e38',glow=phase?'#e6a174':'#b5a174';
 const r=(a,b,w,h,col)=>rect(X+(flip>0?a:-a-w+1),Y+b,w,h,col);
 const sh=(pts,col)=>poly(pts.map(([u,v])=>[X+u*flip,Y+v]),col);
 g.save();try{
  g.save();g.globalAlpha*=.45;poly([[x-15,y+1],[x+12,y+1],[x+22,y+8],[x-10,y+9]],'#1b211b');g.restore();
  // Ragged half-cloak and long tabard, silhouette wider at shoulders than feet.
  sh([[-14,-29],[-8,-32],[-4,-13],[-6,3],[-12+gait,7],[-15+gait,3],[-19+gait,7],[-17,-9]],ink);
  sh([[-13,-27],[-8,-29],[-6,-10],[-8+gait,3],[-12+gait,4],[-15+gait,1],[-15,-11]],cloth);
  r(-12,-25,1,22,gold);r(-10,-18,2,9,'#3b3430');
  for(const [side,k] of [[-6,gait],[1,-gait]]){r(side,-7,6,11+k*.5,ink);r(side+1,-6,4,6+k*.5,iron);r(side,1+k*.5,6,3,black);r(side-1,4+k*.5,8,3,ink);r(side,4+k*.5,6,1,edge)}
  sh([[-13,-30],[-8,-34],[7,-34],[13,-28],[10,-12],[5,-5],[-6,-5],[-10,-12]],ink);
  sh([[-11,-28],[-7,-31],[7,-31],[11,-27],[8,-14],[4,-9],[-5,-9],[-9,-14]],iron);
  sh([[-9,-28],[0,-30],[8,-27],[6,-20],[0,-17],[-7,-20]],black);
  line26(X-6,Y-26,X+5,Y-26,edge);r(-1,-28,2,12,gold);
  r(-8,-17,16,2,ink);r(-7,-16,14,1,edge);r(-6,-12,12,2,black);
  sh([[-5,-13],[5,-13],[4,-4],[0,1],[-4,-4]],cloth);r(-1,-11,2,8,gold);
  // Angular pauldrons, asymmetry readable at gameplay scale.
  sh([[-19,-27],[-15,-34],[-8,-34],[-7,-28],[-11,-23],[-18,-23]],ink);
  sh([[-17,-27],[-14,-32],[-9,-32],[-9,-28],[-12,-25]],edge);
  sh([[7,-31],[15,-34],[19,-27],[16,-22],[9,-24]],ink);
  sh([[9,-30],[14,-32],[17,-27],[15,-25],[10,-26]],iron);r(11,-31,4,1,gold);
  // Tall visor, open crown prongs integrated into the helm, no duplicate headgear.
  sh([[-8,-34],[-7,-44],[-3,-48],[4,-48],[8,-43],[8,-34],[4,-29],[-4,-29]],ink);
  sh([[-6,-35],[-5,-43],[-2,-45],[4,-45],[6,-41],[6,-35],[3,-32],[-3,-32]],iron);
  r(-5,-44,10,2,edge);
  if(!back){r(-5,-39,10,3,ink);r(front?-3:1,-38,3,1,glow);r(-1,-35,2,3,edge)}else{r(-1,-43,2,10,black);r(-4,-37,8,1,gold)}
  sh([[-8,-43],[-10,-51],[-6,-48],[-4,-44],[-2,-52],[1,-46],[4,-51],[8,-44],[10,-50],[10,-43]],ink);
  sh([[-8,-44],[-8,-48],[-5,-45],[-3,-45],[-2,-49],[1,-45],[4,-48],[7,-44],[8,-47],[8,-43]],gold);
  r(-4,-44,8,1,'#e1c991');
  // Gauntlets and weapon: poleaxe head rotates with actual anticipation and attack mode.
  const aa=wind?a-(p.shape==='cone'?.95:.18)*flip:recover?a+(p.shape==='cone'?-.8+q*1.6:0):a-.55*flip;
  const dx=Math.cos(aa),dy=Math.sin(aa),px=-dy,py=dx,hx=X+flip*(wind?7:12)+Math.round(dx*(recover?5:0)),hy=Y-20+Math.round(dy*4);
  pixelLine08(X+flip*11,Y-27,hx,hy,ink,5);pixelLine08(X+flip*11,Y-26,hx,hy,iron,3);
  const pt=(l,s)=>[hx+dx*l+px*s,hy+dy*l+py*s];
  pixelLine08(...pt(-13,0),...pt(28,0),ink,4);pixelLine08(...pt(-12,0),...pt(27,0),'#8c7654',2);
  poly([pt(20,-1),pt(17,-8),pt(25,-10),pt(32,-6),pt(31,1),pt(26,2),pt(25,7),pt(21,6)],ink);
  poly([pt(21,-2),pt(19,-7),pt(25,-8),pt(30,-5),pt(29,0),pt(24,0)],edge);
  line26(...pt(25,-8),...pt(30,-5),phase?glow:'#d9d5b5');poly([pt(27,0),pt(36,0),pt(29,3)],gold);
  r(-13,-20,5,7,black);r(-12,-19,3,4,edge);rect(hx-2,hy-2,4,4,edge);
  if(phase){r(-4,-23,2,2,glow);r(2,-23,2,2,glow);r(-1,-15,2,2,glow)}
 }finally{g.restore()}
}
eliteBody23=function(x,y,f){if(f.elite23==='marshal')return marshal26(x,y,f);return marshalBase26(x,y,f)};
