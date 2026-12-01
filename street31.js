/* 0.31 — Streetcraft. Authored civic micro-scenes, not random prop scatter.
   Ground markings are walkable; all wall signs are inside existing solid facades. */
const streetThemes31={
 2:{ink:'#4f493c',mid:'#78664c',edge:'#ab9471',accent:'#98724f',cloth:'#785242'},
 3:{ink:'#46534d',mid:'#68796c',edge:'#a4ad96',accent:'#7d9586',cloth:'#465e59'},
 4:{ink:'#494b49',mid:'#75756c',edge:'#b0ab93',accent:'#a58b64',cloth:'#76534a'}
};
const districtMark31={market:'trade',guild:'guild',artisan:'drain',orchard:'bed',noble:'seal',procession:'runner',garden:'bed',southcourt:'drain',cathedral:'votive',ceremonial:'runner',garrison:'ranks',eastcourt:'seal',westgarden:'bed'};
const signRole31={inn:'cup',market:'trade',smith:'anvil',guild:'guild',granary:'grain',hall:'seal',chapel:'votive',keep:'ranks'};
const streetPlans31=new Map(),streetLayers31=new Map();
function streetPlan31(stage){
 const t=Math.min(4,Math.max(2,stage));
 if(streetPlans31.has(t))return streetPlans31.get(t);
 const p=cityPlan(t),sites=roadPlan25(t),lamps=lamps27(t),marks=[],signs=[];
 // One composed detail per district, only when its full footprint fits a walkable court.
 // Search a deterministic native-pixel grid, not gameplay RNG or nearest arbitrary grass.
 for(const z of precincts28[t]){
  const k=districtMark31[z.id],xs=z.points.map(q=>q[0]),ys=z.points.map(q=>q[1]);
  const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys);
  const mx=(l+r)/2,my=(u+b)/2;
  let best=null,score=Infinity;
  for(let y=u+7;y<=b-7;y+=3)for(let x=l+9;x<=r-9;x+=3){
   if(![[-8,-6],[8,-6],[-8,6],[8,6],[0,0]].every(([dx,dy])=>precinctAt28(t,x+dx,y+dy)?.id===z.id))continue;
   if(solidAt(x,y,t,9)||sites.some(s=>Math.hypot(x-s.x,y-s.y)<26)||lamps.some(s=>Math.hypot(x-s.x,y-s.y)<13))continue;
   if(Math.hypot(x-p.plaza18.x,y-p.plaza18.y)<24||marks.some(s=>Math.hypot(x-s.x,y-s.y)<24))continue;
   // Preserve the main movement spine. Flat drains and rugs can sit beside, not over, it.
   if(roadDistance10(x,y,t)<-4)continue;
   const rank=(x-mx)**2+(y-my)**2;
   if(rank<score){score=rank;best={id:z.id,kind:k,x,y}}
  }
  if(best)marks.push(best);
 }
 for(const h of p.houses){
  const kind=signRole31[h.variant];if(!kind||h.precinct17||h.suburb12||h.w<26||h.h<21)continue;
  // Left/right wall bay avoids the central doorway and the roof silhouette.
  const x=Math.round(h.x+(h.orientation18==='mirror'?h.w-8:8)),y=Math.round(h.y+h.h-12);
  signs.push({kind,x,y,depth:h.y+h.h,h});
 }
 const result={marks,signs};streetPlans31.set(t,result);return result;
}
function mark31(ctx,m,t){
 const {x,y,kind:k}=m,p=streetThemes31[t];
 const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
 // low-contrast inlays and material changes: never resemble loot or danger indicators.
 if(k==='trade'||k==='runner'){
  r(-8,-5,16,10,p.ink);r(-7,-4,14,8,p.cloth);r(-6,-3,12,1,p.edge);r(-6,2,12,1,p.edge);
  for(let i=-4;i<=4;i+=4){r(i,-2,2,4,p.mid);r(i,0,2,1,p.accent)}
 }else if(k==='drain'){
  r(-8,-3,16,6,p.mid);r(-7,-2,14,4,p.ink);for(let i=-6;i<=6;i+=3)r(i,-2,1,4,p.edge);r(-8,3,16,1,p.ink);
 }else if(k==='bed'){
  r(-8,-5,16,10,p.ink);r(-7,-4,14,8,'#565e46');r(-6,-3,12,1,p.mid);r(-6,3,12,1,p.mid);
  for(let i=-5;i<=5;i+=5){r(i,-2,2,4,'#738064');r(i+1,-1,1,1,p.accent)}
 }else if(k==='ranks'){
  for(let i=-7;i<=5;i+=4){r(i,-4,2,8,p.ink);r(i,-3,1,6,p.edge)}
  r(-8,-5,16,1,p.mid);r(-8,4,16,1,p.mid);
 }else{
  r(-6,-4,12,8,p.ink);r(-4,-5,8,10,p.ink);r(-5,-3,10,6,p.mid);r(-3,-4,6,8,p.mid);
  if(k==='votive'){r(-1,-3,2,6,p.edge);r(-4,-1,8,2,p.edge)}
  else if(k==='guild'){r(-3,-2,6,1,p.edge);r(-2,-1,4,3,p.edge);r(-1,2,2,1,p.accent)}
  else{r(-3,-1,6,2,p.edge);r(-1,-3,2,6,p.accent)}
 }
}
function streetLayer31(t){
 if(streetLayers31.has(t))return streetLayers31.get(t);
 const c=document.createElement('canvas');c.width=480;c.height=330;
 const ctx=c.getContext('2d');for(const m of streetPlan31(t).marks)mark31(ctx,m,t);
 streetLayers31.set(t,c);return c;
}
function wallSign31(s,t){
 const {x,y,kind:k,h}=s,p=streetThemes31[t];
 const r=(a,b,w,z,c)=>rect(x+a,y+b,w,z,c);
 g.save();try{
  // Match the existing foreground-building opacity rule.
  if(playing&&hero.x>=h.x-5&&hero.x<=h.x+h.w+13&&hero.y>=h.y-36&&hero.y<h.y+5)g.globalAlpha*=.55;
  r(-4,-6,8,10,p.ink);r(-3,-5,6,8,p.cloth);r(-3,-5,6,1,p.edge);
  r(-2,2,4,1,p.mid);
  if(k==='cup'){r(-2,-3,3,4,p.edge);r(1,-2,2,2,p.edge);r(-2,0,3,1,p.accent)}
  else if(k==='anvil'){r(-3,-2,6,1,p.edge);r(-2,-1,4,2,p.edge);r(-2,1,4,1,p.accent)}
  else if(k==='grain'){r(-1,-4,1,6,p.edge);r(-2,-3,3,1,p.accent);r(-2,-1,3,1,p.edge)}
  else if(k==='trade'){r(-2,-3,5,1,p.edge);r(0,-4,1,5,p.edge);r(-3,0,2,1,p.accent);r(2,0,2,1,p.accent)}
  else if(k==='votive'){r(0,-4,1,6,p.edge);r(-2,-2,5,1,p.edge)}
  else if(k==='ranks'){r(-2,-4,1,5,p.edge);r(0,-3,1,5,p.accent);r(2,-4,1,5,p.edge)}
  else{r(-2,-3,5,1,p.edge);r(-2,-1,1,3,p.edge);r(2,-1,1,3,p.edge);r(-1,1,3,1,p.accent)}
 }finally{g.restore()}
}
const roadsBefore31=roads,detailsBefore31=cityDetails;
roads=function(n,ox,oy){roadsBefore31(n,ox,oy);if(n>=2)g.drawImage(streetLayer31(Math.min(4,n)),0,0)};
cityDetails=function(n,objects){
 detailsBefore31(n,objects);if(n<2)return;const t=Math.min(4,n);
 for(const s of streetPlan31(t).signs)objects.push([s.depth+.01,()=>wallSign31(s,t)]);
};
