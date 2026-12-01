
/* 0.20 — Ashlands: authored material palettes, world-space texture and restrained lighting.
   No changes to collisions, RNG, simulation, actors, combat or stage I canvas. */
const terrainCache20=new Map(),stoneCache20=new Map(),propCache20=new Map(),distanceCache20=new Map();
const terrainBefore20=groundArt,roadsBefore20=roads,treeBefore20=tree,detailsBefore20=cityDetails,sceneBefore20=scene;
const climate20={
 2:{grass:[[63,75,49],[77,88,55],[89,98,63],[102,107,71]],dirt:[[91,82,63],[106,94,70],[122,108,80]],stone:[[111,105,85],[126,119,98],[143,134,111]],leaf:['#293d29','#394e30','#52643b','#77834c']},
 3:{grass:[[56,69,48],[68,81,54],[81,90,61],[94,99,68]],dirt:[[84,80,64],[99,92,73],[113,103,82]],stone:[[101,105,94],[119,122,107],[139,139,121]],leaf:['#253b30','#364e39','#506748','#72865a']},
 4:{grass:[[53,64,49],[65,75,56],[78,84,63],[91,92,69]],dirt:[[81,76,65],[94,86,72],[109,99,81]],stone:[[101,102,94],[120,120,109],[138,136,122]],leaf:['#273a30','#394b39','#52634b','#75815e']}
};
const tier20=()=>Math.min(4,Math.max(1,playing?hero.stage:3));
const mod20=(x,n)=>((x%n)+n)%n;
function mix20(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function noise20(x,y,scale,seed){
 const xx=x/scale,yy=y/scale,i=Math.floor(xx),j=Math.floor(yy),u=xx-i,v=yy-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
 return (pixelNoise(i,j,seed)*(1-a)+pixelNoise(i+1,j,seed)*a)*(1-b)+(pixelNoise(i,j+1,seed)*(1-a)+pixelNoise(i+1,j+1,seed)*a)*b;
}
function material20(x,y,t,d=roadDistance10(x,y,t)){
 const p=climate20[t],grain=pixelNoise(x,y,720),field=.72*noise20(x,y,43,721)+.28*noise20(x,y,13,722),moist=noise20(x,y,85,723);
 let k=Math.max(0,Math.min(2,Math.floor(field*3))),grass=mix20(p.grass[k],p.grass[k+1],field*3-k);
 let wear=Math.max(0,Math.min(1,(7-d)/10))*.68;
 wear=Math.max(wear,Math.max(0,(moist-.64)*1.2));
 let rgb=mix20(grass,p.dirt[Math.min(2,Math.floor(field*3))],wear);
 const bump=grain<.025?-7:grain>.98?7:Math.round((grain-.5)*4);
 return rgb.map(v=>Math.max(0,Math.min(255,v+bump)));
}
function stonePixel20(x,y,t,d){
 const p=climate20[t],r=pixelNoise(x,y,732);
 if(d>1.4||(d>0&&r<.6))return null;
 const row=Math.floor(y/6),shift=mod20(row,2)*5,col=Math.floor((x+shift)/10),u=mod20(x+shift,10),v=mod20(y,6),n=pixelNoise(col,row,733+t);
 const joint=u===0||v===0||(u===1&&v===1)||(u===9&&v===5);
 const rgb=d>-.7||joint?mix20(p.stone[0],p.dirt[0],d>-.7?.6:.28):mix20(p.stone[1],p.stone[n>.55?2:0],Math.abs(n-.5)*1.4);
 const edge=v===1&&!joint?8:v===5&&!joint?-8:0,grain=r<.04?-9:r>.96?6:0;
 return rgb.map(c=>Math.max(0,Math.min(255,c+edge+grain)));
}
function distanceTile20(t,tx,ty){
 const key=[t,tx,ty].join(',');if(distanceCache20.has(key))return distanceCache20.get(key);
 const d=new Float32Array(4096);for(let y=0;y<64;y++)for(let x=0;x<64;x++)d[y*64+x]=roadDistance10(tx*64+x,ty*64+y,t);
 distanceCache20.set(key,d);if(distanceCache20.size>192)distanceCache20.delete(distanceCache20.keys().next().value);return d;
}
function cacheTile20(cache,t,tx,ty,stone){
 const key=[t,tx,ty].join(',');if(cache.has(key))return cache.get(key);
 const tile=document.createElement('canvas');tile.width=tile.height=64;const ctx=tile.getContext('2d'),im=ctx.createImageData(64,64),dist=distanceTile20(t,tx,ty);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const wx=tx*64+x,wy=ty*64+y,d=dist[y*64+x],rgb=stone?stonePixel20(wx,wy,t,d):material20(wx,wy,t,d);
  if(!rgb)continue;let i=(y*64+x)*4;im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 // Tufts occur in coherent patches, not a uniform confetti pattern; avoid road centers.
 if(!stone){for(let y=2;y<62;y+=3)for(let x=2;x<62;x+=3){
  const wx=tx*64+x,wy=ty*64+y,n=pixelNoise(wx,wy,734);
  if(n<.90||noise20(wx,wy,23,735)<.47||dist[y*64+x]<5)continue;
  ctx.fillStyle=climate20[t].leaf[1];ctx.fillRect(x,y,1,2);ctx.fillRect(x-1,y+1,3,1);ctx.fillStyle=climate20[t].leaf[3];ctx.fillRect(x+1,y-1,1,2);
 }}
 cache.set(key,tile);if(cache.size>192)cache.delete(cache.keys().next().value);return tile;
}
function tiled20(cache,t,ox,oy,stone){
 for(let ty=Math.floor(-oy/64);ty<=Math.floor((H-oy)/64);ty++)for(let tx=Math.floor(-ox/64);tx<=Math.floor((W-ox)/64);tx++)g.drawImage(cacheTile20(cache,t,tx,ty,stone),tx*64,ty*64);
}
groundArt=function(ox,oy){const t=tier20();if(t<2)return terrainBefore20(ox,oy);tiled20(terrainCache20,t,ox,oy,false)};
roads=function(n,ox,oy){
 if(n<2)return roadsBefore20(n,ox,oy);
 const t=Math.min(4,n);tiled20(stoneCache20,t,ox,oy,true);
 // Consistent southeast shadows, restricted to ground before any actor is rendered.
 g.save();for(const h of cityPlan(t).houses){
  const x=h.x,y=h.y+h.h,w=h.w;
  g.globalAlpha=.13;poly([[x-1,y-4],[x+w+6,y-4],[x+w+24,y+10],[x+18,y+10]],'#1b241d');
  g.globalAlpha=.20;poly([[x-1,y-3],[x+w+6,y-3],[x+w+13,y+4],[x+5,y+4]],'#20271e');
 }g.restore();
};
function tree20(x,y,t,kind){
 const p=climate20[t].leaf,n=pixelNoise(x,y,736),s=kind===2?1:kind===1?0.8:1.1;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
 g.globalAlpha=.28;poly([[-7,0],[8,0],[21,8],[4,9]],'#18251c');g.globalAlpha=1;
 rect(-1,-13,4,16,'#443d31');rect(-1,-12,1,13,'#867253');rect(2,-4,2,6,'#302f26');
 if(kind===1){
  for(let j=0;j<4;j++){const yy=-12-j*5,ww=10-j*2;poly([[-ww,yy+4],[0,yy-10],[ww,yy+4],[4,yy+6],[-4,yy+6]],p[0]);poly([[-ww+2,yy+2],[0,yy-8],[2,yy+3],[-3,yy+4]],p[1]);rect(-2,yy-4,2,3,p[2]);}
 }else{
  const clusters=kind===2?[[-6,-18,8],[4,-22,9],[8,-14,7],[-2,-10,7]]:[[-8,-19,8],[2,-25,10],[10,-17,9],[-3,-11,9]];
  for(const [cx,cy,r] of clusters){
   poly([[cx-r,cy-3],[cx-r+3,cy-r],[cx+2,cy-r-1],[cx+r,cy-4],[cx+r-1,cy+5],[cx+3,cy+r],[cx-r+1,cy+4]],p[0]);
   poly([[cx-r+2,cy-3],[cx-r+4,cy-r+2],[cx+1,cy-r],[cx+r-3,cy-4],[cx+2,cy+2],[cx-r+3,cy+3]],p[1]);
   for(let k=0;k<5;k++){let dx=Math.floor(pixelNoise(x+k,y+cx,737)*r)-r/2,dy=Math.floor(pixelNoise(y+k,x+cy,738)*r)-r/2;rect(cx+dx,cy+dy-2,3,2,k===0?p[3]:p[2]);}
  }
 }
 g.restore();
}
tree=function(x,y){const t=tier20();if(t<2)return treeBefore20(x,y);tree20(x,y,t,Math.floor(pixelNoise(x,y,739)*3))};
function props20(t){
 if(propCache20.has(t))return propCache20.get(t);
 let list=[];
 for(let y=26;y<314;y+=18)for(let x=57;x<426;x+=19){
  let xx=x+Math.floor(pixelNoise(x,y,740)*9)-4,yy=y+Math.floor(pixelNoise(y,x,741)*9)-4;
  if(pixelNoise(x,y,742)<.68||solidAt(xx,yy,t,11)||roadDistance10(xx,yy,t)<7||list.some(a=>Math.hypot(a.x-xx,a.y-yy)<22))continue;
  list.push({x:xx,y:yy,kind:Math.floor(pixelNoise(xx,yy,743)*3)});
 }
 propCache20.set(t,list);return list;
}
function prop20(a,t){
 const {x,y,kind}=a,p=climate20[t].leaf;
 g.save();g.globalAlpha=.32;rect(x-5,y+2,15,3,'#1d251b');g.restore();
 if(kind===0){ // small undergrowth, not an invisible collision obstacle
  poly([[x-6,y+1],[x-5,y-4],[x-2,y-7],[x+1,y-5],[x+4,y-7],[x+7,y-2],[x+6,y+2]],p[0]);rect(x-4,y-4,4,3,p[1]);rect(x+1,y-4,4,2,p[2]);rect(x+2,y-5,2,1,'#9a9866');
 }else if(kind===1){
  poly([[x-6,y+2],[x-4,y-3],[x+2,y-5],[x+7,y-1],[x+6,y+2]],'#555a4e');poly([[x-4,y-3],[x+2,y-5],[x+5,y-2],[x-2,y-1]],'#93917a');rect(x-1,y,6,1,'#757765');
 }else{
  rect(x-4,y-2,10,4,'#5d614d');rect(x-3,y-3,8,2,'#a29b7c');rect(x-3,y-1,1,3,'#74775e');rect(x+3,y-1,1,3,'#74775e');rect(x-1,y-4,3,2,p[2]);
 }
}
cityDetails=function(n,objects){detailsBefore20(n,objects);if(n>=2){let t=Math.min(n,4);for(const a of props20(t))objects.push([a.y-9,()=>prop20(a,t)])}};
let lightCache20=null;
function light20(t){
 const key=[W,H,t].join(',');if(lightCache20?.key!==key){
  const a=document.createElement('canvas');a.width=W;a.height=H;const ctx=a.getContext('2d');
  const vign=ctx.createRadialGradient(W*.48,H*.46,Math.min(W,H)*.24,W*.48,H*.46,Math.hypot(W,H)*.62);
  vign.addColorStop(0,'rgba(17,22,18,0)');vign.addColorStop(.66,'rgba(17,22,18,.075)');vign.addColorStop(1,'rgba(12,18,16,.27)');ctx.fillStyle=vign;ctx.fillRect(0,0,W,H);
  const wash=ctx.createLinearGradient(0,0,W,H);wash.addColorStop(0,'rgba(221,195,145,.045)');wash.addColorStop(1,'rgba(27,38,34,.09)');ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);
  lightCache20={key,canvas:a};
 }g.drawImage(lightCache20.canvas,0,0);
}
scene=function(){sceneBefore20();const t=tier20();if(t<2)return;g.save();try{light20(t)}finally{g.restore()}};
const invBefore20=inventory19;
inventory19=function(tab='gear'){
 invBefore20(tab);if(!inventoryOpen19)return;
 const m=$('#menu'),action=m.querySelector('.hc19-return'),p=m.querySelector('.panel');
 if(action&&p){m.appendChild(action);action.classList.add('hc20-stickyreturn')}
};

