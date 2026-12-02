const assert=require('node:assert/strict'),E=require('../world38.js'),N=require('../district18.js');
let towns=0,homes=0,households=0,residents=0,checks=0;const ck=(v,m)=>{assert.ok(v,m);checks++;};
for(let i=0;i<2;i++){
 const w=E.generate('art07-terrain-'+i);w.districtLayout=5;ck(E.validate(w),'world');ck(E.decode(E.encode(w)).districtLayout===5,'roundtrip');
 const plots=JSON.stringify(w.plots);
 for(const t of w.settlements){towns++;const d=E.district(w,t.id),r=d.buildings.filter(b=>b.type==='residence');homes+=r.length;
 ck(d.layoutVersion===5&&r.length===t.plots,'address slots');const prior=E.district({...w,districtLayout:4},t.id);
 ck(JSON.stringify(d.buildings.slice(0,prior.buildings.length))===JSON.stringify(prior.buildings),'existing coordinates unchanged');
 const hs=w.households.filter(h=>h.settlement===t.id),living=w.residents.filter(p=>p.settlement===t.id&&p.alive);households+=hs.length;residents+=living.length;
 ck(r.reduce((a,b)=>a+b.householdCount,0)===hs.length,'family count');ck(r.reduce((a,b)=>a+b.residentCount,0)===living.length,'resident count');
 for(const b of r){ck(b.owner==='residents'&&!E.allowed(b),'private');const e=N.entrance(b);ck(N.passable(d,e.x,e.y),'entrance');ck(b.x>=4&&b.y>=4&&b.x+b.w<=d.width-4&&b.y+b.h<=d.height-4,'bounds');}
 ck(N.route(d,N.start,N.entrance(r[0]))!==null,'residential route');
 for(const p of E.schedule(w,d,0)){const h=hs.find(h=>h.id===living.find(q=>q.id===p.id).household);ck(p.site===t.id+':home:'+h.home,'actual address');ck(N.passable(d,p.x,p.y),'position');}
 for(let phase=1;phase<4;phase++)ck(E.schedule(w,d,phase).every(p=>N.passable(d,p.x,p.y)),'scheduled positions');
 for(const r0 of d.streets)for(let j=1;j<r0.points.length;j++){let p=r0.points[j-1],q=r0.points[j],l=Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y));if(!l)continue;for(let s=0;s<=l;s+=2){const x=2*Math.round((p.x+(q.x-p.x)*s/l)/2),y=2*Math.round((p.y+(q.y-p.y)*s/l)/2);if(x<4||y<4||x>d.width-4||y>d.height-4)continue;ck(N.passable(d,x,y),'road segment');}}
 }
 ck(JSON.stringify(w.plots)===plots,'property ledger unchanged');
 for(const version of [2,3,4]){let old=E.generate('art07-terrain-'+i);if(version>2)old.districtLayout=version;const d=E.district(old,old.hero.location);ck(d.layoutVersion===version&&!d.buildings.some(b=>b.type==='residence'),'legacy layout preserved');}
}
console.log(JSON.stringify({status:'passed',towns,homes,households,residents,checks}));