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
console.log(JSON.stringify({status:'passed',checks,scope:'baseline adventure catalog, quality, sale queries; combat transitions covered by existing suites'}));
