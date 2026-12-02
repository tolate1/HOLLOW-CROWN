const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const [bundle,oldSave]=process.argv.slice(2);
if(!bundle||!oldSave)throw Error('Usage: node bundle-layout-audit.cjs <WorldKernel.txt> <Art03 qa-save.json>');
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync(bundle,'utf8')+'\n;globalThis.auditAPI={E:HCFamilies,N:DistrictNavigation,svg:districtSVG};',ctx);
const {E,N,svg}=ctx.auditAPI;let checks=0,towns=0,buildings=0,opened=0,phases=0;function ck(v,msg){assert.ok(v,msg);checks++;}
const old=JSON.parse(fs.readFileSync(oldSave,'utf8'));
let w=E.decode(JSON.stringify(old));ck(E.validate(w),'actual Art03 save');ck(JSON.stringify(w)===JSON.stringify(old),'save preserved');
let d=E.district(w,w.hero.location),legacy={...d,buildings:d.buildings.map(({footprint,entrance,...b})=>b)};
let target=null;for(let y=4;y<d.height-4&&!target;y+=2)for(let x=4;x<d.width-4&&!target;x+=2)if(!N.passable(legacy,x,y)&&N.passable(d,x,y)&&N.route(d,w.hero.scene,{x,y}))target={x,y};
ck(target,'newly opened location found');const path=N.route(d,w.hero.scene,target);for(const p of path)ck(E.recordStep(w,p),'actual step to newly opened space');ck(E.validate(w),'new walkable space accepted by validator');ck(E.decode(E.encode(w)).hero.scene.x===target.x&&E.decode(E.encode(w)).hero.scene.y===target.y,'new cell save roundtrip');
for(const seed of ['art04-local-a','art04-local-b','art04-local-c']){w=E.generate(seed);for(const t of w.settlements){towns++;d=E.district(w,t.id);legacy={...d,buildings:d.buildings.map(({footprint,entrance,...b})=>b)};ck(d.layoutVersion===2,'layout version');let markup=svg(d);ck(markup.includes('<polyline')&&markup.includes('scale('),'browser uses shared geometry');
for(const b of d.buildings){buildings++;let e=N.entrance(b),f=b.footprint;ck(f.x>=b.x&&f.y>=b.y&&f.x+f.w<=b.x+b.w&&f.y+f.h<=b.y+b.h,'subset');ck(N.near(d,e)?.id===b.id,'entrance correct');ck(N.route(d,N.start,e)!==null,'reachable');}
for(let y=4;y<d.height-4;y+=4)for(let x=4;x<d.width-4;x+=4){const a=N.passable(legacy,x,y),b=N.passable(d,x,y);if(a)ck(b,'legacy passability');if(!a&&b)opened++;}
for(let phase=0;phase<4;phase++){let p=E.schedule(w,d,phase);phases++;ck(p.every(a=>N.passable(d,a.x,a.y)),'phase passability');ck(new Set(p.map(a=>a.x+','+a.y)).size===p.length,'unique residents');}
}}
console.log(JSON.stringify({status:'passed',checks,towns,buildings,openedSampleCells:opened,phases,legacySaveRoundtrip:true,newCellRoundtrip:true,actualWalkSteps:path.length},null,2));
