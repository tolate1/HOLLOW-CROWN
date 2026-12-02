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
const result=checkPlans(E,N);let actual=0;
for(const seed of ['godot-chronicle-01','room-layout-1','room-layout-2']){
 let n=E.generate(seed);const old=E.decode(B.encode(B.generate(seed)));assert.equal(n.roomLayout,1);assert.equal(old.roomLayout,undefined);assert.deepEqual(E.decode(E.encode(old)),old);
 const d=E.district(n,n.hero.location),b=d.buildings.find(E.allowed);
 const walk=(state,layout,goal,inside)=>{const path=N.route(layout,inside?state.hero.room:state.hero.scene,goal);assert(path!==null);for(const p of path){assert((inside?E.recordInteriorStep:E.recordStep)(state,p));actual++;}};
 walk(n,d,N.entrance(b),false);n=E.enter(n,b.id);const room=E.layout(n,b.id);assert.deepEqual({x:n.hero.room.x,y:n.hero.room.y},room.spawn);
 for(const s of room.stations){walk(n,room,s.approach,true);assert(E.available(n).some(q=>q.id===s.id));assert.deepEqual(E.decode(E.encode(n)),n);}
 walk(n,room,room.exit,true);n=E.leave(n);assert.equal(n.hero.room,null);
}
console.log(JSON.stringify({status:'passed',...result,actualSteps:actual}));
