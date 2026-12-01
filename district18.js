// HOLLOW CROWN 0.18 — authored district plans, connected arcades, coherent routes and material passes.
const cityPlan17b=cityPlan,layout17b=layout,building17b=building,details17b=cityDetails,road17b=roadDistance10,ground17b=groundArt,actor17b=actor,lab17b=artLab;
const planCache18=new Map();
const placements18={
 2:[[68,42,48,36],[116,48,42,30],[286,36,46,38],[332,28,52,48],[332,76,45,26],[66,183,52,40],[118,208,42,31],[276,180,48,42],[324,201,41,31],[365,183,42,40],[68,267,44,30],[112,253,45,44],[276,269,46,30],[322,255,43,44],[365,269,42,30]],
 3:[[66,45,52,39],[118,34,48,50],[278,28,70,56],[348,42,50,44],[348,86,42,28],[66,183,54,44],[120,212,43,34],[272,178,50,46],[322,202,43,34],[365,184,42,43],[68,268,46,32],[114,254,44,46],[274,270,48,31],[322,255,43,45],[365,270,42,30]],
 4:[[68,45,48,42],[116,58,44,34],[264,25,72,56],[336,32,61,49],[336,81,61,24],[66,184,54,44],[120,214,44,34],[258,184,51,42],[309,200,56,50],[365,185,42,41],[68,269,46,30],[114,257,44,42],[269,270,48,30],[317,254,48,45],[365,270,42,31]]
};
const group18=['west-north','west-north','civic','civic','civic','market','market','artisan','artisan','artisan','west-south','west-south','east-south','east-south','east-south'];
const orientation18={
 2:['front','mirror','mirror','front','mirror','mirror','front','front','mirror','front','front','mirror','mirror','front','mirror'],
 3:['mirror','front','front','mirror','front','front','mirror','mirror','front','mirror','mirror','front','front','mirror','front'],
 4:['front','mirror','front','front','front','mirror','front','front','mirror','front','front','mirror','mirror','front','mirror']
};
const connectorDefs18={
 2:[[112,62,8,16],[328,60,8,16],[114,222,8,16],[320,214,8,16],[108,281,8,16],[318,282,8,16]],
 3:[[114,61,8,18],[344,60,8,18],[116,220,8,16],[318,214,8,16],[110,281,8,16],[318,282,8,16]],
 4:[[112,66,8,18],[332,61,8,18],[116,222,8,16],[305,216,8,18],[110,281,8,16],[313,282,8,16]]
};
const routes18={
 2:[
  {width:9,points:[[42,142],[80,143],[121,158],[165,163],[214,154]]},
  {width:9,points:[[214,10],[214,50],[230,83],[237,120],[214,154]]},
  {width:9,points:[[438,142],[395,141],[353,151],[300,149],[214,154]]},
  {width:9,points:[[214,320],[214,280],[231,246],[235,204],[214,154]]},
  {width:6,points:[[82,116],[118,126],[153,143],[214,154]]},
  {width:6,points:[[275,153],[319,169],[351,203],[397,230]]}
 ],
 3:[
  {width:9,points:[[42,142],[91,139],[140,145],[190,153],[238,145]]},
  {width:9,points:[[214,10],[214,50],[220,86],[242,115],[238,145]]},
  {width:9,points:[[438,142],[390,150],[345,158],[292,153],[238,145]]},
  {width:9,points:[[214,320],[214,280],[224,244],[240,203],[238,145]]},
  {width:6,points:[[76,118],[115,132],[155,151],[190,153]]},
  {width:6,points:[[285,112],[326,125],[365,151],[420,164]]}
 ],
 4:[
  {width:10,points:[[42,142],[88,148],[130,164],[178,173],[218,163]]},
  {width:10,points:[[214,10],[214,52],[228,89],[239,126],[218,163]]},
  {width:10,points:[[438,142],[390,141],[350,153],[294,160],[218,163]]},
  {width:10,points:[[214,320],[214,280],[231,246],[239,206],[218,163]]},
  {width:7,points:[[80,118],[122,136],[166,160],[218,163]]},
  {width:7,points:[[274,162],[318,180],[354,215],[405,238]]}
 ]
};
const plazas18={
 2:{x:214,y:154,w:52,h:44,kind:'market'},
 3:{x:238,y:145,w:56,h:42,kind:'civic'},
 4:{x:218,y:163,w:58,h:46,kind:'cathedral'}
};
const gardens18={
 2:[
  [[72,108],[95,102],[124,111],[133,128],[116,143],[84,137],[68,123]],
  [[282,111],[309,104],[341,114],[349,132],[326,145],[294,137],[278,124]],
  [[68,235],[95,229],[126,240],[132,258],[109,270],[78,260],[63,246]],
  [[282,236],[309,230],[342,241],[350,260],[326,272],[294,264],[278,249]]
 ],
 3:[
  [[66,107],[96,98],[127,110],[137,128],[114,145],[79,138],[62,122]],
  [[286,112],[316,105],[348,118],[354,138],[326,150],[294,140],[280,125]],
  [[70,237],[101,228],[132,241],[136,260],[110,274],[77,264],[64,247]],
  [[283,238],[314,229],[348,243],[354,263],[326,276],[293,266],[277,249]]
 ],
 4:[
  [[68,110],[98,103],[128,117],[134,136],[109,151],[76,140],[62,124]],
  [[281,112],[311,104],[346,117],[352,137],[325,152],[292,140],[276,124]],
  [[69,239],[98,230],[129,243],[135,262],[109,276],[76,266],[62,249]],
  [[280,239],[311,231],[345,245],[351,264],[325,278],[292,267],[276,250]]
 ]
};
const gateRects18=[[160,-10,30,38],[244,-10,30,38],[160,293,30,38],[244,293,30,38],[25,88,36,36],[25,161,36,36],[406,88,36,36],[406,161,36,36]];
const groups18=[
 {id:'northwest',indices:[0,1]},
 {id:'civic',indices:[2,3,4]},
 {id:'market',indices:[5,6]},
 {id:'artisan',indices:[7,8,9]},
 {id:'southwest',indices:[10,11]},
 {id:'southeast',indices:[12,13,14]}
];
cityPlan=function(stage){
 const t=Math.min(4,Math.max(2,stage));
 if(planCache18.has(t))return planCache18.get(t);
 const old=cityPlan17b(t),houses=old.houses.map(h=>({...h})),positions=placements18[t];
 for(let i=0;i<15;i++){
  const [x,y,w,z]=positions[i];
  Object.assign(houses[i],{x,y,w,h:z,block18:group18[i],orientation18:orientation18[t][i],facade18:houses[i].variant==='inn'?'timber':houses[i].variant==='market'?'market':houses[i].variant==='smith'?'forge':houses[i].variant==='guild'?'guild':houses[i].variant==='keep'?'keep':houses[i].variant==='granary'?'granary':houses[i].variant==='cathedral'||houses[i].variant==='chapel'?'civic':'cottage'});
  if(houses[i].precinct17)houses[i].orientation18='front';
 }
 const connectors18=connectorDefs18[t].map((a,i)=>({x:a[0],y:a[1],w:a[2],h:a[3],kind:0,variant:'cottage',r:'#b7b9a7',block16:true,block18:groups18[i].id,connector18:true}));
 const plaza=plazas18[t];
 const result={...old,houses,connectors18,blocks18:groups18,plaza18:plaza,solids:[...houses,...connectors18,...old.walls]};
 planCache18.set(t,result);
 return result;
};
layout=function(n){return n<2?layout17b(n):cityPlan(n).houses.concat(cityPlan(n).connectors18||[])};
function segment18(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u);
}
function suburbRoute18(h){
 const x=h.x+h.w/2,y=h.y+h.h+5;
 if(h.x<0)return [[x,y],[Math.max(0,x+28),y+3],[44,h.y<140?142:160]];
 if(h.x>436)return [[x,y],[Math.min(470,x-28),y+2],[428,h.y<140?142:160]];
 if(h.y<12)return [[x,y],[x+18,0],[214,16]];
 return [[x,y],[x-18,340],[214,315]];
}
roadDistance10=function(x,y,t){
 if(t<2)return road17b(x,y,t);
 const tier=Math.min(4,Math.max(2,t)),p=cityPlan(tier);
 let d=(x<44||x>432||y<12||y>319)?road17b(x,y,tier):1e3;
 for(const route of routes18[tier])for(let i=1;i<route.points.length;i++)d=Math.min(d,segment18(x,y,route.points[i-1],route.points[i])-route.width);
 const plaza=p.plaza18;
 d=Math.min(d,Math.max(Math.abs(x-plaza.x)-plaza.w/2,Math.abs(y-plaza.y)-plaza.h/2)-1);
 for(const h of p.houses){
  const cx=h.x+h.w/2,front=h.y+h.h+(h.suburb12?12:5);
  const halfDepth=h.suburb12?12:6;
  d=Math.min(d,Math.max(Math.abs(x-cx)-(h.w/2+6),Math.abs(y-front)-halfDepth));
 }
 for(const h of p.connectors18||[]){
  const cx=h.x+h.w/2,front=h.y+h.h+2;
  d=Math.min(d,Math.max(Math.abs(x-cx)-(h.w/2+3),Math.abs(y-front)-5));
 }
 return d;
};
const grassGround18=ground17b;
groundArt=function(ox,oy){
 grassGround18(ox,oy);
 const stage=playing?hero.stage:3;
 if(stage<2)return;
 const t=Math.min(4,Math.max(2,stage));
 // Garden accents are rendered as bounded planters in cityDetails, not large flat terrain patches.
};
function gateTower18(x,y,vertical=false){
 g.save();
 rect(x-2,y+4,20,19,'#586b45');
 rect(x,y,16,19,'#929b86');
 poly([[x+16,y],[x+22,y-5],[x+22,y+14],[x+16,y+19]],'#69796a');
 rect(x-2,y-3,20,4,'#c7c8b3');
 for(let i=0;i<3;i++){rect(x-2+i*7,y-8,5,7,'#b7bba8');rect(x-2+i*7,y-8,5,2,'#e0ddc8')}
 rect(x+5,y+7,5,12,'#45554c');
 rect(x+6,y+8,2,9,'#a18c65');
 if(vertical){rect(x+2,y+2,2,16,'#d2cfb9')}
 g.restore();
}
function gardenBed18(points,index){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 rect(cx-12,cy-7,24,2,'#aaa38a');rect(cx-12,cy+5,24,2,'#aaa38a');rect(cx-12,cy-5,2,10,'#8a8d77');rect(cx+10,cy-5,2,10,'#8a8d77');
 rect(cx-10,cy-4,20,8,'#71884e');rect(cx-8,cy-2,16,4,'#829957');
 for(let i=0;i<3;i++){const x=cx-6+i*6,y=cy-1-(i%2);rect(x,y,4,3,i%2?'#567a43':'#66894b');rect(x+1,y-2,2,2,'#93a65f')}
 rect(cx-1,cy-5,2,2,'#d0b779');
}
function drawPlaza18(t,plaza){
 const x=plaza.x,y=plaza.y,w=plaza.w,h=plaza.h;
 poly([[x-w/2+7,y-h/2],[x+w/2-8,y-h/2+2],[x+w/2,y-7],[x+w/2-5,y+h/2-5],[x-9,y+h/2],[x-w/2,y+5]],'#8f927d');
 poly([[x-w/2+10,y-h/2+4],[x+w/2-10,y-h/2+5],[x+w/2-5,y-7],[x+w/2-10,y+h/2-9],[x-8,y+h/2-4],[x-w/2+5,y+4]],'#b8b39e');
 for(let yy=y-h/2+8;yy<y+h/2-5;yy+=7)for(let xx=x-w/2+9;xx<x+w/2-8;xx+=9){
  rect(xx,yy,6,1,'#928f7b');
  if((Math.floor(xx/9)+Math.floor(yy/7))%3===0)rect(xx+2,yy+2,2,1,'#d0c8ae');
 }
 if(t===2){
  rect(x-8,y-7,16,12,'#776b50');rect(x-6,y-5,12,8,'#637e78');rect(x-3,y-3,6,4,'#a6b9a2');
  rect(x-10,y-9,20,3,'#d1c5a7');rect(x-2,y-13,4,4,'#b5a77e');
 }else if(t===3){
  rect(x-10,y-7,20,12,'#777d70');rect(x-7,y-4,14,7,'#6c9188');rect(x-4,y-2,8,3,'#a9c1ad');
  rect(x-12,y-9,24,3,'#d2c8ae');rect(x-2,y-13,4,5,'#b6a879');
 }else{
  rect(x-13,y-8,26,13,'#7d8578');rect(x-9,y-5,18,8,'#667f78');rect(x-5,y-2,10,4,'#a6b9a2');
  rect(x-15,y-10,30,3,'#d2c9b0');rect(x-2,y-16,4,6,'#b8a879');
 }
}
cityDetails=function(n,objects){
 if(n<2)return details17b(n,objects);
 const t=Math.min(4,Math.max(2,n)),p=cityPlan(t),plaza=p.plaza18;
 drawPlaza18(t,plaza);
 for(const pts of gardens18[t])gardenBed18(pts,t);
 for(const wall of p.walls)objects.push([wall.y+wall.h,()=>cityWall(wall)]);
 const gatePositions=[[165,4,false],[249,4,false],[165,307,false],[249,307,false],[35,96,true],[35,169,true],[418,96,true],[418,169,true]];
 for(const [x,y,v] of gatePositions)objects.push([y+22,()=>gateTower18(x,y,v)]);
 for(const h of p.houses){
  if(h.suburb12)continue;
  const x=h.x+3,y=h.y+h.h+5;
  rect(x-4,y,h.w+9,4,'#a6a08a');rect(x-3,y+3,h.w+7,1,'#898b78');
  if(h.variant==='smith'||h.variant==='inn')objects.push([h.y+h.h+.1,()=>ambient11(h,settings.motion?clock:0)]);
  if(h.facade18==='market')objects.push([h.y+h.h+3,()=>{for(let k=0;k<3;k++){const sx=h.x+5+k*12,sy=h.y+h.h-12;rect(sx,sy,9,3,k%2?'#c3a06b':'#9a5840');rect(sx,sy+3,2,7,'#74553b');rect(sx+7,sy+3,2,7,'#74553b')}}]);
 }
 if(t===2){
  for(const [x,y] of [[181,174],[224,177],[262,163]])objects.push([y+10,()=>{rect(x,y,17,3,'#75533c');poly([[x-1,y],[x+8,y-8],[x+18,y]],'#a4563c');rect(x+1,y+3,2,8,'#6d5038');rect(x+15,y+3,2,8,'#6d5038')}]);
 }else if(t===3){
  for(const [x,y] of [[190,100],[286,180],[240,204]])objects.push([y+14,()=>{rect(x,y,2,17,'#765b40');rect(x+2,y+1,9,8,'#8e4d38');rect(x+2,y+1,9,1,'#c8a06a')}]);
 }else{
  for(const [x,y] of [[248,126],[260,190],[178,205]])objects.push([y+12,()=>{rect(x,y,3,15,'#796448');rect(x-2,y-2,7,3,'#d0c6a9');rect(x-1,y-7,5,5,'#9b9d88');rect(x,y-6,3,3,'#d5c7a2')}]);
 }
};
function facade18(h){
 const x=h.x,y=h.y,w=h.w,z=h.h,b=y+z,v=h.facade18;
 if(v==='timber'){
  rect(x+2,y+2,w-5,2,'#66452f');rect(x+2,y+11,w-5,2,'#745039');
  for(let i=5;i<w-3;i+=10){rect(x+i,y+2,2,12,'#68472f');rect(x+i+1,y+3,1,10,'#c09a6b')}
  for(let i=8;i<w-8;i+=17){rect(x+i,y+15,8,7,'#3f5149');rect(x+i+1,y+16,6,5,'#78928a');rect(x+i+3,y+15,1,7,'#d4c8a7')}
 }else if(v==='market'){
  const ay=b-17;rect(x+2,ay,w-4,3,'#72503a');
  for(let i=0;i<w-7;i+=8){rect(x+3+i,ay+3,5,5,i%16?'#b88b57':'#9b5039');rect(x+3+i,ay+8,2,6,'#74543a')}
  rect(x+3,ay+2,w-6,1,'#e1c48c');
 }else if(v==='forge'){
  rect(x+4,b-16,13,10,'#463c31');rect(x+6,b-14,9,6,'#d28a43');rect(x+7,b-13,6,4,'#f0c16b');
  rect(x+w-13,y-18,7,18,'#777b6b');rect(x+w-14,y-20,9,3,'#c4bca4');rect(x+w-11,y-23,4,3,'#8b8b78');
  rect(x+22,y+9,8,6,'#3f5148');rect(x+23,y+10,6,4,'#d39b55');
 }else if(v==='guild'){
  rect(x+w/2-8,y+5,16,9,'#76543a');rect(x+w/2-6,y+7,12,5,'#b89a65');rect(x+w/2-2,y+8,4,3,'#8b4b37');
  rect(x+5,y+18,8,7,'#40524a');rect(x+6,y+19,6,5,'#8fa08c');
  rect(x+w-14,y+18,8,7,'#40524a');rect(x+w-13,y+19,6,5,'#8fa08c');
 }else if(v==='keep'){
  rect(x+2,y+3,3,z-6,'#8b927f');rect(x+w-6,y+3,3,z-6,'#737d70');
  for(let i=7;i<w-4;i+=12){rect(x+i,y+7,3,8,'#45554b');rect(x+i+1,y+8,1,6,'#b6b9a4')}
  for(let i=3;i<w-5;i+=10){rect(x+i,y-3,6,4,'#d0cbb3');rect(x+i,y-3,6,1,'#ece5d1')}
 }else if(v==='granary'){
  for(let i=7;i<w-5;i+=10){rect(x+i,y+5,2,z-9,'#77583d');rect(x+i+3,y+7,2,z-13,'#d0b38a')}
  rect(x+w/2-5,y-13,10,5,'#806044');rect(x+w/2-3,y-11,6,2,'#c2a16a');
 }else{
  rect(x+4,y+4,3,z-8,'#7d6248');rect(x+w-7,y+4,3,z-8,'#7d6248');
  rect(x+w/2-4,b-13,8,12,'#403a31');rect(x+w/2-3,b-12,6,10,'#72533b');
  rect(x+6,y+10,7,8,'#40514a');rect(x+7,y+11,5,6,'#83998b');
 }
}
function connectorArt18(h){
 const x=h.x,y=h.y,w=h.w,z=h.h;
 g.save();
 rect(x-2,y+z-2,w+5,3,'#5d7046');
 rect(x,y+3,w,z-3,'#aeb39d');
 poly([[x+w,y+3],[x+w+5,y],[x+w+5,y+z-3],[x+w,y+z]],'#75816f');
 rect(x-1,y,w+2,3,'#d1c8ad');rect(x+1,y+4,w-2,z-6,'#4c5a4d');
 arch14(x+1,y+5,Math.max(5,w-2),Math.max(8,z-5));
 rect(x+1,y+z-3,w-2,2,'#b5a47f');
 g.restore();
}
building=function(h){
 if(h.connector18){connectorArt18(h);return}
 const mirror=h.orientation18==='mirror'&&!h.precinct17;
 g.save();
 try{
  if(mirror){g.translate(2*h.x+h.w,0);g.scale(-1,1)}
  const stage=playing?hero.stage:3;
  if(stage>=2&&!h.precinct17){const cx=h.x+h.w/2,cy=h.y+h.h/2;g.translate(cx,cy);g.scale(.86,.92);g.translate(-cx,-cy)}
  building17b(h);if(h.facade18&&!h.precinct17)facade18(h)
 }finally{g.restore()}
};
actor=function(x,y,col,player,entity=null){
 const t=playing?hero.stage:3;
 if(t<2)return actor17b(x,y,col,player,entity);
 g.save();g.translate(x,y);g.scale(.9,.92);g.translate(-x,-y);actor17b(x,y,col,player,entity);
 if(player){
  rect(x-5,y-7,10,4,'#aeb7a7');rect(x-3,y-6,6,2,'#68796e');rect(x-7,y-8,3,8,'#743d35');rect(x+5,y-11,2,12,'#e1d7b8');
 }else if(col==='#71818c'){
  rect(x-5,y-16,10,3,'#c0c6bd');rect(x-3,y-18,6,2,'#d9d7c7');rect(x-7,y-5,3,7,'#8e9b91');
 }else if(col==='#60794b'){
  rect(x-5,y-15,10,3,'#3f5d3d');rect(x-3,y-17,6,2,'#6e8d4f');rect(x+4,y-8,3,6,'#c2a36d');
 }else{
  rect(x-5,y-9,10,2,'#c4a47b');rect(x-3,y-5,6,2,'#d3c3a0');
 }
 g.restore();
};
function district18PreviewBounds(t){
 const shapes=cityPlan(t).solids;
 const x0=Math.floor(Math.min(0,...shapes.map(h=>h.x))-32),y0=Math.floor(Math.min(0,...shapes.map(h=>h.y))-64);
 const x1=Math.ceil(Math.max(480,...shapes.map(h=>h.x+h.w))+40),y1=Math.ceil(Math.max(360,...shapes.map(h=>h.y+h.h))+36);
 return {x0,y0,x1,y1,w:x1-x0,h:y1-y0};
}
function renderDistrict18(t,geometryOnly=false){
 const b=district18PreviewBounds(t),old={w:W,h:H,cw:c.width,ch:c.height,playing,hero,foes,drops,fx,clock};
 const snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);
 const out=document.createElement('canvas');out.width=b.w;out.height=b.h;
 try{
  W=b.w;H=b.h;c.width=W;c.height=H;g.imageSmoothingEnabled=false;
  playing=true;hero={x:214,y:145,stage:t};foes=[];drops=[];fx=[];clock=500;
  if(!geometryOnly)rect(0,0,W,H,'#85b451');
  g.save();
  try{
   g.translate(-b.x0,-b.y0);
   if(!geometryOnly){groundArt(-b.x0,-b.y0);roads(t,-b.x0,-b.y0)}
   const objects=[];
   for(const h of layout(t))objects.push([h.y+h.h,()=>{g.save();try{building(h)}finally{g.restore()}}]);
   cityDetails(t,objects);objects.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  }finally{g.restore()}
  out.getContext('2d').drawImage(c,0,0);return out;
 }finally{
  c.width=old.cw;c.height=old.ch;W=old.w;H=old.h;g.imageSmoothingEnabled=false;g.drawImage(snap,0,0);
  playing=old.playing;hero=old.hero;foes=old.foes;drops=old.drops;fx=old.fx;clock=old.clock;
 }
}

