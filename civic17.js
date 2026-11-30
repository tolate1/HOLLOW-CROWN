// 0.17: authored citadel precinct. Keep other tiers and village renderer intact.
const city16c=cityPlan,building16c=building,details16c=cityDetails,road16c=roadDistance10,lab16c=artLab;
let precinct17=null;
cityPlan=function(stage){if(stage<4)return city16c(stage);if(precinct17)return precinct17;const p=city16c(4),houses=p.houses.map(h=>({...h}));
 // One compound: nave and fortified chapter house share a party wall, with a low cloister on the south.
 [[264,34,72,49,'nave'],[336,34,61,49,'chapter'],[336,83,61,24,'cloister']].forEach(([x,y,w,z,role],j)=>Object.assign(houses[2+j],{x,y,w,h:z,precinct17:role}));
 return precinct17={...p,houses,solids:[...houses,...p.walls]};};
// Hand-authored roof plane, pixel clusters rather than full-width high-contrast lines.
const slate17=['#35446d','#526fa4','#7899c5','#a5b8d6'],terra17=['#713c29','#ad5935','#cf7b49','#e5a56e'];
function surface17(points,p,lit){g.save();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]),x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs)),y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));rect(x0,y0,x1-x0+1,y1-y0+1,lit?p[1]:p[0]);for(let y=y0;y<y1;y+=4){for(let x=x0+(Math.floor(y/4)%2)*3-6;x<x1;x+=7){let n=pixelNoise(x,y,217);rect(x,y,6,3,lit?(n>.68?p[2]:p[1]):(n>.72?p[1]:p[0]));rect(x,y+3,6,1,lit?p[0]:p[1]);if(n>.48)rect(x+1,y,4,1,lit?p[2]:p[1]);if(n>.88&&lit)rect(x+1,y,2,1,p[3]);}}g.restore();}
function roof17(x,y,w,r,p,depth=12,hip=false){const a=[x-2,y],b=[x+w+2,y],d=[x-2+depth,y-depth],e=[x+w+2+depth,y-depth];const l=[x+Math.round(w*(hip?.22:.5)),y-r],rr=[x+Math.round(w*(hip?.78:.5))+depth,y-r-depth];surface17([a,b,rr,l],p,true);surface17([b,e,rr],p,false);surface17([d,a,l,rr],p,false);poly([l,rr,[rr[0],rr[1]+2],[l[0],l[1]+2]],p[3]);rect(x-2,y,w+5,2,p[0]);}
function stoneFace17(x,y,w,z,d=8){rect(x,y,w,z,'#c4c5af');poly([[x+w,y],[x+w+d,y-d],[x+w+d,y+z-d],[x+w,y+z]],'#8b9788');for(let j=2;j<z-2;j+=5){for(let i=1;i<w-3;i+=8){let a=i+(j%10?3:0);if(a+5>=w)continue;let n=pixelNoise(x+a,y+j,218);if(n>.35){rect(x+a,y+j,5,3,n>.82?'#b0b4a1':'#b8bca7');rect(x+a,y+j+2,5,1,'#9b9f8c');}}}rect(x,y+z-3,w,3,'#939a83');rect(x,y,2,z,'#d7d4be');for(let j=6;j<z-4;j+=7){rect(x+w-4,y+j,4,2,'#9b9f8c');rect(x+1,y+j,4,1,'#e1ddc2');}}
function glass17(x,y,w,z){arch14(x,y,w,z);rect(x+3,y+5,w-6,z-6,'#354e68');rect(x+4,y+6,2,z-8,'#728fb4');rect(x+w-4,y+6,1,z-8,'#afaa73');rect(x+3,y+Math.round(z*.55),w-6,1,'#d0bc83');}
function tower17(x,B,w,z,p){let y=B-z;stoneFace17(x,y,w,z,6);rect(x-2,y+5,w+5,3,'#e1ddc2');glass17(x+Math.floor(w/2)-4,y+13,8,15);roof17(x,y,w,18,p,6,false);rect(x+Math.floor(w/2)+3,y-24,1,9,'#bba46c');rect(x+Math.floor(w/2)+1,y-21,5,1,'#e0ca8f');}
function civic17(h){const {x,y,w,h:z,precinct17:v}=h,B=y+z;g.save();shadow11(h);
 if(v==='nave'){
  // Long steep nave, buttresses, tall bell tower. No roof spills into chapter house.
  stoneFace17(x+2,y+8,w-15,z-8,8);roof17(x+2,y+8,w-15,23,slate17,8,true);
  // Covered connector is continuous with the chapter house party wall.
  stoneFace17(x+w-16,y+26,16,z-26,3);roof17(x+w-16,y+26,15,7,slate17,3,true);arch14(x+w-13,y+34,8,z-34);
  for(let i=5;i<w-19;i+=15){glass17(x+i,y+16,10,20);rect(x+i-2,y+12,3,z-13,'#d7d5bc');rect(x+i-3,B-5,5,5,'#b0b39b');}
  tower17(x+6,B-2,18,z+12,slate17);rect(x+4,y+12,23,3,'#a7ac9a');rect(x+5,y+12,21,1,'#dedbc6');glass17(x+11,y+20,8,11);arch14(x+w-30,B-20,14,20);rect(x+w-32,B,18,3,'#dbd3b9');
 }else if(v==='chapter'){
  stoneFace17(x,y+5,w-10,z-5,7);roof17(x,y+5,w-10,15,terra17,7,true);
  for(let i=8;i<w-18;i+=14)glass17(x+i,y+15,9,13);
  rect(x+1,y+33,w-11,3,'#d7d1b3');for(let i=4;i<w-19;i+=14){rect(x+i,y+38,3,9,'#a6ab95');rect(x+i,y+38,1,9,'#d8d5bb');}rect(x+1,y+36,w-11,1,'#969b86');
  // Corner turret with crenels, visually subordinate to bell tower.
  let tx=x+w-18,ty=y-5;stoneFace17(tx,ty,16,z+5,6);rect(tx-2,ty-3,21,5,'#bfc4ae');for(let i=0;i<3;i++){rect(tx-2+i*7,ty-8,5,7,'#d1d2bb');rect(tx-2+i*7,ty-8,5,1,'#eeead4');}glass17(tx+5,ty+10,7,12);
 }else{
  // Open arcade visually joins the chapter wall; low roof, not another tall house.
  stoneFace17(x+1,y+1,w-9,z-1,5);roof17(x+1,y+1,w-9,8,terra17,5,true);for(let i=5;i<w-13;i+=13){arch14(x+i,y+6,10,z-6);rect(x+i-2,y+3,2,z-3,'#ddd7be');}rect(x+1,B,w-7,3,'#d3c7a6');
 }g.restore();}
