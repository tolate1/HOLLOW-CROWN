const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const cfg=require('../data/balance.json'),{validate}=require('../KernelTools/generate-balance.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
let checks=0;function eq(a,b,label){assert.deepEqual(clone(a),clone(b),label);checks++}
function reject(change){const v=clone(cfg);change(v);assert.throws(()=>validate(v));checks++}
reject(v=>v.combat.equipment.sword.power=0);
reject(v=>v.combat.equipment.armor.slot='weapon');
reject(v=>v.combat.equipment.axe.materials.fake=1);
reject(v=>v.combat.damage.tiredAt=101);
reject(v=>v.combat.realtime.retreatDistance=0);
reject(v=>v.combat.encounters.baseHp=48);
reject(v=>v.combat.encounters.roadChanceMax=101);
reject(v=>v.combat.loot.conditionBase=100);
reject(v=>v.combat.loot.pool[0]=v.combat.loot.pool[1]);
reject(v=>v.combat.loot.saleBaseFraction=2);
const before=vm.createContext({}),after=vm.createContext({});
const baseline='5c863b0472f9c60c8f82559dbdb119ee304b455d';
const paths=['world15.js','world16.js','world17.js','world18.js','district18.js',...Array.from({length:12},(_,i)=>'world'+(19+i)+'.js')];
vm.runInContext(fs.readFileSync('balance.generated.js','utf8'),after);
for(const p of paths){
 vm.runInContext(cp.execFileSync('git',['show',baseline+':'+p],{encoding:'utf8'}),before);
 vm.runInContext(fs.readFileSync(p,'utf8'),after);
}
const A=vm.runInContext('HCAdventure',before),B=vm.runInContext('HCAdventure',after);
eq(A.catalog,B.catalog,'catalog including order and recipes');
for(let i=0;i<4;i++){
 const a=A.generate('combat-balance-'+i),b=B.generate('combat-balance-'+i);
 eq(a,b,'initial adventure');
 for(const id of Object.keys(A.catalog))for(const quality of [0,1,2])for(const condition of [0,1,55,100]){
  const slot=A.catalog[id].slot,wa=clone(a),wb=clone(b);
  for(const w of [wa,wb]){
   w.hero.gear.items=[{id,condition,quality}];
   w.hero.gear.equipped={weapon:null,armor:null,shield:null};
   w.hero.gear.equipped[slot]=id;
  }
  eq(A.equipped(wa,slot),B.equipped(wb,slot),'equipped '+id);
  eq(A.salePrice(wa,wa.hero.gear.items[0]),B.salePrice(wb,wb.hero.gear.items[0]),'sale '+id);
 }
}
// Compare complete states after genuine movement, patrol, turn-based combat and road travel.
const N=vm.runInContext('DistrictNavigation',before);
let wins=0,escapes=0,roads=0;
function fixture(api,seed,unrest){
 const w=api.generate(seed),s=w.settlements.find(s=>s.type==="столица");
 w.hero.location=s.id;w.hero.scene={settlement:s.id,...N.start};
 w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;
 w.hero.vitals.health=100;w.hero.vitals.fatigue=0;
 w.hero.gear.items=[{id:"sword",condition:100,quality:2},{id:"armor",condition:100},{id:"shield",condition:100}];
 w.hero.gear.equipped={weapon:"sword",armor:"armor",shield:"shield"};
 s.unrest=unrest;
 const district=api.district(w,s.id),hall=district.buildings.find(b=>b.type==="hall");
 const route=N.route(district,w.hero.scene,N.entrance(hall));
 assert(route,"hall route");
 for(const step of route)assert(api.recordStep(w,step),"walk");
 return w;
}
for(let i=0;i<8;i++){
 const seed='balance-fight-'+i,kind=i%2?'spar':'patrol';
 let a=fixture(A,seed,15+i*10),b=fixture(B,seed,15+i*10);
 eq(a,b,'fixture walk');a=A.patrol(a,kind);b=B.patrol(b,kind);eq(a,b,'encounter start');
 if(i%4===0){a=A.fight(a,'flee');b=B.fight(b,'flee');eq(a,b,'retreat');escapes++;}
 else {let n=0;while(a.hero.adventure.encounter&&n++<40){
  const move=a.hero.adventure.encounter.distance>1?'approach':'attack';
  a=A.fight(a,move);b=B.fight(b,move);eq(a,b,'complete combat step');
 }assert(!a.hero.adventure.encounter,'fight terminates');wins+=a.hero.adventure.wins;}
 eq(A.decode(A.encode(a)),B.decode(B.encode(b)),'postcombat save');
}
for(let i=0;i<32;i++){
 let a=A.generate('balance-road-'+i),b=B.generate('balance-road-'+i);
 const id=A.neighbors(a)[0].id;a=A.travel(a,id);b=B.travel(b,id);eq(a,b,'road travel');
 if(a.hero.adventure.encounter){roads++;a=A.fight(a,'flee');b=B.fight(b,'flee');eq(a,b,'road escape');}
}
assert(wins>0&&escapes>0&&roads>0,'nonempty outcome coverage');
console.log(JSON.stringify({status:'passed',checks,wins,escapes,roads,scope:'baseline adventure catalog, sale and complete tactical/road states; prepared combat fixture, not natural play'}));
