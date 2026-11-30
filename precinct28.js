
/* 0.28 — Three Courts. District-scale ground architecture, not extra prop scatter.
   Ground treatments are entirely traversable. All solid footprints remain unchanged. */
const precincts28={
 2:[
  {id:'market',kind:'brick',points:[[51,175],[168,175],[177,244],[157,258],[51,258]],tone:0},
  {id:'guild',kind:'brick',points:[[271,22],[396,22],[409,108],[383,123],[273,115]],tone:1},
  {id:'artisan',kind:'earth',points:[[266,171],[412,171],[418,249],[268,249]],tone:0},
  {id:'orchard',kind:'garden',points:[[52,98],[143,98],[157,126],[128,132],[52,127]],tone:0}
 ],
 3:[
  {id:'noble',kind:'ashlar',points:[[265,18],[408,18],[414,110],[394,128],[273,121]],tone:1},
  {id:'procession',kind:'ashlar',points:[[189,35],[242,35],[251,112],[273,135],[271,170],[251,181],[188,178],[181,128],[197,97]],tone:0},
  {id:'artisan',kind:'earth',points:[[264,174],[414,174],[420,250],[265,250]],tone:0},
  {id:'garden',kind:'garden',points:[[51,96],[143,96],[163,127],[146,136],[52,134]],tone:1},
  {id:'southcourt',kind:'ashlar',points:[[264,253],[417,253],[417,306],[264,306]],tone:0}
 ],
 4:[
  {id:'cathedral',kind:'ashlar',points:[[253,17],[416,17],[416,116],[392,128],[260,128]],tone:1},
  {id:'ceremonial',kind:'ashlar',points:[[182,37],[246,37],[253,124],[263,143],[263,187],[190,187],[181,132],[194,93]],tone:0},
  {id:'garrison',kind:'brick',points:[[53,174],[168,174],[180,246],[163,261],[54,261]],tone:1},
  {id:'eastcourt',kind:'ashlar',points:[[252,174],[418,174],[418,249],[252,249]],tone:0},
  {id:'southcourt',kind:'ashlar',points:[[258,254],[417,254],[417,307],[258,307]],tone:1},
  {id:'westgarden',kind:'garden',points:[[53,99],[151,99],[160,126],[143,136],[53,133]],tone:0}
 ]
};
const material28={
 2:{brick:['#746650','#8e7a5f','#9b896c','#b09a76'],ashlar:['#777465','#8e8a75','#9d9980','#b4ac90'],earth:['#675e4b','#796b52','#8a795c','#a08b66'],garden:['#465641','#576449','#657255','#85896a']},
 3:{brick:['#686358','#7b7667','#8c8674','#a29b87'],ashlar:['#666e66','#80867b','#92988a','#a9ae9b'],earth:['#62604e','#74705d','#84806b','#9b947d'],garden:['#465a4b','#546959','#62745f','#84927a']},
 4:{brick:['#686257','#80766a','#948678','#a89b83'],ashlar:['#636b67','#7b827b','#91978b','#a5a99b'],earth:['#616052','#716d5f','#837d6e','#968d7c'],garden:['#46564a','#526456','#63725e','#829079']}
};
const precinctCache28=new Map();
function insidePoly28(x,y,pts){
 let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;
 }return c;
}
function precinctAt28(t,x,y){return (precincts28[t]||[]).find(z=>insidePoly28(x,y,z.points))||null}
function precinctLayer28(t){
 if(precinctCache28.has(t))return precinctCache28.get(t);
 const c=document.createElement('canvas');c.width=480;c.height=330;const a=c.getContext('2d');
 const trace=(p)=>{a.beginPath();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath()};
 for(const z of precincts28[t]){
  const pal=material28[t][z.kind],xs=z.points.map(p=>p[0]),ys=z.points.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys);
  a.save();trace(z.points);a.clip();a.fillStyle=pal[1];a.fillRect(l,u,r-l,b-u);
  if(z.kind==='brick'||z.kind==='ashlar'){
   const sw=z.kind==='brick'?8:12,sh=z.kind==='brick'?5:8;
   for(let yy=Math.floor(u/sh)*sh;yy<b;yy+=sh){
    const shift=(Math.floor(yy/sh)&1)*sw/2;
    for(let xx=Math.floor(l/sw)*sw-shift;xx<r;xx+=sw){
     const v=pixelNoise(Math.floor(xx/sw),Math.floor(yy/sh),280+t+z.tone*3);
     a.fillStyle=pal[0];a.fillRect(xx,yy,sw,sh);
     a.fillStyle=v<.21?pal[1]:v>.84?pal[3]:pal[2];a.fillRect(xx+1,yy+1,sw-1,sh-1);
     a.fillStyle=pal[3];a.globalAlpha=.22;a.fillRect(xx+1,yy+1,sw-2,1);a.globalAlpha=1;
     if(v>.92){a.fillStyle=pal[0];a.fillRect(xx+sw-3,yy+sh-2,2,1)}
    }
   }
  }else{
   for(let yy=u;yy<b;yy+=3)for(let xx=l;xx<r;xx+=3){
    const v=noise20(xx,yy,17,284+t),n=pixelNoise(xx,yy,285);
    a.fillStyle=pal[v<.35?0:v>.68?2:1];a.fillRect(xx,yy,3,3);
    if(n>.97){a.fillStyle=pal[3];a.fillRect(xx,yy,2,1)}
   }
   if(z.kind==='garden'){
    // Recessed, flat garden parterre; edge beds do not imply physical barriers.
    const cx=Math.round((l+r)/2),cy=Math.round((u+b)/2);
    a.fillStyle=pal[0];a.fillRect(l+7,cy-3,r-l-14,7);a.fillRect(cx-3,u+5,7,b-u-10);
    a.fillStyle=pal[3];a.fillRect(l+8,cy,r-l-16,1);a.fillRect(cx,u+6,1,b-u-12);
   }
  }
  // A continuous border makes each block read as one civic ensemble.
  trace(z.points);a.strokeStyle=pal[0];a.lineWidth=5;a.stroke();
  trace(z.points);a.strokeStyle=pal[3];a.lineWidth=1;a.stroke();
  a.restore();
 }
 precinctCache28.set(t,c);return c;
}
const groundBefore28=groundArt;
groundArt=function(ox,oy){
 groundBefore28(ox,oy);const t=tier20();if(t>=2)g.drawImage(precinctLayer28(t),0,0);
};
/* Remove repetitive isolated grass props from paved courts, retain all authored buildings,
   walls, gardens, lamps and roads. This is rendering-only filtering. */
const propsBefore28=props20;
props20=function(t){return propsBefore28(t).filter(p=>{const z=precinctAt28(t,p.x,p.y);return !z||z.kind==='garden'||z.kind==='earth'})};

/* Pass 2: stone paths merge into stone courts instead of cutting across them.
   Clip only the old road surface, never architectural shadow or lighting layers. */
function paved28(t,x,y){const z=precinctAt28(t,x,y);return !!z&&(z.kind==='brick'||z.kind==='ashlar')}
const tileBefore28=tiled20,gutterBefore28=gutterPlan26;
tiled20=function(cache,t,ox,oy,stone){
 if(!stone||!precincts28[t])return tileBefore28(cache,t,ox,oy,stone);
 g.save();try{
  g.beginPath();g.rect(-Math.round(ox)-4,-Math.round(oy)-4,W+8,H+8);
  for(const z of precincts28[t])if(z.kind==='brick'||z.kind==='ashlar'){
   z.points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  }
  g.clip('evenodd');tileBefore28(cache,t,ox,oy,stone);
 }finally{g.restore()}
};
gutterPlan26=function(t){return gutterBefore28(t).filter(p=>!paved28(t,p.x,p.y))};
