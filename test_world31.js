const E=require('./world30.js'),N=require('./district18.js');
function tests(E,N){
 let assertions=0,drops=0,sales=0,takes=0,quality=0;function check(v,m){assertions++;if(!v)throw Error(m);}function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 function at(w,types){const d=E.district(w,w.hero.location),b=d.buildings.find(b=>types.includes(b.type));for(const p of N.route(d,w.hero.scene,N.entrance(b)))check(E.recordStep(w,p),"walk");return w;}
 function fixture(seed){const w=E.generate(seed),s=w.settlements.find(s=>s.type==="столица");w.hero.location=s.id;w.hero.scene={settlement:s.id,...N.start};w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;s.household-=100;w.hero.gold+=100;return w;}
 for(let i=0;i<8;i++){let w=fixture("quality31-"+i),s=w.settlements.find(s=>s.id===w.hero.location);w.hero.skills.forge=10;for(const [g,q] of Object.entries({ore:4,tools:3})){s.stocks[g]-=q;w.hero.cargo[g]+=q;}w=at(w,["guild"]);const money=E.totals(w).money,old=w.hero.gold;w=E.commissionQuality(w,"sword",2);check(w.hero.gold===old-16&&E.totals(w).money===money,"premium payment");w=E.equip(w,"sword");check(E.equipped(w,"weapon").power===19,"master power");check(w.hero.cargo.tools===0,"extra tools");reject(()=>E.sellGear(w,"sword"),"equipped sell denied");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"quality save");quality++;
 w=E.advance(w);w=at(w,["hall"]);s=w.settlements.find(s=>s.id===w.hero.location);s.unrest=35;for(const [g,min] of Object.entries({ore:6,wood:3,tools:1})){let need=Math.max(0,min-s.stocks[g]);for(const donor of w.settlements.filter(x=>x.id!==s.id)){const q=Math.min(need,donor.stocks[g]);donor.stocks[g]-=q;s.stocks[g]+=q;need-=q;if(!need)break;}check(!need,"loot stock fixture");}w.hero.vitals.health=100;w.hero.vitals.fatigue=10;w=E.patrol(w,"patrol");while(w.hero.adventure.encounter)w=E.fight(w,w.hero.adventure.encounter.distance>1?"approach":"attack");check(w.hero.alive,"win");const loot=E.loot(w);check(!!loot,"loot generated");check(E.validate(w),"resource ledger");drops++;
 if(!w.hero.gear.items.some(x=>x.id===loot.id)){let n=E.takeLoot(w);check(n.hero.gear.items.some(x=>x.id===loot.id)&&!E.loot(n),"take");reject(()=>E.takeLoot(n),"no repeat");takes++;}
 w=at(w,["market"]);const value=E.salePrice(w,E.loot(w)),before=w.hero.gold,total=E.totals(w).money;w=E.sellGear(w,loot.id,true);check(w.hero.gold===before+value&&E.totals(w).money===total,"finite sale");reject(()=>E.sellGear(w,loot.id,true),"no repeat sale");sales++;
 w=E.unequip(w,"weapon");w=E.sellGear(w,"sword");check(!w.hero.gear.items.some(x=>x.id==="sword"),"gear sold");check(E.validate(w),"sale invariant");
 let n=fixture("invalid31-"+i);n.hero.gear.items=[{id:"sword",condition:100,quality:3}];reject(()=>E.validate(n),"invalid rarity");
 }
 return {assertions,drops,sales,takes,quality,status:"passed",runtime:"JavaScript model"};
}
console.log(JSON.stringify(tests(E,N),null,2));
