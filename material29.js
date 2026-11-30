/* 0.29 — Weathered masonry: restrained roofing, structural weathering, native sprite cache. */
const roofCache29=new Map();let roofScope29=0;
function roofPalette29(p){
 if(!roofScope29)return p;
 const key=p.join(',');if(roofCache29.has(key))return roofCache29.get(key);
 const rgb=p[1].match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));
 const [r,g,b]=rgb;let q;
 // Retain semantic distinction between clay, slate, moss and timber; avoid neon highlights.
 if(b>r+12)q=['#303b49','#45596e','#5b748d','#8597a5'];
 else if(g>r-12&&g>b+9)q=['#414737','#5e654c','#787e5e','#9a9b78'];
 else if(r>g+24)q=['#51352d','#80513e','#9b654b','#be8a65'];
 else q=['#514337','#755d47','#927456','#af9471'];
 roofCache29.set(key,q);return q;
}
const volumeBefore29=roofVolume15,roof17Before29=roof17,tilesBefore29=roofTiles;
roofVolume15=function(x,y,w,d,r,p){return volumeBefore29(x,y,w,d,r,roofPalette29(p))};
roof17=function(x,y,w,r,p,depth=12,hip=false){return roof17Before29(x,y,w,r,roofPalette29(p),depth,hip)};
roofTiles=function(x,y,w,r,k){const p=palettes[k];if(!roofScope29||!p)return tilesBefore29(x,y,w,r,k);palettes[k]=roofPalette29(p);try{return tilesBefore29(x,y,w,r,k)}finally{palettes[k]=p}};
const buildBefore29=building;
building=function(h){
 if(tier20()<2)return buildBefore29(h);
 roofScope29++;try{return buildBefore29(h)}finally{roofScope29--}
};
// Only the live scene uses cached building sprites. Atlas and semantic probes still call building().
// The exact existing occlusion branches are rendered directly, never baked into the cache.
let useBuildingCache29=true,buildingCache29=new WeakMap();const cacheStats29={hit:0,miss:0,culled:0,bypass:0};
function buildingBounds29(h){return {x:Math.floor(h.x)-28,y:Math.floor(h.y)-100,w:Math.ceil(h.w)+72,h:Math.ceil(h.h)+124}}
function occluded29(h){return playing&&hero.x>=h.x-5&&hero.x<=h.x+h.w+14&&hero.y>=h.y-66&&hero.y<h.y+5}
function sprite29(h,t){
 let a=buildingCache29.get(h);if(a?.tier===t){cacheStats29.hit++;return a}
 const b=buildingBounds29(h),canvas=document.createElement('canvas');canvas.width=b.w;canvas.height=b.h;
 const prev=g;try{g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-b.x,-b.y);building(h)}finally{g=prev}
 a={...b,tier:t,canvas};buildingCache29.set(h,a);cacheStats29.miss++;return a;
}
function drawBuilding29(h,ox,oy){
 if(!useBuildingCache29||tier20()<2)return building(h);
 const b=buildingBounds29(h);if(b.x+ox+b.w<0||b.y+oy+b.h<0||b.x+ox>W||b.y+oy>H){cacheStats29.culled++;return}
 if(g.globalAlpha!==1||occluded29(h)){cacheStats29.bypass++;return building(h)}
 const a=sprite29(h,tier20());g.drawImage(a.canvas,a.x,a.y);
}
// Second pass: hip and shed paths have independent dispatch and must use the same material family.
const hipBefore29=hip16,shedBefore29=shed16;
hip16=function(x,y,w,d,r,p){return hipBefore29(x,y,w,d,r,roofPalette29(p))};
shed16=function(x,y,w,d,r,p){return shedBefore29(x,y,w,d,r,roofPalette29(p))};