artLab=function(){
 lab17b();
 const panel=document.querySelector('#menu .panel');if(!panel)return;
 const section=document.createElement('section');section.className='district18-atlas';
 section.innerHTML='<p class="eyebrow">Авторские городские ансамбли · 0.18</p><p>Три разных плана: торговый квартал, дворянский город и цитадель. Превью включают пригороды и используют игровые примитивы архитектуры, дорожек и общую геометрию столкновений.</p>';
 for(const t of [2,3,4]){
  const figure=document.createElement('figure');figure.className='district18-figure';
  const label=document.createElement('figcaption');label.textContent=['','', 'II · Торговый город','III · Дворянский квартал','IV · Цитадель'][t];
  const canvas=renderDistrict18(t);canvas.id='district18_t'+t;canvas.style.width='100%';canvas.style.height='auto';canvas.style.position='static';canvas.style.imageRendering='pixelated';
  figure.appendChild(label);figure.appendChild(canvas);section.appendChild(figure);
 }
 panel.appendChild(section);
};
window.district18AllowedRegions=function(t){
 const p=cityPlan(t),plaza=p.plaza18;
 return {buildings:p.houses.map(h=>[h.x-20,h.y-44,h.x+h.w+28,h.y+h.h+18]),connectors:p.connectors18.map(h=>[h.x-18,h.y-40,h.x+h.w+24,h.y+h.h+14]),routes:routes18[t],plaza:[plaza.x-plaza.w/2-3,plaza.y-plaza.h/2-3,plaza.x+plaza.w/2+3,plaza.y+plaza.h/2+3],gardens:gardens18[t],gates:gateRects18,suburbPaths:[]};
};
window.district18QA=function(t){
 const p=cityPlan(t);
 return {houseCount:p.houses.length,connectorCount:p.connectors18.length,blockCount:p.blocks18.length,groups:p.blocks18,variants:p.houses.slice(0,15).map(h=>h.variant),roles:p.houses.slice(2,5).map(h=>h.precinct17||null),stage:t};
};
if(typeof navCache!=='undefined')navCache.clear();
if(typeof roadTiles10!=='undefined')roadTiles10.clear();
if(typeof tiles16!=='undefined')tiles16.clear();
