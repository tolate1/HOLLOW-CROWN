// 0.12 — suburbs, varied block silhouettes and connected public lanes.
const plan11=cityPlan,tree11=tree,build11=building,dist11=roadDistance10,detail11=cityDetails,lab11=artLab;
const plans12=new Map();
const outskirts12=[
 [-54,67,42,38,1,'inn','hip'],[472,76,45,33,3,'market','shed'],
 [-64,183,48,35,0,'townhouse','gable'],[470,188,47,37,4,'granary','hip'],
 [-122,56,35,33,4,'granary','shed'],[532,52,39,41,1,'townhouse','gable'],
 [-128,207,36,39,1,'townhouse','hip'],[533,217,40,31,3,'market','shed'],
 [109,-66,46,34,4,'smith','shed'],[274,349,47,35,1,'inn','hip']
];
cityPlan=function(stage){const t=Math.min(4,Math.max(2,stage));if(plans12.has(t))return plans12.get(t);const old=plan11(t);const houses=old.houses.map(h=>({...h}));
 // Distinct tiers expand beyond the wall, preserving the four main approaches.
 const count=t===2?4:t===3?8:10;
 for(let i=0;i<count;i++){let [x,y,w,z,k,v,roof10]=outskirts12[i];let dy=t===3?(i%2?7:-5):0;houses.push({x,y:y+dy,w,h:z,kind:k,variant:v,roof10,district10:t,suburb12:true,r:['#a94e2e','#b16a37','#546c9c','#79463b','#777d55'][k]});}
 // Increase the visible mass of civic blocks without narrowing the gate lanes.
 if(t>=3){houses[2].w+=5;houses[2].h+=3;houses[3].w+=3;houses[5].w+=5;houses[9].h+=3;houses[1].y+=5;houses[7].y-=3;}
 const result={...old,houses,solids:[...houses,...old.walls]};plans12.set(t,result);return result};
roadDistance10=function(x,y,t){let d=dist11(x,y,t);if(t<2)return d;const p=cityPlan(t);
 for(const h of p.houses){if(!h.suburb12)continue;const cx=h.x+h.w/2,base=h.y+h.h+5;
  // Paved approach runs from the front door to the nearest main road, with an apron.
  const apron=Math.max(Math.abs(x-cx)-(h.w/2+6),Math.abs(y-base)-6);
  const horizontal=h.x<38||h.x>436;const a=horizontal?Math.min(base,140):Math.min(cx,214),b=horizontal?Math.max(base,140):Math.max(cx,214);
  const side=h.x<38?h.x-10:h.x+h.w+18;const turn=horizontal&&base>140;
  const lane=horizontal?Math.max(Math.abs(x-(turn?side:cx))-5,a-y,y-b):Math.max(Math.abs(y-base)-5,a-x,x-b);
  const join=turn?Math.max(Math.abs(y-base)-5,Math.min(cx,side)-x,x-Math.max(cx,side)):horizontal?1000:Math.max(Math.abs(x-214)-5,Math.min(base,140)-y,y-Math.max(base,140));
  d=Math.min(d,apron,lane,join);
 }return d};
