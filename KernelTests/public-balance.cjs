const assert=require('node:assert/strict'),fs=require('node:fs');
const {validate,render}=require('../KernelTools/generate-balance.cjs');
const raw=JSON.parse(fs.readFileSync('data/balance.json','utf8')), B=require('../balance.generated.js');
assert.deepEqual(B,raw);assert.equal(render(raw),fs.readFileSync('balance.generated.js','utf8'));
let checks=2;for(const section of ['region','office','military']){assert(Object.isFrozen(B[section]));checks++;for(const key of Object.keys(B[section])){for(const bad of [0,-1,1.5,null]){const data=structuredClone(raw);data[section][key]=bad;assert.throws(()=>validate(data));checks++;}}}
for(const [section,key] of [['region','shiftFatigue'],['office','cleanDirtReduction'],['military','npcHealthMin']]){const data=structuredClone(raw);data[section][key]=101;assert.throws(()=>validate(data));checks++;}
const E=require('../world38.js');assert.equal(E.decrees.clean.cost,B.office.cleanCost);assert.equal(E.decrees.relief.cost,B.office.reliefCost);checks+=2;
for(const seed of ['public-budget-a','public-budget-b']){const w=E.generate(seed);assert(E.validate(w));assert.equal(E.encode(E.decode(E.encode(w))),E.encode(w));checks+=2;}
console.log(JSON.stringify({status:'passed',checks}));
