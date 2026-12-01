const B=require('./world29.js'),N=require('./district18.js'),E=require('./world30.js');
function tests(E,B,N){
 let assertions=0,wins=0,losses=0,escapes=0,road=0,crafted=0,starved=0,starts=0;
 function check(v,m){assertions++;if(!v)throw Error(m);}
 function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 function walk(w,p){const d=w.hero.room?E.layout(w,w.hero.room.building):E.district(w,w.hero.location),r=N.route(d,w.hero.room||w.hero.scene,p);check(r!==null,"route");for(const q of r)check((w.hero.room?E.recordInteriorStep:E.recordStep)(w,q),"step");return w;}
 function cleanStatus(w){w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;}
 function town(w){return w.settlements.find(s=>s.id===w.hero.location);}
 function at(w,types){const s=E.district(w,w.hero.location).buildings.find(b=>types.includes(b.type));return walk(w,N.entrance(s));}
 function fixture(seed){const w=E.generate(seed),s=w.settlements.find(s=>s.type==="столица");w.hero.location=s.id;w.hero.scene={settlement:s.id,...N.start};cleanStatus(w);return w;}
 function fund(w,g,q){const s=town(w);check(s.stocks[g]>=q,"fixture stock");s.stocks[g]-=q;w.hero.cargo[g]+=q;}
 function win(w){let cap=40;while(w.hero.adventure.encounter&&cap--){w=E.fight(w,w.hero.adventure.encounter.distance>1?"approach":"attack");}check(cap>0,"fight bounded");return w;}
 for(let i=0;i<48;i++){const old=B.generate("origin30-"+i),w=E.decode(B.encode(old));check(E.encode(w)===E.encode(E.generate(old.seed)),"migration");check(w.hero.gear.items.length===(old.hero.inventory.includes("старый меч")?1:0),"origin equipment");check(E.totals(w).money===B.totals(old).money,"money");if(w.hero.gear.items.length)starts++;}
 check(starts>0&&starts<48,"armed and unarmed starts");
 for(let i=0;i<6;i++){
 let w=fixture("craft30-"+i),s=town(w);s.household-=100;w.hero.gold+=100;fund(w,"ore",10);fund(w,"tools",4);fund(w,"wood",5);const gold=E.totals(w).money;w=at(w,["guild"]);reject(()=>E.commission(w,"old_sword"),"legacy sword unavailable");w=E.commission(w,"sword");crafted++;w=E.equip(w,"sword");check(E.equipped(w,"weapon").power===15,"weapon");reject(()=>E.commission(w,"sword"),"duplicate");check(E.totals(w).money===gold,"commission conservation");w=E.advance(w);w=E.commission(w,"armor");crafted++;w=E.equip(w,"armor");w=E.advance(w);w=E.commission(w,"shield");crafted++;w=E.equip(w,"shield");w=E.advance(w);w=at(w,["hall"]);s=town(w);s.unrest=25;w.hero.vitals.fatigue=10;w.hero.vitals.health=100;
 const before=w.hero.gold,coins=E.totals(w).money;w=E.patrol(w,"patrol");reject(()=>E.fight(w,"attack"),"out of range");reject(()=>E.advance(w),"no time escape");reject(()=>E.work(w,"cleaner"),"no work in battle");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"combat save");w=win(w);check(w.hero.alive&&w.hero.adventure.patrols===1,"patrol win");check(w.hero.gold===before+6&&E.totals(w).money===coins,"funded reward");check(w.hero.gear.items.find(i=>i.id==="sword").condition<100,"wear");check(w.hero.vitals.health<100,"injury");reject(()=>E.patrol(w,"patrol"),"double patrol");wins++;
 w=E.advance(w);w=at(w,["guild"]);w.hero.vitals.fatigue=10;w=E.repair(w,"sword");check(w.hero.gear.items.find(i=>i.id==="sword").condition===100,"repair");
 let n=fixture("spar30-"+i);n=at(n,["hall"]);n=E.patrol(n,"spar");n=E.fight(n,"flee");check(n.hero.adventure.escaped===1&&n.hero.alive,"flee");escapes++;
 n=fixture("death30-"+i);n=at(n,["hall"]);town(n).unrest=50;n.hero.vitals.health=21;n=E.patrol(n,"patrol");n=E.fight(n,"approach");for(let j=0;j<20&&n.hero.adventure.encounter;j++)n=E.fight(n,"guard");check(n.hero.adventure.status==="dead"&&n.hero.vitals.health===0,"fatal fight");check(E.encode(n)===E.encode(E.decode(E.encode(n))),"dead save");reject(()=>E.advance(n),"dead cannot advance");reject(()=>E.rest(n,"street"),"no resurrection");check(!E.recordStep(n,{x:n.hero.scene.x+2,y:n.hero.scene.y}),"dead movement");losses++;
 n=E.generate("hunger30-"+i);n.hero.vitals.autoMeal=false;n.hero.vitals.health=4;n.hero.vitals.hunger=90;const day=n.day;n=E.advance(n,7);check(!n.hero.alive&&n.hero.adventure.cause==="starvation"&&n.day===day+1,"starvation stops time");starved++;
 }
 for(let i=0;i<64;i++){let w=E.generate("road30-"+i);const next=E.neighbors(w)[0];w=E.travel(w,next.id);if(w.hero.adventure.encounter){check(w.hero.adventure.encounter.kind==="road","road event");w=E.fight(w,"flee");check(w.hero.adventure.escaped===1,"road escape");road++;}}
 check(road>0,"road encounters generated");const bad=E.generate("bad30");bad.hero.gear.equipped.armor="sword";reject(()=>E.validate(bad),"slot validation");return {assertions,seeds:6,originSeeds:48,armedOrigins:starts,crafted,wins,losses,escapes,road,starved,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,B,N),null,2));
