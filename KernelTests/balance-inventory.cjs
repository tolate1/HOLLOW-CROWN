const assert=require('node:assert/strict');
const B=require('../world16.js'),S=require('../world17.js'),D=require('../data/balance.json');
let n=0;
function eq(a,b,label){assert.deepEqual(a,b,label);n++}
function positive(value,label){assert(Number.isSafeInteger(value)&&value>0,label);n++}
eq(D.version,1,'schema version');
eq(D.status,'runtime-economy-v1','runtime configuration');
const e=D.economy;
for(const [g,v] of Object.entries(e.goods)){positive(v.base,g);positive(v.populationDivisor,g);assert(S.goods.includes(g),g);n++}
for(const [id,b] of Object.entries(e.construction.buildings)){
 const original=S.buildings[id];
 eq({skill:original.skill,level:original.level,stages:original.stages},b,id);
 eq(b.stages.length,e.construction.stages,id+' stage count');
 for(const stage of b.stages)for(const [g,q] of Object.entries(stage)){assert(S.goods.includes(g),g);positive(q,id+' '+g)}
}
for(const seed of ['balance-01','balance-02','balance-03','balance-04']){
 const w=B.generate(seed);
 const visited=new Set();
 for(const location of w.settlements){
  w.hero.location=location.id;
  for(const level of [0,4,5,14,25,100]){
   for(const j of Object.values(e.jobs))w.hero.skills[j.skill]=level;
   for(const o of B.offers(w)){
    const j=e.jobs[o.id];assert(j,o.id);
    eq(o.skill,j.skill,'skill '+o.id);
    eq(o.wage,j.wage+Math.min(e.wageBonus.max,Math.floor(level/e.wageBonus.levelDivisor)),'wage '+o.id);
    visited.add(o.id);
   }
  }
  for(const [g,v] of Object.entries(e.goods)){
   const material=g==='wood'||g==='stone';
   for(const stock of [0,1,5,20,100,10000]){
    const s={...location,stocks:{...location.stocks,[g]:stock}};
    const p=e.price;
    const demand=Math.max(material?p.materialDemandMin:p.coreDemandMin,Math.floor(s.population/v.populationDivisor));
    const expected=Math.max(p.min,Math.min(v.base*p.maxBaseMultiplier,Math.ceil(v.base*(demand*(material?p.materialDemandMultiplier:p.coreDemandMultiplier)+1)/(stock+demand+1))));
    eq(S.price(s,g),expected,'price '+g);
   }
  }
 }
 eq([...visited].sort(),Object.keys(e.jobs).sort(),'all job types');
}
console.log(JSON.stringify({status:'passed',assertions:n,scope:'legacy economy inventory; no runtime configuration migration'}));