tree=function(x,y){const n=playing?hero.stage:3;if(n<2)return tree11(x,y);const p=cityPlan(n);if(p.houses.some(h=>x>h.x-20&&x<h.x+h.w+20&&y>h.y-40&&y<h.y+h.h+19)||roadDistance10(x+3,y,n)<8)return;
 let v=pixelNoise(x,y,71);if(v<.54)return tree11(x,y);
 // Narrow cypress and broad orchard canopies: no uniformly repeated round trees.
 const cx=x+4;rect(x-6,y,20,3,'#637845');rect(cx-1,y-14,3,16,'#75573d');rect(cx-1,y-9,1,10,'#b19161');
 if(v<.77){for(let j=0;j<28;j++){let half=Math.max(1,Math.floor(2+j*.32-Math.max(0,j-20)*.78));rect(cx-half,y-34+j,half*2+1,1,'#34543a');rect(cx-half+1,y-34+j,half,1,'#547c46');if(j%4===0)rect(cx-half+1,y-34+j,2,1,'#789b55');}}
 else{for(const [dx,dy,w,h] of [[-11,-20,17,13],[1,-25,17,15],[-5,-29,15,16],[5,-16,13,11]]){rect(cx+dx+2,y+dy,w-4,h,'#42663b');rect(cx+dx,y+dy+3,w,h-6,'#42663b');rect(cx+dx+3,y+dy+2,w-5,h-5,'#638849');rect(cx+dx+3,y+dy+2,w-7,2,'#8da758');}for(let i=0;i<5;i++){let xx=cx-7+Math.floor(pixelNoise(x+i,y,73)*20),yy=y-24+Math.floor(pixelNoise(x,y+i,74)*15);rect(xx,yy,2,2,'#b7a05f');}}
};
building=function(h){const old=palettes[h.kind];if(h.suburb12&&h.variant==='townhouse')palettes[h.kind]=['#683b2d','#ad5335','#d07845','#e8a064'];try{build11(h)}finally{palettes[h.kind]=old}if(!h.suburb12)return;const {x,y,w,h:z,variant:v}=h;
 if(v==='townhouse'){// upper timber storey and a recessed stone arcade
  rect(x-3,y+3,w+5,4,'#604c38');rect(x-2,y+3,w+3,1,'#ae9063');for(let i=5;i<w-5;i+=12){rect(x+i,y+9,7,9,'#806347');rect(x+i+1,y+10,5,7,'#3b4641');rect(x+i+3,y+10,1,7,'#c4ae80');rect(x+i+1,y+13,5,1,'#c4ae80');}rect(x+1,y+z-4,w-2,3,'#8c8170');
 }else if(v==='granary'){// raised shuttered storage, stone foundation
  rect(x+3,y+z-9,w-6,9,'#828679');rect(x+4,y+z-9,w-8,1,'#b1b19b');for(let i=4;i<w-8;i+=11){rect(x+i,y+8,8,12,'#4e4b3b');rect(x+i+1,y+9,6,10,'#806646');for(let j=1;j<10;j+=3)rect(x+i+1,y+9+j,6,1,'#b49a6d');}rect(x+w-13,y+z-8,8,7,'#70523b');rect(x+w-12,y+z-7,6,2,'#a88756');
 }
};
cityDetails=function(n,objects){detail11(n,objects);const p=cityPlan(n);for(const h of p.houses){if(!h.suburb12)continue;const x=h.x,y=h.y+h.h;for(let i=0;i<3;i++){let xx=x+4+i*8;rect(xx,y+2,5,3,'#77715b');rect(xx,y+2,4,1,'#b0a587');}if(h.variant==='market'){let xx=x+5,yy=y+10;if(!solidAt(xx,yy,n,2)&&roadDistance10(xx,yy,n)>-8){rect(xx-4,yy-3,23,9,'#a69b7c');for(let j=0;j<3;j++){rect(xx+j*7,yy-2,5,5,'#786044');rect(xx+j*7,yy-3,5,2,j===1?'#a16a49':'#c3a366');}}}const bx=x+h.w+5,by=y-5;rect(bx,by,6,7,'#68543a');rect(bx,by,6,2,'#a8895a');rect(bx+1,by+3,4,1,'#a8895a');}};
artLab=function(){lab11();let wrap=document.createElement('div');wrap.innerHTML='<p class="eyebrow">Предместья · 0.12</p><canvas id="district12" width="240" height="104" style="position:static;width:100%;height:auto;image-rendering:pixelated"></canvas>';$('#atlas').parentNode.appendChild(wrap);let snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);c.width=240;c.height=104;g.imageSmoothingEnabled=false;rect(0,0,240,104,'#85a25c');for(let i=0;i<3;i++){let h={...cityPlan(4).houses[15+i],x:10+i*80,y:49};shadow11(h);building(h)}$('#district12').getContext('2d').drawImage(c,0,0);c.width=snap.width;c.height=snap.height;g.imageSmoothingEnabled=false;g.drawImage(snap,0,0)};
