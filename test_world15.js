const E=require('./world15.js');
function runWorldTests(E){
 let assertions=0;function check(v,m){assertions++;if(!v)throw Error(m);}function rejects(fn,m){let failed=false;try{fn()}catch{failed=true;}check(failed,m);}
 const fingerprints=new Set(),originSet=new Set();
 for(let i=0;i<512;i++){const seed="world-"+i,a=E.generate(seed),b=E.generate(seed);check(E.validate(a),"valid");check(E.encode(a)===E.encode(b),"determinism");check(E.encode(E.decode(E.encode(a)))===E.encode(a),"save roundtrip");check(a.kingdoms.length>=2&&a.kingdoms.length<=3,"kingdom count");check(a.settlements.every(s=>a.institutions.some(x=>x.type==="church"&&x.settlement===s.id)),"church coverage");check(a.roads.length===a.settlements.length-1,"tree network");check(a.hero.originId==="mercenary"||!a.hero.inventory.includes("старый меч"),"unarmed origins");fingerprints.add(JSON.stringify([a.kingdoms,a.provinces,a.settlements,a.hero]));originSet.add(a.hero.originId);}
 check(fingerprints.size===512,"diversity");check(originSet.size===9,"origin coverage");
 for(const [label,mutate] of [["version",w=>w.version=2],["duplicate ID",w=>w.people.push(w.people[0])],["bad office",w=>w.kingdoms[0].ruler="missing"],["negative stock",w=>w.settlements[0].stocks.grain=-1],["broken route",w=>w.roads.pop()],["duplicate route",w=>w.roads.push({...w.roads[0],id:"other"})],["bad contact",w=>w.hero.contact="missing"],["negative gold",w=>w.hero.gold=-1],["bad capital",w=>w.kingdoms[0].capital="missing"]]){const w=E.generate("invalid");mutate(w);rejects(()=>E.validate(w),label);}
 rejects(()=>E.generate(""),"empty seed");rejects(()=>E.generate("a".repeat(81)),"long seed");rejects(()=>E.decode("{"),"malformed save");check(E.encode(E.generate("мир 🌒"))===E.encode(E.generate("мир 🌒")),"unicode seed");
 return {assertions,seeds:512,uniqueWorlds:fingerprints.size,origins:originSet.size,status:"passed",runtime:"JavaScript engine, no browser"};
}
console.log(JSON.stringify(runWorldTests(E),null,2));