building=function(h){return h.precinct17?civic17(h):building16c(h)};
// Precinct court uses one defined footprint with a stepped entrance, not detached grass gaps.
roadDistance10=function(x,y,t){let d=road16c(x,y,t);if(t<4||x<250||x>420||y<78||y>132)return d;const courtyard=Math.max(266-x,x-405,110-y,y-127);return Math.min(d,courtyard);};
cityDetails=function(n,objects){details16c(n,objects);if(n<4)return;for(let x=270;x<404;x+=12){rect(x,120,7,2,'#d6cbb0');rect(x,122,7,1,'#9e9a80');}rect(265,127,140,2,'#c0b59b');for(let i=0;i<5;i++){let x=286+i*20;rect(x,116,7,3,'#b1aa8d');rect(x,116,7,1,'#ded1aa');}for(const x of [272,398]){rect(x,112,5,8,'#77765e');rect(x-2,111,9,2,'#c4bfa0');rect(x,108,5,4,'#627c46');}};
// Actual compound preview uses generous canvas bounds, no crop of the tower or cloister.
artLab=function(){lab16c();let wrap=document.createElement('div');wrap.innerHTML='<p class="eyebrow">Соборный квартал · 0.17</p><canvas id="precinct17" width="200" height="184" style="position:static;width:100%;height:auto;image-rendering:pixelated"></canvas>';$('#atlas').parentNode.appendChild(wrap);let snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);c.width=200;c.height=184;g.imageSmoothingEnabled=false;rect(0,0,200,184,'#85b451');let hs=cityPlan(4).houses.slice(2,5);hs.forEach(h=>building({...h,x:h.x-248,y:h.y+36}));$('#precinct17').getContext('2d').drawImage(c,0,0);c.width=snap.width;c.height=snap.height;g.imageSmoothingEnabled=false;g.drawImage(snap,0,0)};
