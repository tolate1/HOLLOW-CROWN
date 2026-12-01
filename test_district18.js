const {HCCivic:E}=require('./world18.js'),N=require('./district18.js');
function tests(E,N){
 let assertions=0,sites=0,doors=0,steps=0;function check(v,m){assertions++;if(!v)throw Error(m);}
 for(let i=0;i<12;i++){const w=E.generate("navigation-"+i);for(const s of w.settlements){sites++;const d=E.district(w,s.id);check(N.passable(d,N.start.x,N.start.y),"spawn");for(const b of d.buildings){doors++;const e=N.entrance(b),r=N.route(d,N.start,e);check(r!==null&&r.length>0,"entrance accessible");check(r.every(p=>N.passable(d,p.x,p.y)),"route collision");let prev=N.start;check(r.every(p=>{const v=Math.abs(p.x-prev.x)+Math.abs(p.y-prev.y)===2;prev=p;return v;}),"route continuity");check(N.near(d,e)?.id===b.id,"interaction target");check(!N.passable(d,b.x+2,b.y+2),"footprint blocked");steps+=r.length;}check(N.move(d,N.start,-4,0)===N.start,"invalid movement");}}
 let forced=E.generate("mint-deficit");const k=forced.kingdoms[0],s=forced.settlements.find(t=>t.id===k.capital);s.household+=k.treasury;k.treasury=0;let w=E.advance(forced,29);const ruler=w.kingdoms.find(t=>t.id===k.id),cap=w.settlements.find(t=>t.id===s.id);cap.household+=ruler.treasury;ruler.treasury=0;w.settlements.filter(t=>w.provinces.find(p=>p.id===t.province).kingdom===k.id).forEach(t=>{const p=w.provinces.find(p=>p.id===t.province);if(p.treasury>0){t.household+=p.treasury;p.treasury=0;}});
 // Day 30 is not a tax collection day; finite ore may already exist from production.
 const before=w.currency.issued;w=E.advance(w,1);check(w.currency.issued>before,"forced deficit issue");check(w.currency.records.some(r=>r.kingdom===k.id&&r.day===30),"capital issuance record");check(E.totals(w).money===w.currency.initial+w.currency.issued,"mint accounting");
 return {assertions,seeds:12,settlements:sites,entrances:doors,routeSteps:steps,forcedMint:w.currency.issued-before,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,N),null,2));
