const assert=require('node:assert/strict'),E=require('../world38.js'),B=require('../world37.js'),N=require('../district18.js');
function checkPlans(E,N){
 let checks=0,rooms=0,steps=0;const sizes=new Set();
 function ck(v,m){if(!v)throw Error(m);checks++}
 function eq(a,b,m){ck(JSON.stringify(a)===JSON.stringify(b),m)}
 const types=["house","inn","church","library","forge","bakery","market","guild","hall","elder","castle","treasury","mint","sanitation","court","academy","credit","warehouse","jail","farm"];
 for(const type of types){
 const b={id:'fixture',type,label:type,level:1},old=E.planRoom(b),next=E.planRoom(b,1),expanded=E.planRoom({...b,level:2},1);
 eq([old.width,old.height,old.spawn.x,old.spawn.y],[200,144,100,132],'old bounds');
 eq(old.stations.map(s=>s.id+':'+s.role),next.stations.map(s=>s.id+':'+s.role),'roles');
 eq(next.stations,expanded.stations.slice(0,2),'upgrade preserves stations');
 ck(expanded.height===next.height+48,'extension');
 for(let y=4;y<=next.height-4;y+=2)for(let x=4;x<=next.width-4;x+=2)if(N.passable(next,x,y))ck(N.passable(expanded,x,y),'upgrade saved position '+type);
 for(const d of [next,expanded]){
 rooms++;sizes.add(d.width+'x'+d.height);ck(N.passable(d,d.spawn.x,d.spawn.y),'spawn '+type);
 for(const s of d.stations){ck(!N.passable(d,s.x+2,s.y+2),'collision');ck(N.passable(d,s.approach.x,s.approach.y),'approach '+type);const route=N.route(d,d.spawn,s.approach);ck(route!==null,'station reachable '+type);steps+=route.length;ck(N.route(d,s.approach,d.exit)!==null,'exit reachable');}
 }
 }
 ck(sizes.size>=20,'diversity');return {checks,rooms,types:types.length,sizes:sizes.size,steps};
}
function checkPartitions(E,N){
 let checks=0,rooms=0,partitioned=0,cells=0,steps=0;
 function ck(v,m){if(!v)throw Error(m);checks++;}
 const types=["house","inn","forge","library","church","market","guild","hall","castle","court","warehouse","jail","bakery","elder","treasury","mint","sanitation","academy","credit","farm"];
 for(const type of types){
  const b={id:"fixture",type,label:type,level:1},old=E.planRoom(b,1),base=E.planRoom(b,2),expanded=E.planRoom({...b,level:2},2);
  ck(JSON.stringify(old.stations)===JSON.stringify(base.stations),"revision one stations");
  ck(JSON.stringify(base.walls)===JSON.stringify(expanded.walls),"extension wall stability");
  if(base.walls.length)partitioned++;
  for(let y=4;y<=base.height-4;y+=2)for(let x=4;x<=base.width-4;x+=2)if(N.passable(base,x,y))ck(N.passable(expanded,x,y),"expansion preserves position "+type);
  for(const d of [base,expanded]){
   rooms++;ck(N.passable(d,d.spawn.x,d.spawn.y),"spawn "+type);
   const width=d.width/2+1,height=d.height/2+1;
   const seen=new Uint8Array(width*height),queue=new Int32Array(width*height);
   const ix=(x,y)=>y/2*width+x/2;let head=0,tail=1;queue[0]=ix(d.spawn.x,d.spawn.y);seen[queue[0]]=1;
   while(head<tail){
    const id=queue[head++],x=(id%width)*2,y=Math.floor(id/width)*2;
    for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const nx=x+dx,ny=y+dy;if(!N.passable(d,nx,ny))continue;const i=ix(nx,ny);if(!seen[i]){seen[i]=1;queue[tail++]=i;}}
   }
   for(let y=4;y<=d.height-4;y+=2)for(let x=4;x<=d.width-4;x+=2)if(N.passable(d,x,y)){ck(!!seen[ix(x,y)],"isolated floor "+type+" "+x+","+y);cells++;}
   for(const s of d.stations){ck(N.passable(d,s.approach.x,s.approach.y),"approach "+type+" "+s.id);const path=N.route(d,d.spawn,s.approach);ck(path!==null,"route "+type);steps+=path.length;}
   for(const wall of d.walls){ck(!N.passable(d,wall.x+2,wall.y+2),"wall collision "+type);}
  }
 }
 ck(partitioned===12,"partition coverage");return {checks,rooms,partitioned,cells,steps};
}
function checkFurnishing(E,N){
 let checks=0,rooms=0,cells=0,fixtures=0,steps=0;
 function ck(v,m){if(!v)throw Error(m);checks++;}
 const types=["church","library","market","guild","hall","house","inn","forge","bakery","castle","treasury","elder","mint","sanitation","court","academy","credit","warehouse","jail","farm"];
 for(const type of types){
  const b={id:"fixture",type,label:type,level:1},old=E.planRoom(b,2),base=E.planRoom(b,3),expanded=E.planRoom({...b,level:2},3);
  ck(JSON.stringify(old.stations)===JSON.stringify(base.stations),"station stability");
  ck(JSON.stringify(old.walls)===JSON.stringify(base.walls),"wall stability");
  ck(JSON.stringify(base.fixtures)===JSON.stringify(expanded.fixtures),"upgrade fixtures");
  ck(base.fixtures.length>=1,"furnishing");fixtures+=base.fixtures.length;
  for(let y=4;y<=base.height-4;y+=2)for(let x=4;x<=base.width-4;x+=2)if(N.passable(base,x,y))ck(N.passable(expanded,x,y),"expansion preserves position "+type);
  for(const d of [base,expanded]){
   rooms++;ck(N.passable(d,d.spawn.x,d.spawn.y),"spawn "+type);
   const W=d.width/2+1,H=d.height/2+1,seen=new Uint8Array(W*H),q=new Int32Array(W*H),ix=(x,y)=>y/2*W+x/2;let head=0,tail=1;q[0]=ix(d.spawn.x,d.spawn.y);seen[q[0]]=1;
   while(head<tail){const p=q[head++],x=p%W*2,y=Math.floor(p/W)*2;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const a=x+dx,b=y+dy;if(!N.passable(d,a,b))continue;const i=ix(a,b);if(!seen[i]){seen[i]=1;q[tail++]=i;}}}
   for(let y=4;y<=d.height-4;y+=2)for(let x=4;x<=d.width-4;x+=2)if(N.passable(d,x,y)){ck(!!seen[ix(x,y)],"isolated floor "+type);cells++;}
   for(const s of d.stations){ck(N.passable(d,s.approach.x,s.approach.y),"approach "+type);const path=N.route(d,d.spawn,s.approach);ck(path!==null,"route "+type);steps+=path.length;}
   for(const o of d.fixtures){ck(!N.passable(d,o.x+2,o.y+2),"fixture collision "+type);ck(d.stations.every(s=>s.approach.x<o.x-2||s.approach.x>o.x+o.w+2||s.approach.y<o.y-2||s.approach.y>o.y+o.h+2),"fixture approach clear");}
  }
 }
 ck(fixtures===48,"furniture count");return {checks,rooms,fixtures,cells,steps};
}
const result=checkPlans(E,N),partitionResult=checkPartitions(E,N),furnishingResult=checkFurnishing(E,N);let actual=0;
for(const seed of ['godot-chronicle-01','room-layout-1','room-layout-2']){
 let n=E.generate(seed);const old=E.decode(B.encode(B.generate(seed)));assert.equal(n.roomLayout,3);assert.equal(old.roomLayout,undefined);assert.deepEqual(E.decode(E.encode(old)),old);
 const d=E.district(n,n.hero.location),b=d.buildings.find(E.allowed);
 const walk=(state,layout,goal,inside)=>{const path=N.route(layout,inside?state.hero.room:state.hero.scene,goal);assert(path!==null);for(const p of path){assert((inside?E.recordInteriorStep:E.recordStep)(state,p));actual++;}};
 walk(n,d,N.entrance(b),false);n=E.enter(n,b.id);const room=E.layout(n,b.id);assert.deepEqual({x:n.hero.room.x,y:n.hero.room.y},room.spawn);
 for(const s of room.stations){walk(n,room,s.approach,true);assert(E.available(n).some(q=>q.id===s.id));assert.deepEqual(E.decode(E.encode(n)),n);}
 walk(n,room,room.exit,true);n=E.leave(n);assert.equal(n.hero.room,null);
}
console.log(JSON.stringify({status:'passed',...result,partitionResult,furnishingResult,actualSteps:actual}));
