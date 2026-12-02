const assert=require('node:assert/strict'),E=require('../world38.js'),N=require('../district18.js');
let checks=0,settlements=0,buildings=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
for(let i=0;i<8;i++){const w=E.generate('art04-layout-'+i);for(const town of w.settlements){
 const d=E.district(w,town.id);settlements++;check(d.layoutVersion===2&&d.streets.length>0,'layout version and streets');
 const stable=E.district(w,town.id);check(JSON.stringify(d)===JSON.stringify(stable),'determinism');
 for(const b of d.buildings){buildings++;const f=b.footprint,e=N.entrance(b);check(f.x>=b.x&&f.y>=b.y&&f.x+f.w<=b.x+b.w&&f.y+f.h<=b.y+b.h,'old collision subset');check(e.x===b.x+28&&e.y===b.y+52,'old approach');check(N.passable(d,e.x,e.y),'entrance passable');check(N.route(d,N.start,e)!==null,'reachable');}
 const old={...d,buildings:d.buildings.map(({footprint,entrance,...b})=>b)};
 for(let y=4;y<d.height;y+=4)for(let x=4;x<d.width;x+=4)if(N.passable(old,x,y))check(N.passable(d,x,y),'old saved position stays valid');
 const changed=E.layoutDistrict({...d,buildings:d.buildings.map(b=>({...b,type:'house',stage:3,level:3}))});check(d.buildings.every((b,j)=>JSON.stringify(b.footprint)===JSON.stringify(changed.buildings[j].footprint)),'geometry independent of construction');
 const people=E.schedule(w,d,1);check(people.every(p=>N.passable(d,p.x,p.y)),'resident collision');check(new Set(people.map(p=>p.x+','+p.y)).size===people.length,'unique residents');
}}
console.log(JSON.stringify({status:'passed',checks,settlements,buildings}));
