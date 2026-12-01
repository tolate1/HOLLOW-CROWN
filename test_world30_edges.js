const E=require('./world30.js'),N=require('./district18.js');
function edge(E,N){
 let assertions=0,natural=0,days=0,breaks=0,shield=0,sparLoss=0,retreats=0,failures=[];
 function check(v,m){assertions++;if(!v)throw Error(m);}
 function walk(w,p){const d=w.hero.room?E.layout(w,w.hero.room.building):E.district(w,w.hero.location),r=N.route(d,w.hero.room||w.hero.scene,p);check(r!==null,"route");for(const q of r)check((w.hero.room?E.recordInteriorStep:E.recordStep)(w,q),"step");return w;}
 function go(w,types){const site=E.district(w,w.hero.location).buildings.find(b=>types.includes(b.type));return walk(w,N.entrance(site));}
 for(let i=0;i<6;i++){
 let n=E.generate("edge-combat-"+i);n.hero.legalStatus="free";for(const c of n.hero.knowledge.cases)c.paid=true;n=go(n,["hall","elder"]);n.hero.vitals.health=21;n=E.patrol(n,"spar");n=E.fight(n,"approach");for(let j=0;j<20&&n.hero.adventure.encounter;j++)n=E.fight(n,"guard");check(n.hero.alive&&n.hero.vitals.health===1&&n.hero.adventure.losses===1,"nonlethal defeat");sparLoss++;
 n=E.generate("gear-edge-"+i);n.hero.legalStatus="free";for(const c of n.hero.knowledge.cases)c.paid=true;n.hero.gear.items=[{id:"old_sword",condition:4},{id:"shield",condition:100}];n.hero.gear.equipped={weapon:"old_sword",armor:null,shield:"shield"};n=go(n,["hall","elder"]);n=E.patrol(n,"spar");n=E.fight(n,"approach");const health=n.hero.vitals.health;
 const unshielded=JSON.parse(E.encode(n));unshielded.hero.gear.equipped.shield=null;
 let a=E.fight(n,"guard"),b=E.fight(unshielded,"guard");check(a.hero.vitals.health>b.hero.vitals.health&&a.hero.vitals.health<health,"shield benefit");check(a.hero.gear.items[1].condition===96,"shield wear");shield++;
 n=E.fight(a,"attack");check(n.hero.gear.items[0].condition===0&&!E.equipped(n,"weapon"),"broken weapon fallback");breaks++;
 n=E.fight(n,"withdraw");check(n.hero.adventure.encounter.distance===2,"first withdrawal");n=E.fight(n,"withdraw");check(n.hero.adventure.encounter.distance===3,"second withdrawal");n=E.fight(n,"flee");check(n.hero.adventure.escaped===1&&n.hero.alive,"escape after withdrawal");retreats++;
 }
 // No fixture edits: earn money by active work, buy actual wood, order first staff.
 for(let i=0;i<12;i++){
 let n=E.generate("natural-arms-"+i);if(n.hero.legalStatus==="wanted"||n.hero.gear.items.length)continue;
 let success=false;
 for(let d=0;d<14&&n.hero.alive;d++){
 days++;if(n.hero.vitals.fatigue>=25&&n.hero.vitals.lastRest!==n.day)n=E.rest(n,"street");
 const town=n.settlements.find(s=>s.id===n.hero.location),missing=2-n.hero.cargo.wood,price=E.price(town,"wood");
 if(n.hero.gold>=Math.max(0,missing)*price+2&&town.stocks.wood>=Math.max(0,missing)&&n.hero.vitals.fatigue<85&&n.hero.vitals.health>20){
 if(missing>0)n=E.trade(n,"wood",missing,"buy");n=go(n,["guild","market","elder"]);if(!E.equipmentReason(n,"staff")){n=E.commission(n,"staff");n=E.equip(n,"staff");check(E.equipped(n,"weapon")?.power===7,"natural staff");check(E.validate(n),"natural invariants");natural++;success=true;break;}
 }
 const job=E.offers(n).find(j=>j.id==="cleaner");if(job&&!job.reason){n=go(n,["sanitation"]);n=E.startShift(n,"cleaner");for(let k=0;k<3;k++){n=walk(n,E.currentTask(n));n=E.perform(n,"quick");}n=go(n,["sanitation"]);n=E.finishShift(n);}
 n=E.advance(n);
 }
 if(!success)failures.push({seed:n.seed,day:n.day,gold:n.hero.gold,health:n.hero.vitals.health});
 }
 check(natural>0,"natural equipment path");return {assertions,naturalStaffs:natural,naturalDays:days,breaks,shield,sparLoss,retreats,failures,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(edge(E,N),null,2));
