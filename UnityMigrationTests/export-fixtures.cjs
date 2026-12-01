// JS 0.32 remains behavioral oracle. Generate parity cases on demand.
const fs=require("node:fs"),path=require("node:path"),E=require("../world32.js"),G=require("../world15.js"),N=require("../district18.js");
const seeds=[...Array.from({length:64},(_,i)=>"unity-parity-"+i),"мир","🜁-королевство","  castle  ","quote\"back\\slash","line\nseed","\uFEFFhello\uFEFF","a\u2028b"];
const generated=seeds.map(seed=>({seed,expected:G.generate(seed)}));
const snapshots=[],trades=[],districts=[],steps=[];
for(let i=0;i<8;i++){
 const w=E.generate("unity-snapshot-"+i);snapshots.push(w);
 const town=w.settlements.find(s=>s.id===w.hero.location),d=E.district(w,town.id);
 const building=d.buildings[0],route=N.route(d,w.hero.scene,N.entrance(building));
 districts.push({index:i,expected:{height:d.height,buildings:d.buildings.map(b=>({id:b.id,type:b.type,stage:b.stage,level:b.level,x:b.x,y:b.y}))},target:N.entrance(building),route});
 const moved=E.decode(E.encode(w));for(const p of route)if(!E.recordStep(moved,p))throw Error("legacy movement rejected");steps.push({index:i,route,expected:moved});
 for(const good of E.goods){
  try{const bought=E.trade(w,good,1,"buy");trades.push({index:i,good,buy:true,expected:bought});const sold=E.trade(bought,good,1,"sell");trades.push({index:i,good,buy:false,start:bought,expected:sold});}catch(e){if(!/Недостаточно|Нет товара|баланс|Казна/.test(e.message))throw e;}
 }
}
fs.writeFileSync(path.join(__dirname,"fixtures.generated.json"),JSON.stringify({generated,snapshots,trades,districts,steps}));
console.log(JSON.stringify({generated:generated.length,snapshots:snapshots.length,trades:trades.length,districts:districts.length,steps:steps.length}));
