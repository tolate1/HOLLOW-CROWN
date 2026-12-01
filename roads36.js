/* 0.36 — The King's Roads. Persistent spatial graph, traversable wilderness nodes. */
const links36=[{id:'ash-road',a:1,b:2,name:'Пепельный тракт',seed:361},{id:'old-wood',a:2,b:3,name:'Старый лес',seed:362},{id:'crown-pass',a:3,b:4,name:'Королевский перевал',seed:363}];
const roadBounds36={x0:-240,x1:550,y0:-65,y1:345};
const roadCache36=new Map(),roadTiles36=new Map();
function road36(h=hero){const id=world35(h)?.road36;return links36.find(r=>r.id===id)||null}
function roadY36(r,x){return 145+Math.round(22*Math.sin((x+240)*.009+r.seed)+12*Math.sin((x+240)*.022+r.seed*.3))}
function roadGate36(r,side){const x=side===0?-220:530;return {x,y:roadY36(r,x)}}
function roadPlan36(r){
 if(roadCache36.has(r.id))return roadCache36.get(r.id);
 const trees=[];
 for(let y=-45;y<335;y+=35)for(let x=-220;x<540;x+=30){
  const xx=x+Math.round(pixelNoise(x,y,r.seed)*20)-10,yy=y+Math.round(pixelNoise(y,x,r.seed+1)*20)-10;
  if(Math.abs(yy-roadY36(r,xx))<28||pixelNoise(x,y,r.seed+2)<(r.a===2?.22:.42))continue;
  trees.push({x:xx,y:yy,kind:Math.floor(pixelNoise(xx,yy,r.seed+3)*3)})
 }
 const p={trees};roadCache36.set(r.id,p);return p
}
function roadBlocked36(r,x,y){const b=roadBounds36;if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)return true;
 return roadPlan36(r).trees.some(t=>Math.abs(x-t.x-3)<5&&Math.abs(y-t.y)<5)
}
const blockedBefore36=blocked;
blocked=function(x,y){const r=road36();return r?roadBlocked36(r,x,y):blockedBefore36(x,y)};
const actionBefore36=action35,interactBefore36=interact35;
action35=function(){
 const r=road36();if(!playing||!r)return actionBefore36();
 for(let i=0;i<2;i++){const p=roadGate36(r,i),target=i?r.b:r.a;
  if(Math.hypot(hero.x-p.x,hero.y-p.y)<=16&&clearLine(hero.x,hero.y,p.x,p.y))return {kind:'road-exit',p,target,label:'В '+worldNames35[target]}
 }return null
};
function resetTravel36(){fx=[];keys={};cool=attackWind=dodgeTime=dodgeCD=0;reset32();resetOath24();clearHold25();hold34=0}
function depart36(a){
 const w=world35(),r=links36.find(r=>r.a===Math.min(hero.stage,a.target)&&r.b===Math.max(hero.stage,a.target));
 if(!r)return false;
 w.regions[hero.stage]=structuredClone({foes,drops,contract:hero.contract25??null});
 w.road36=r.id;w.visited36??={};w.visited36[r.id]=true;
 const p=roadGate36(r,hero.stage===r.a?0:1);
 hero.x=p.x;hero.y=p.y;foes=[];drops=[];hero.contract25=null;delete hero.mission34;resetTravel36();save();sound(330);return true
}
function arrive36(a){
 const w=world35(),r=road36(),target=a.target;
 if(!r||![r.a,r.b].includes(target))return false;
 const p=worldPlan35(target)[target===r.b?'west':'east'];if(!p)return false;
 delete w.road36;hero.stage=target;hero.x=p.x;hero.y=p.y;
 const stored=w.regions[target];foes=stored?structuredClone(stored.foes):spawnStage(target);foes.forEach(safeSpawn);
 drops=stored?structuredClone(stored.drops):[];hero.contract25=stored?structuredClone(stored.contract):null;
 delete w.regions[target];resetTravel36();save();sound(330);return true
}
interact35=function(){
 const a=action35();if(!a||!world35())return false;
 if(a.kind!=='travel'&&a.kind!=='road-exit')return interactBefore36();
 if(attackWind>0||dodgeTime>0||parry32.window>0)return false;
 if(foes.some(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<25&&clearLine(f.x,f.y,hero.x,hero.y)))return false;
 return a.kind==='travel'?depart36(a):arrive36(a)
};
function tile36(r,tx,ty){
 const key=r.id+','+tx+','+ty;if(roadTiles36.has(key))return roadTiles36.get(key);
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
 const grass=r.a===2?['#414d38','#4b553b','#535c40']:r.a===3?['#5c6048','#66674e','#6c6b52']:['#5e6843','#687348','#707a4b'];
 for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){
  const wx=tx*64+x,wy=ty*64+y,d=Math.abs(wy-roadY36(r,wx)),v=pixelNoise(wx,wy,r.seed);
  ctx.fillStyle=d<12?['#908063','#9b896c','#a39172'][v<.2?0:v>.8?2:1]:d<17?'#797958':grass[v<.2?0:v>.8?2:1];ctx.fillRect(x,y,2,2);
  if(d>18&&v>.97){ctx.fillStyle='#89906a';ctx.fillRect(x,y,1,2)}
 }
 roadTiles36.set(key,c);if(roadTiles36.size>192)roadTiles36.delete(roadTiles36.keys().next().value);return c
}
const sceneBefore36=scene,artBefore36=combatArt,hudBefore36=updateHUD;
scene=function(){
 const r=playing?road36():null;if(!r)return sceneBefore36();
 const ox=Math.round(W/2-hero.x),oy=Math.round(H/2-hero.y);
 rect(0,0,W,H,'#3e4938');g.save();try{g.translate(ox,oy);
 for(let ty=Math.floor(-oy/64);ty<=Math.floor((H-oy)/64);ty++)for(let tx=Math.floor(-ox/64);tx<=Math.floor((W-ox)/64);tx++)g.drawImage(tile36(r,tx,ty),tx*64,ty*64);
 const objects=roadPlan36(r).trees.filter(t=>t.x+ox>-30&&t.x+ox<W+30&&t.y+oy>-20&&t.y+oy<H+40).map(t=>[t.y,()=>tree20(t.x,t.y,Math.max(2,r.a),t.kind)]);
 objects.push([hero.y,()=>actor(hero.x,hero.y,'#404b55',true)]);
 objects.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 for(let i=0;i<2;i++){const p=roadGate36(r,i);rect(p.x-2,p.y-12,3,13,'#554735');rect(p.x-7,p.y-14,13,5,'#a18c64');rect(p.x-6,p.y-13,11,1,'#d0b884');pixelLine08(p.x-3,p.y-11,p.x+3,p.y-11,'#493d2e',1)}
 }finally{g.restore()}
};
combatArt=function(){if(!playing||!road36())return artBefore36()};
updateHUD=function(){
 hudBefore36();const r=playing?road36():null;if(!r||!refs22)return;
 const n=refs22.nodes; text22(n.region,r.name);text22(n.chapter,'Тракт · '+r.a+'—'+r.b);
 text22(n.objective,'Исследуйте дорогу');text22(n.count,Math.round((hero.x-roadBounds36.x0)/(roadBounds36.x1-roadBounds36.x0)*100)+'%');meter22(n.progress,(hero.x-roadBounds36.x0)/(roadBounds36.x1-roadBounds36.x0)*100)
};