/* 0.20 second art pass — lower the architectural value range, preserve roof identity.
   Color transform is scoped to existing building/stone primitives, never actors or hit signals. */
const paintRect20=rect,paintPoly20=poly,buildBefore20=building,wallBefore20=cityWall,gateBefore20=gateTower18,plazaBefore20=drawPlaza18,gardenBefore20=gardenBed18;
let tintDepth20=0;const tintCache20=new Map();
function tintColor20(col){
 if(!tintDepth20||typeof col!=='string'||!/^#[0-9a-f]{6}$/i.test(col))return col;
 if(tintCache20.has(col))return tintCache20.get(col);
 const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)),lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2],chroma=Math.max(...rgb)-Math.min(...rgb);
 const amount=chroma<55?.16:chroma<90?.09:.035,shade=lum>125?amount:amount*.5;
 const target=[83,84,73];const v=rgb.map((c,i)=>Math.round(c*(1-shade)+target[i]*shade));
 const out='#'+v.map(c=>c.toString(16).padStart(2,'0')).join('');tintCache20.set(col,out);return out;
}
rect=function(x,y,w,h,col){paintRect20(x,y,w,h,tintColor20(col))};
poly=function(points,col){paintPoly20(points,tintColor20(col))};
function tintScope20(fn,args){
 tintDepth20++;try{return fn(...args)}finally{tintDepth20--}
}
building=function(h){if(tier20()<2)return buildBefore20(h);return tintScope20(buildBefore20,[h])};
cityWall=function(h){return tintScope20(wallBefore20,[h])};
gateTower18=function(...args){return tintScope20(gateBefore20,args)};
drawPlaza18=function(...args){return tintScope20(plazaBefore20,args)};
gardenBed18=function(...args){return tintScope20(gardenBefore20,args)};
