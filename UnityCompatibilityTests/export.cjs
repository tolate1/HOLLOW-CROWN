// Reference states are produced by the actual JS v17 API, not synthetic expected outputs.
const fs=require("node:fs"),path=require("node:path"),E=require("../world32.js"),N=require("../district18.js");
const cases=[];
function add(w,method,args){try{const expected=E[method](w,...args);E.validate(expected);cases.push({world:w,method,args,expected});return expected;}catch{return null;}}
const seeds=["compatibility-0","compatibility-1","compatibility-2","мир 🜁"];
const worlds=seeds.map(seed=>E.generate(seed));
for(const w of worlds){
 add(w,"advance",[1]);add(w,"advance",[7]);add(w,"nextPhase",[]);add(w,"rest",["street"]);add(w,"autoMeal",[false]);add(w,"trade",["bread",1,"buy"]);
 add(w,"travel",[E.neighbors(w)[0].id]);
 const p=E.district(w,w.hero.location).buildings.find(b=>["hall","elder"].includes(b.type));
 const n=E.decode(E.encode(w));for(const q of N.route(E.district(n,n.hero.location),n.hero.scene,N.entrance(p)))E.recordStep(n,q);
 const enlisted=add(n,"enlist",[]);if(enlisted){add(enlisted,"drill",[]);add(enlisted,"resign",[]);}
 const spar=add(n,"patrol",["spar"]);if(spar){add(spar,"fight",["flee"]);const rt=add(spar,"beginRealtime",["compatibility_test"]);if(rt)add(rt,"checkpointRealtime",["compatibility_test",{x:35,y:145,enemyX:100,enemyY:145,hp:rt.hero.vitals.health,enemyHP:rt.hero.adventure.encounter.hp,swings:0,hits:0,dodges:0,received:0},"flee"]);}
 const c=E.district(w,w.hero.location).buildings.find(b=>b.type==="sanitation");
 const m=E.decode(E.encode(w));for(const q of N.route(E.district(m,m.hero.location),m.hero.scene,N.entrance(c)))E.recordStep(m,q);
 let shift=add(m,"startShift",["cleaner"]);if(shift){for(let i=0;i<3;i++){const t=E.currentTask(shift);const copy=E.decode(E.encode(shift));for(const q of N.route(E.district(copy,copy.hero.location),copy.hero.scene,t))E.recordStep(copy,q);shift=add(copy,"perform",["quick"]);if(!shift)break;}if(shift){const copy=E.decode(E.encode(shift));for(const q of N.route(E.district(copy,copy.hero.location),copy.hero.scene,N.entrance(c)))E.recordStep(copy,q);add(copy,"finishShift",[]);}}
}
// Harvest successful calls from actual historical tests. Old inputs are migrated and rechecked with v17.
// Only a first successful case per action is retained, no fabricated claims for unavailable actions.
const required=["advance","trade","travel","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","nextPhase","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill"],seen=new Set(cases.map(c=>c.method)),captured=[],failures=[];
const Module=require("node:module"),root=path.resolve(__dirname,"..");
const suites=["test_world32_edges.js","test_world31.js","test_world30.js","test_world29.js","test_world27.js","test_world25.js","test_world24.js","test_world23.js","test_world22.js","test_world21.js","test_world20.js","test_world19.js","test_world18.js","test_world17.js"];
function wrap(api){
 if(!api||typeof api.generate!=="function")return api;
 const out={...api};
 for(const k of required)if(typeof api[k]==="function")out[k]=function(w,...args){
  const n=api[k](w,...args);
  if(!seen.has(k)&&w?.version>=1&&w?.version<=17){
   try{const source=E.decode(JSON.stringify(w));const res=E[k](source,...args);E.validate(res);seen.add(k);cases.push({world:source,method:k,args,expected:res});captured.push(k);}catch{}
  }
  return n;
 };
 return out;
}
for(const suite of suites){
 const filename=path.join(root,suite),m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(root);
 const original=m.require.bind(m);
 m.require=p=>{const x=original(p);if(!/^\.\/world\d+\.js$/.test(p))return x;if(x.generate)return wrap(x);const r={...x};for(const k of Object.keys(r))if(r[k]?.generate)r[k]=wrap(r[k]);return r;};
 const log=console.log;try{console.log=()=>{};m._compile(fs.readFileSync(filename,"utf8"),filename);}catch(e){failures.push({suite,error:e.message});}finally{console.log=log;}
}
// Explicit v17 paths for the three actions missing in the first CI run.
for(const w of worlds){
 const joined=add(w,"joinBloc",["commons"]);if(joined){const next=E.advance(joined);add(next,"leaveBloc",[]);}
 const b=E.district(w,w.hero.location).buildings.find(b=>b.type==="church");
 if(b){let n=E.decode(E.encode(w));for(const q of N.route(E.district(n,n.hero.location),n.hero.scene,N.entrance(b)))E.recordStep(n,q);
 const inside=E.enter(n,b.id),layout=E.layout(inside,b.id),station=layout.stations.find(a=>a.role==="rite");
 if(station){for(const q of N.route(layout,inside.hero.room,station.approach))E.recordInteriorStep(inside,q);add(inside,"use",[station.id,"rite"]);}}
}
const withLoot=cases.find(c=>c.world.hero.gear.loot)?.world||cases.find(c=>c.expected.hero.gear.loot)?.expected;
if(withLoot)add(withLoot,"discardLoot",[]);
const allCases=[];const counts={};for(const c of cases){if((counts[c.method]||0)>=2)continue;counts[c.method]=(counts[c.method]||0)+1;allCases.push(c);}
fs.writeFileSync(path.join(__dirname,"fixtures.generated.json"),JSON.stringify({worlds,cases:allCases,covered:Object.keys(counts),missing:required.filter(k=>!counts[k]),suiteFailures:failures}));
console.log(JSON.stringify({worlds:worlds.length,cases:allCases.length,covered:Object.keys(counts).length,missing:required.filter(k=>!counts[k]),suiteFailures:failures}));
if(required.some(k=>!counts[k])||failures.length)throw Error("Missing mutator coverage or historical fixture failure");
