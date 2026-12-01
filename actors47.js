/* 0.47 — Living silhouettes: direction-specific articulated cloth/armor sprites and actual-distance gait. */
const gait47={distance:0,moving:false,angle:0,place:null};
function resetGait47(){Object.assign(gait47,{distance:0,moving:false,angle:0,place:null})}
function stepGait47(x,y,place){
 const dx=hero.x-x,dy=hero.y-y,n=Math.hypot(dx,dy),same=gait47.place===place;
 gait47.place=place;
 gait47.moving=same&&n>.01&&n<12&&dodgeTime<=0;
 if(gait47.moving){gait47.distance=(gait47.distance+n)%480;gait47.angle=Math.atan2(dy,dx)}
}
function dir47(a){
 const x=Math.cos(a),y=Math.sin(a);
 return Math.abs(x)>=Math.abs(y)?(x>=0?'east':'west'):(y>=0?'south':'north')
}
function stride47(distance,moving,direction){
 const phase=moving&&motion21()?((distance%24)+24)%24/24:0;
 const k=moving&&motion21()?Math.round(Math.sin(phase*Math.PI*2)*3):0;
 const lift=moving&&motion21()?Math.round(Math.abs(Math.sin(phase*Math.PI*2))):0;
 return {k,lift,phase,side:direction==='east'||direction==='west'}
}
const cloth47={ink:'#302b24',shadow:'#4a4333',mid:'#71684f',light:'#95886a',edge:'#b7a17a',skin:'#c6a580',skinShade:'#9b7d5d',boot:'#41392d',metal:'#798680',metalEdge:'#b9c4b3'};
function palette47(role,body){
 const p={...cloth47};
 if(role==='carpenter')Object.assign(p,{mid:'#79664a',light:'#a58b61',shadow:'#574834'});
 if(role==='farmer')Object.assign(p,{mid:'#566449',light:'#84906a',shadow:'#3e4938'});
 if(role==='keeper')Object.assign(p,{mid:'#625d69',light:'#92828a',shadow:'#453e4c'});
 if(body==='leather')Object.assign(p,{mid:'#825f43',light:'#ad8961',shadow:'#513b2d'});
 if(body==='mail')Object.assign(p,{mid:'#69756e',light:'#a4b0a3',shadow:'#46534d',edge:'#c5ccbd'});
 return p
}
function drawPerson47(x,y,opt){
 const {role='wanderer',body=null,head=null,charm=null,weapon=-1,angle=0,moving=false,distance=0,phase='idle',progress=0}=opt;
 const p=palette47(role,body),dir=dir47(angle),walk=stride47(distance,moving&&phase==='idle',dir),side=walk.side,back=dir==='north',flip=dir==='west'?-1:1;
 const q=Math.max(0,Math.min(1,progress)),wind=phase==='wind',swing=phase==='swing',dash=phase==='dodge',hurt=phase==='hurt';
 const lean=dash?3:wind?-1:swing?Math.round(Math.sin(q*Math.PI)*2):hurt?-1:0;
 const X=Math.round(x+Math.cos(angle)*lean),Y=Math.round(y)-walk.lift+(dash?2:0);
 const R=(a,b,w,h,col)=>rect(X+(side&&flip<0?-a-w+1:a),Y+b,w,h,col);
 const P=(pts,col)=>poly(pts.map(([a,b])=>[X+(side?flip:1)*a,Y+b]),col);
 const line=(a,b,c,d,col,n=1)=>pixelLine08(X+(side?flip:1)*a,Y+b,X+(side?flip:1)*c,Y+d,col,n);
 g.save();g.globalAlpha*=.32;poly([[x-9,y+3],[x+7,y+2],[x+12,y+6],[x-5,y+7]],'#1f251d');g.restore();
 // Two separately articulated legs. Foot travel is tied to world distance, never wall-clock time.
 for(const i of [-1,1]){
  const k=walk.k*i,hip=side?i*2:i*3,foot=side?hip+k:hip,fy=side?3:3+k;
  line(hip,-7,hip+(side?Math.round(k/2):0),-2,p.ink,4);
  line(hip+(side?Math.round(k/2):0),-2,foot,fy,p.shadow,3);
  R(foot-2,fy,5,3,p.ink);R(foot-1,fy,4,1,p.boot)
 }
 const armSwing=walk.k;
 const arm=(s,near)=>{
  const shoulder=side?(near?4:-3):s*6,elbow=side?shoulder+(near?-armSwing:armSwing):shoulder+s,
        handX=side?elbow+(near?-Math.round(armSwing/2):Math.round(armSwing/2)):elbow,
        handY=-5+(side?0:near?armSwing:-armSwing);
  line(shoulder,-17,elbow,-11,p.ink,4);line(shoulder,-16,elbow,-11,p.mid,3);
  line(elbow,-11,handX,handY,p.shadow,3);R(handX-1,handY,3,3,p.skinShade);R(handX,handY,2,2,p.skin)
 };
 if(side||back)arm(-1,false);
 // A narrow profile and asymmetric satchel give a different silhouette from front/back.
 const B=side?5:7;
 P([[-B,-17],[-3,-20],[3,-20],[B,-17],[B-1,-7],[-B+1,-6]],p.ink);
 P([[-B+1,-16],[-3,-19],[3,-19],[B-1,-16],[B-2,-8],[-B+2,-7]],p.mid);
 if(body==='mail'){
  for(let yy=-17;yy<=-9;yy+=2)for(let xx=-B+2+(yy%4===-1?1:0);xx<=B-3;xx+=3){R(xx,yy,2,1,p.light);R(xx+1,yy+1,1,1,p.shadow)}
  R(-B+2,-18,2*B-4,1,p.edge)
 }else if(body==='leather'){
  R(-B+2,-16,1,8,p.light);R(B-3,-16,1,8,p.shadow);
  for(let yy=-16;yy<-8;yy+=3)R(side?0:-1,yy,2,1,p.edge)
 }else{
  line(-B+2,-17,-B+3,-9,p.light);line(B-3,-16,B-4,-9,p.shadow);R(-2,-18,4,1,p.edge)
 }
 if(back){R(-3,-18,6,10,p.shadow);R(-2,-17,4,8,p.mid);R(-2,-17,1,7,p.light)}
 else if(role==='carpenter'){R(-4,-13,4,5,'#59432e');R(-3,-14,2,2,'#bd9b68')}
 else if(role==='farmer'){R(-B+2,-10,4,3,'#b39e76')}
 else if(role==='keeper'){R(-2,-13,5,4,'#867a64');R(0,-13,1,3,'#c0a779')}
 R(-B+1,-8,2*B-2,2,p.ink);R(-1,-8,3,2,p.edge);
 if(charm==='amulet'&&!back){R(0,-18,1,4,'#b09259');R(-1,-14,3,2,'#d1b47b')}
 if(side||back){R(-B-2,-9,4,6,p.ink);R(-B-1,-9,3,4,'#80684a');R(-B-1,-9,3,1,'#ba9b6d')}
 // Four directional heads: visible nose only in profile, no facial marks on the back.
 if(head==='helmet'){
  P([[-5,-26],[-3,-29],[3,-29],[5,-26],[5,-20],[-5,-20]],'#303735');
  R(-4,-27,8,5,p.metal);R(-3,-28,6,1,p.metalEdge);R(-4,-24,8,1,'#a0ada2');
  if(!back){R(-3,-22,6,4,p.skin);R(side?3:0,-24,2,5,p.metal);R(side?3:2,-22,1,1,p.ink)}else R(-3,-23,6,4,'#56635d')
 }else{
  R(-5,-27,10,9,p.ink);R(-4,-25,8,6,back?p.shadow:p.skin);
  R(-5,-28,10,4,p.shadow);R(-4,-28,7,1,p.light);
  if(!back){R(side?3:2,-23,1,1,p.ink);R(side?4:0,-22,1,2,p.skinShade);if(!side)R(-2,-23,1,1,p.ink)}
  else R(-3,-24,6,4,p.mid)
 }
 if(!side&&!back)arm(-1,false);
 if(weapon>=0){
  const a=wind?angle-1.2:swing?angle-1.05+q*2.1:dash?angle+Math.PI:dir==='north'?-1.7:dir==='south'?.95:dir==='west'?Math.PI+.55:-.55;
  const hx=X+Math.round(Math.cos(a)*9),hy=Y-10+Math.round(Math.sin(a)*5);
  pixelLine08(X+(side?flip*4:5),Y-16,hx,hy,p.ink,4);pixelLine08(X+(side?flip*4:5),Y-15,hx,hy,p.mid,2);
  rect(hx-1,hy-1,3,3,p.skin);blade21(hx,hy,a,weapon)
 }else if(wind||swing){
  const a=angle,n=wind?4:5+Math.round(Math.sin(q*Math.PI)*8),hx=X+Math.cos(a)*n,hy=Y-11+Math.sin(a)*n*.5;
  pixelLine08(X,Y-16,hx,hy,p.ink,4);pixelLine08(X,Y-15,hx,hy,p.mid,2);rect(hx-1,hy-1,4,3,p.skin)
 }else arm(1,true);
}
const actorBefore47=actor,startBefore47=start;
start=function(i){resetGait47();const ret=startBefore47(i);if(playing)gait47.place=place37();return ret};
actor=function(x,y,col,player,entity=null){
 if(!playing||!player||!gear46())return actorBefore47(x,y,col,player,entity);
 const e=gear46(),v=pose21(true,null,x,y),p=fx.find(e=>e.kind==='punch35'),hit=fx.find(e=>e.kind==='hurt'&&Math.hypot(e.x-x,e.y-y)<4);
 const phase=p?'swing':hit&&v.phase==='idle'?'hurt':v.phase;
 drawPerson47(x,y,{body:e.body,head:e.head,charm:e.charm,weapon:hero.weapon,angle:p?p.a:v.phase==='idle'&&gait47.moving?gait47.angle:v.a,moving:gait47.moving,distance:gait47.distance,phase,progress:p?1-p.t/.18:v.p})
};
function drawResident47(p,v){
 const s=residentState44(p),dist=s?.distance||0;
 drawPerson47(v.x,v.y,{role:p.id,angle:v.angle,moving:v.moving,distance:dist,weapon:-1})
}
