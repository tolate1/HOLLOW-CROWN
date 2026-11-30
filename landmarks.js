// 0.11: architectural landmarks, directional shadows and ambient smoke.
const building10=building,roads10=roads,details10=cityDetails,lab10=artLab;
function landmark11(h){
 const {x,y,w,h:z,variant:v}=h,mid=Math.round(x+w/2),base=y+z;
 if(v==='chapel'||v==='cathedral'){
  const tall=v==='cathedral',tx=x+5,ty=y-(tall?43:32),tw=tall?14:11;
  masonry(tx,ty+10,tw,base-ty-10);rect(tx+tw,ty+12,4,base-ty-12,'#666e70');
  poly([[tx-3,ty+12],[tx+Math.floor(tw/2),ty-4],[tx+tw+5,ty+12]],'#32465c');
  poly([[tx-3,ty+12],[tx+Math.floor(tw/2),ty-4],[tx+Math.floor(tw/2),ty+12]],'#647c9d');
  rect(tx+Math.floor(tw/2),ty-9,1,7,'#cbb990');rect(tx+Math.floor(tw/2)-2,ty-7,5,1,'#cbb990');
  rect(tx+3,ty+16,tw-6,9,'#35454c');rect(tx+4,ty+17,tw-8,5,'#b1a075');
  const wx=mid+5,wy=y+8;rect(wx-5,wy+2,11,11,'#626b6c');rect(wx-3,wy,7,13,'#364c62');rect(wx-1,wy+2,3,9,'#a4bbba');rect(wx-3,wy+6,7,1,'#d3bd85');
 }else if(v==='keep'){
  for(const tx of [x+1,x+w-12]){masonry(tx,y-12,11,z+12);rect(tx-2,y-15,15,4,'#afb2a4');for(let i=0;i<3;i++){rect(tx-2+i*6,y-19,4,5,'#bec3b5');rect(tx-2+i*6,y-19,4,1,'#e1ddc6')}rect(tx+4,y-5,3,10,'#46534f')}
  rect(mid-5,y+5,10,14,'#555f5d');rect(mid-4,y+6,8,2,'#acb0a1');rect(mid-2,y+7,4,10,'#79453b');rect(mid-1,y+9,2,4,'#d5bb83');
 }else if(v==='guild'||v==='hall'){
  rect(mid-6,y+5,12,13,'#66513b');rect(mid-5,y+6,10,11,v==='guild'?'#3e5b57':'#88493e');rect(mid-1,y+8,2,6,'#ddc78c');rect(mid-3,y+10,6,2,'#ddc78c');
 }else if(v==='smith'){
  rect(x+3,base-8,9,5,'#393c3b');rect(x+4,base-7,7,2,'#d28645');rect(x+5,base-7,3,1,'#f1bc72');
 }
}
building=function(h){building10(h);if(h.variant)landmark11(h)};
function shadow11(h){const {x,y,w,h:z}=h;g.save();g.globalAlpha=.13;poly([[x+2,y+z-3],[x+w+8,y+z-3],[x+w+30,y+z+15],[x+18,y+z+15]],'#31422e');g.globalAlpha=.19;poly([[x+2,y+z-2],[x+w+8,y+z-2],[x+w+23,y+z+10],[x+12,y+z+10]],'#31422e');g.restore()}
roads=function(n,ox,oy){roads10(n,ox,oy);if(n>=2)for(const h of cityPlan(n).houses)shadow11(h)};
function ambient11(h,t){if(h.variant!=='smith'&&h.variant!=='inn')return;let x=h.x+h.w-9,y=h.y-22;g.save();for(let j=0;j<5;j++){let p=((t/2200+j/5)%1+1)%1,dx=Math.floor(p*13+Math.sin(j*3+p*3)*2),yy=y-Math.floor(p*25),ww=3+Math.floor(p*7);g.globalAlpha=.34*(1-p);rect(x+dx,yy,ww,3+Math.floor(p*4),'#b2b7a3');g.globalAlpha=.27*(1-p);rect(x+dx+1,yy-1,ww-2,2,'#e1ddc6')}g.restore()}
cityDetails=function(n,objects){details10(n,objects);let t=settings.motion?clock:0;for(const h of cityPlan(n).houses){if(h.variant==='smith'||h.variant==='inn')objects.push([h.y+h.h+.1,()=>ambient11(h,t)])}};
artLab=function(){lab10();let wrap=document.createElement('div');wrap.innerHTML='<p class="eyebrow">Достопримечательности · 0.11</p><canvas id="landmarks11" width="240" height="104" style="position:static;width:100%;height:auto;image-rendering:pixelated"></canvas>';$('#atlas').parentNode.appendChild(wrap);let snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);c.width=240;c.height=104;g.imageSmoothingEnabled=false;rect(0,0,240,104,'#85a25c');for(let i=0;i<3;i++){let h={x:12+i*80,y:52,w:37,h:32,kind:[2,4,1][i],variant:['cathedral','keep','guild'][i],roof10:'hip'};shadow11(h);building(h)}$('#landmarks11').getContext('2d').drawImage(c,0,0);c.width=snap.width;c.height=snap.height;g.imageSmoothingEnabled=false;g.drawImage(snap,0,0)};
