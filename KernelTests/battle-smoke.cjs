const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,"Godot/Content/WorldKernel.txt"),"utf8"),ctx);
function call(method,args=[]){const r=JSON.parse(ctx.hcCommand(method,JSON.stringify(args)));if(!r.ok)throw Error(method+": "+r.error);return r;}
function setup(kind,armed,schema){
 let w=call(schema===23?"generateFamilies":schema===22?"generateCourt":schema===21?"generateCrown":schema===20?"generateDelegation":schema===19?"generateRegion":schema===18?"generateOffice":"generate",["native-live-smoke-"+kind+"-"+armed]).world;
 // Conserved fixture: exercise the exact real-time rules with a legal hero and equipped weapon.
 w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;
 w.hero.vitals.health=kind==="patrol"?21:100;
 if(armed){w.hero.gear.items=[{id:"sword",condition:100,quality:2}];w.hero.gear.equipped={weapon:"sword",armor:null,shield:null};}
 if(kind==="patrol"){const s=w.settlements.find(s=>s.id===w.hero.location);s.unrest=35;if(s.treasury<6){const n=6-s.treasury;s.household-=n;s.treasury+=n;for(const h of w.households.filter(h=>h.settlement===s.id))h.gold=0;}}
 call("import",[JSON.stringify(w)]);
 const b=call("district",[w.hero.location]).result.buildings.find(b=>["hall","elder"].includes(b.type));
 call("walk",[{x:b.x+28,y:b.y+52}]);return call("patrol",[kind]).world;
}
let assertions=0;const scenarios=[];
function check(v,m){assertions++;assert.ok(v,m);}
for(const schema of [17,18,19,20,21,22,23])for(const [kind,armed,mode] of [["spar",true,"win"],["patrol",false,"loss"],["spar",true,"retreat"]]){
 const w=setup(kind,armed,schema),id="native_smoke_"+mode;
 let r=call("battleStart",[id]),start=r.result;const inputs=[];
 for(let i=0;i<1400;i++){
  const h=r.result.hero,e=r.result.enemy,dist=Math.hypot(e.x-h.x,e.y-h.y);
  let dx=0,dy=0,hit=false,evade=false;
  if(mode==="win"){if(dist>22){dx=Math.sign(e.x-h.x);dy=Math.abs(e.y-h.y)>3?Math.sign(e.y-h.y):0;}else hit=true;}
  if(mode==="loss"){if(dist>18){dx=Math.sign(e.x-h.x);dy=Math.abs(e.y-h.y)>3?Math.sign(e.y-h.y):0;}}
  if(mode==="retreat"){dx=-1;evade=i===0;}
  const a=[.025,dx,dy,hit,evade];inputs.push(a);r=call("battleTick",a);
  if(r.finished)break;
  if(mode==="retreat"&&i===25){r=call("battleCheckpoint");check(r.paused,"paused");const cp=r.world.hero.adventure.encounter.realtime.checkpoint;r=call("battleStart",[id]);check(Math.abs(r.result.hero.x-cp.x)<1e-7,"resume");r=call("battleRetreat");break;}
 }
 check(r.finished,"terminal "+mode);
 const final=r.world;
 check(final.version===schema,"schema preserved");if(schema>=18)check(JSON.stringify(final.governance)===JSON.stringify(w.governance),"civic data preserved");
 if(schema>=19)check(JSON.stringify(final.regional)===JSON.stringify(w.regional),"regional data preserved");
 if(schema>=20)check(JSON.stringify(final.delegation)===JSON.stringify(w.delegation),"delegated data preserved");
 if(schema>=21)check(JSON.stringify(final.royal)===JSON.stringify(w.royal),"royal data preserved");
 if(schema>=22)check(JSON.stringify(final.court)===JSON.stringify(w.court),"court data preserved");
 if(schema===23){check(final.families.estateSettled===!final.hero.alive,"estate on fatal battle");check(JSON.stringify(final.families.kin)===JSON.stringify(w.families.kin),"kinship preserved");}
 check(final.hero.adventure.encounter===null,"resolved");
 if(mode==="win"){check(final.hero.adventure.wins===1&&final.hero.alive,"victory");check(final.hero.gear.items[0].condition<100,"wear");}
 if(mode==="loss")check(!final.hero.alive&&final.hero.vitals.health===0,"fatal battle");
 if(mode==="retreat")check(final.hero.adventure.escaped===1&&final.hero.alive,"retreat");
 scenarios.push({schema,mode,frames:inputs.length,hp:final.hero.vitals.health,wins:final.hero.adventure.wins,alive:final.hero.alive});
}
console.log(JSON.stringify({assertions,scenarios,status:"passed",runtime:"Node original real-time engine, no Godot runtime"}));
