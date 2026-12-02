const assert=require('node:assert/strict'),E=require('../world38.js'),B=require('../world37.js'),N=require('../district18.js');
let checks=0,towns=0,entrances=0,shifts=0;
function ck(v,m){assert.ok(v,m);checks++}
function eq(a,b,m){assert.deepEqual(a,b,m);checks++}
function flood(d){
 const stride=d.width/2+1,rows=d.height/2+1,blocked=new Uint8Array(stride*rows),seen=new Uint8Array(stride*rows),q=new Int32Array(stride*rows);
 const idx=(x,y)=>y/2*stride+x/2;
 for(let y=0;y<=d.height;y+=2)for(let x=0;x<=d.width;x+=2)if(!N.passable(d,x,y))blocked[idx(x,y)]=1;
 const start=idx(N.start.x,N.start.y);ck(!blocked[start],'spawn passable');seen[start]=1;q[0]=start;let head=0,tail=1;
 while(head<tail){const k=q[head++];for(const z of [k-1,k+1,k-stride,k+stride])if(z>=0&&z<seen.length&&!seen[z]&&!blocked[z]){seen[z]=1;q[tail++]=z;}}
 return p=>!!seen[idx(p.x,p.y)];
}
const types=new Set(),sizes=new Set();
for(let i=0;i<4;i++){
 const seed='district-layout-'+i,old=E.decode(B.encode(B.generate(seed))),w=E.generate(seed);
 ck(old.districtLayout===undefined&&w.districtLayout===1,'legacy and new markers');
 const oldMap=E.district(old,old.hero.location);
 eq(oldMap.width,320,'old width');eq(oldMap.buildings[0].x,12,'old x');
 eq(E.decode(E.encode(old)),old,'old save exact roundtrip');
 eq(E.decode(E.encode(w)),w,'new save exact roundtrip');
 const invalid=JSON.parse(E.encode(w));invalid.districtLayout=2;assert.throws(()=>E.validate(invalid));checks++;
 for(const t of w.settlements){
  const d=E.district(w,t.id);towns++;types.add(t.type);sizes.add(d.cols);
  ck(d.layout===1&&d.roads.some(r=>r.kind==='avenue'),'new avenue');
  ck(d.width%2===0&&d.height%2===0,'even path grid');
  ck(d.buildings.every(b=>b.x%2===0&&b.y%2===0),'aligned buildings');
  const reachable=flood(d);
  for(const b of d.buildings){
   const p=N.entrance(b);ck(N.passable(d,p.x,p.y)&&reachable(p),'entrance reachable '+t.id+' '+b.id);entrances++;
  }
  for(const p of d.taskPoints)ck(reachable(p),'task point reachable');
  eq(E.district(w,t.id),d,'deterministic geometry');
 }
 const d=E.district(w,w.hero.location),site=E.site(w,'cleaner');
 if(site&&!E.eligible(w,'cleaner')){
  const walk=(state,p)=>{const route=N.route(E.district(state,state.hero.location),state.hero.scene,p);ck(route!==null,'work route');for(const q of route)ck(E.recordStep(state,q),'work step');return state;};
  let a=walk(E.decode(E.encode(w)),N.entrance(site));a=E.startShift(a,'cleaner');
  for(let n=0;n<3;n++){walk(a,E.currentTask(a));a=E.perform(a,'quick');}
  walk(a,N.entrance(site));a=E.finishShift(a);ck(a.districtLayout===1,'shift preserved layout');shifts++;
 }
 const next=E.advance(w,1);ck(next.districtLayout===1,'advance preserves layout');eq(E.district(next,w.hero.location).roads,d.roads,'roads stable across day');
}
ck(sizes.size>=3,'village, town, capital width variants');ck(shifts>0,'completed natural shift');
console.log(JSON.stringify({status:'passed',checks,towns,entrances,shifts,types:[...types],columns:[...sizes]}));
