const assert=require('node:assert/strict'),E=require('../world38.js'),N=require('../district18.js');
let checks=0,towns=0,buildings=0;const kinds=new Set();function ck(v,m){assert.ok(v,m);checks++;}
for(let i=0;i<3;i++){const old=E.generate('art05-'+i),oldSave=E.encode(old),oldD=E.district(old,old.hero.location);ck(oldD.layoutVersion===2,'legacy geometry');let w=E.decode(oldSave);w.districtLayout=3;ck(E.validate(w),'new layout state');ck(E.decode(E.encode(w)).districtLayout===3,'layout persisted');
for(const t of w.settlements){towns++;const d=E.district(w,t.id);kinds.add(d.layoutKind);ck(d.layoutVersion===3,'version');ck(N.passable(d,N.start.x,N.start.y),'spawn');ck(JSON.stringify(d)===JSON.stringify(E.district(w,t.id)),'deterministic');
for(const b of d.buildings){buildings++;const e=N.entrance(b);ck(N.passable(d,e.x,e.y),'entrance');ck(N.route(d,N.start,e)!==null,'reachable');ck(N.near(d,e)?.id===b.id,'entrance identity');ck(!N.passable(d,b.x+2,b.y+2),'solid footprint');}
const changed=E.layoutDistrict({...d,buildings:d.buildings.map(b=>({...b,stage:3,level:3,type:'house'}))});ck(d.buildings.every((b,j)=>JSON.stringify(b.footprint)===JSON.stringify(changed.buildings[j].footprint)),'construction independent');ck(E.schedule(w,d,1).every(p=>N.passable(d,p.x,p.y)),'resident collision');
}
const d=E.district(w,w.hero.location);for(const job of ['cleaner','guard','farm','haul']){if(!E.site(w,job))continue;const q=E.targets(w,job);ck(q.length===3&&q.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&N.passable(d,p.x,p.y)),'work target valid '+job);}
ck(E.district(E.decode(oldSave),old.hero.location).layoutVersion===2,'legacy remains unchanged');}
console.log(JSON.stringify({status:'passed',checks,towns,buildings,kinds:[...kinds]}));
