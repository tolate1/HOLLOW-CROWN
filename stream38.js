/* 0.38 — World Streaming. Expanded wilderness, deterministic spatial chunks and bounded active data. */
const CHUNK38=128,MAX_CHUNKS38=72,chunkCache38=new Map();
const oldRoadBounds38={...roadBounds36};
Object.assign(roadBounds36,{x0:-240,x1:2190,y0:-320,y1:620});
const spatialStats38={generated:0,queries:0,maxCollisionCandidates:0};
function roadChunk38(r,cx,cy){
 const key=r.id+':'+cx+':'+cy;
 if(chunkCache38.has(key)){const a=chunkCache38.get(key);chunkCache38.delete(key);chunkCache38.set(key,a);return a}
 const left=cx*CHUNK38,top=cy*CHUNK38,right=left+CHUNK38,bottom=top+CHUNK38,trees=[];
 // Stable lattice anchors plus deterministic jitter. Generate neighboring anchors only
 // to assign each tree to exactly one half-open chunk, independent of traversal order.
 for(let iy=Math.ceil((top-10+45)/35);iy<=Math.floor((bottom+10+45)/35);iy++)for(let ix=Math.ceil((left-10+220)/30);ix<=Math.floor((right+10+220)/30);ix++){
  const x=-220+ix*30,y=-45+iy*35;
  const xx=x+Math.round(pixelNoise(x,y,r.seed)*20)-10,yy=y+Math.round(pixelNoise(y,x,r.seed+1)*20)-10;
  if(xx<left||xx>=right||yy<top||yy>=bottom||xx<roadBounds36.x0+10||xx>roadBounds36.x1-10||yy<roadBounds36.y0+10||yy>roadBounds36.y1-10)continue;
  if(Math.abs(yy-roadY36(r,xx))<28||pixelNoise(x,y,r.seed+2)<(r.a===2?.22:.42))continue;
  trees.push({x:xx,y:yy,kind:Math.floor(pixelNoise(xx,yy,r.seed+3)*3),id:r.id+':'+ix+':'+iy})
 }
 const chunk={trees};chunkCache38.set(key,chunk);spatialStats38.generated++;
 while(chunkCache38.size>MAX_CHUNKS38)chunkCache38.delete(chunkCache38.keys().next().value);
 return chunk
}
function treesIn38(r,x0,y0,x1,y1){
 const out=[];
 for(let cy=Math.floor(y0/CHUNK38);cy<=Math.floor(y1/CHUNK38);cy++)for(let cx=Math.floor(x0/CHUNK38);cx<=Math.floor(x1/CHUNK38);cx++)
  for(const t of roadChunk38(r,cx,cy).trees)if(t.x>=x0&&t.x<=x1&&t.y>=y0&&t.y<=y1)out.push(t);
 return out
}
roadGate36=function(r,side){const x=side===0?-220:2170;return {x,y:roadY36(r,x)}};
roadBlocked36=function(r,x,y){
 const b=roadBounds36;if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)return true;
 const a=treesIn38(r,x-8,y-5,x+2,y+5);spatialStats38.queries++;
 spatialStats38.maxCollisionCandidates=Math.max(spatialStats38.maxCollisionCandidates,a.length);
 return a.some(t=>Math.abs(x-t.x-3)<5&&Math.abs(y-t.y)<5)
};
function clampWorld38(){
 const b=road36()?roadBounds36:BOUNDS;
 hero.x=Math.max(b.x0,Math.min(b.x1,hero.x));hero.y=Math.max(b.y0,Math.min(b.y1,hero.y))
}
worldPosition37=function(h=hero){
 if(!world35(h))return null;
 const r=road36(h);if(!r){const p=settlements37.find(p=>p.id===h.stage);return p?{x:p.x,y:p.y}:null}
 const a=settlements37.find(p=>p.id===r.a),b=settlements37.find(p=>p.id===r.b),t=Math.max(0,Math.min(1,(h.x+220)/2390));
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
};
function migrateSpatial38(h){
 const w=world35(h);if(!w||w.spatial38===1)return false;
 const r=road36(h);if(r){
  const x=Number.isFinite(h.x)?h.x:-220,y=Number.isFinite(h.y)?h.y:roadY36(r,x);
  const t=Math.max(0,Math.min(1,(x+220)/750)),xx=Math.round(-220+t*2390),yy=Math.round(roadY36(r,xx)+y-roadY36(r,x));
  h.x=xx;h.y=roadBlocked36(r,xx,yy)?roadY36(r,xx):yy
 }
 w.spatial38=1;return true
}
const startBefore38=start,departBefore38=depart36;
start=function(i){if(saves[i])migrateSpatial38(saves[i]);return startBefore38(i)};
depart36=function(a){const w=world35();if(w)w.spatial38=1;return departBefore38(a)};
