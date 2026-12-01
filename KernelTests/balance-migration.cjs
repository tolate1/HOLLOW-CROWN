const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const D=require('../data/balance.json'),{validate,render}=require('../KernelTools/generate-balance.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
let checks=0;function eq(a,b,label){assert.deepEqual(clone(a),clone(b),label);checks++}
function reject(change){const v=clone(D);change(v);assert.throws(()=>validate(v));checks++}
reject(v=>v.economy.goods.grain.base=0);
reject(v=>v.economy.price.min=1000);
reject(v=>v.economy.jobs.farm.skill='magic');
reject(v=>v.economy.rank.master=1);
reject(v=>v.economy.construction.stages=4);
reject(v=>v.economy.construction.buildings.house.stages[0].fake=1);
reject(v=>v.economy.work.shiftsPerDay=2);
eq(render(D),fs.readFileSync('balance.generated.js','utf8'),'generated parity');
const cfg=require('../balance.generated.js');
assert(Object.isFrozen(cfg.economy.construction.buildings.house.stages[0]));checks++;
const old=vm.createContext({}),now=vm.createContext({});
const baseline='5c863b0472f9c60c8f82559dbdb119ee304b455d';
for(const p of ['world15.js','world16.js','world17.js'])vm.runInContext(cp.execFileSync('git',['show',baseline+':'+p],{encoding:'utf8'}),old);
for(const p of ['balance.generated.js','world15.js','world16.js','world17.js'])vm.runInContext(fs.readFileSync(p,'utf8'),now);
const api=(ctx,name)=>vm.runInContext(name,ctx);
const A=api(old,'HCSociety'),B=api(now,'HCSociety');
for(let i=0;i<8;i++){
 const seed='balance-migration-'+i, wa=A.generate(seed),wb=B.generate(seed);
 eq(wa,wb,'initial world');
 for(const s of wa.settlements){
  for(const g of A.goods)eq(A.price(s,g),B.price(s,g),'price');
  const a=clone(wa),b=clone(wb);a.hero.location=b.hero.location=s.id;
  for(const level of [0,4,5,14,15,100]){
   for(const k of ['farming','baking','forge','guard','trade','building'])a.hero.skills[k]=b.hero.skills[k]=level;
   eq(A.offers(a),B.offers(b),'offers');eq(A.rank(a,'forge'),B.rank(b,'forge'),'rank');
  }
 }
 eq(A.buildings,B.buildings,'construction recipes');
 let a=wa,b=wb;for(let day=0;day<7;day++){a=A.advance(a,1);b=B.advance(b,1);eq(a,b,'day parity')}
}
console.log(JSON.stringify({status:'passed',checks,scope:'baseline vs migrated economy (browser-style VM), schema 3; full native CI separately'}));
