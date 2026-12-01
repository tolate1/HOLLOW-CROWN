const E=require('./world30.js'),N=require('./district18.js');
function tests(E,N){
 let assertions=0,wins=0,losses=0,flees=0,nonlethal=0;function check(v,m){assertions++;if(!v)throw Error(m);}function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 function ready(i,kind){let w=E.generate("realtime-"+i+"-"+kind);w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;const d=E.district(w,w.hero.location),site=d.buildings.find(b=>b.type==="hall"||b.type==="elder");for(const p of N.route(d,w.hero.scene,N.entrance(site)))check(E.recordStep(w,p),"route");const town=w.settlements.find(s=>s.id===w.hero.location);town.unrest=35;w.hero.gear.items=[{id:"sword",condition:100},{id:"armor",condition:100}];w.hero.gear.equipped={weapon:"sword",armor:"armor",shield:null};return E.patrol(w,kind);}
 function snap(w,over={}){return {x:35,y:145,enemyX:100,enemyY:145,hp:w.hero.vitals.health,enemyHP:w.hero.adventure.encounter.hp,swings:0,hits:0,dodges:0,received:0,...over};}
 for(let i=0;i<8;i++){let w=ready(i,"patrol"),gold=w.hero.gold,total=E.totals(w).money,id="battle_"+i;w=E.beginRealtime(w,id);reject(()=>E.beginRealtime(w,id),"duplicate begin");reject(()=>E.fight(w,"flee"),"no mode switch");reject(()=>E.advance(w),"time frozen");let c=snap(w,{hp:91,enemyHP:w.hero.adventure.encounter.hp-10,swings:1,hits:1,received:1});w=E.checkpointRealtime(w,id,c);check(E.encode(w)===E.encode(E.decode(E.encode(w))),"checkpoint roundtrip");reject(()=>E.checkpointRealtime(w,id,{...c,hp:100}),"no healing");reject(()=>E.checkpointRealtime(w,id,{...c,enemyHP:0},"win"),"no hit delta");reject(()=>E.checkpointRealtime(w,"wrong_id",c),"wrong token");reject(()=>E.checkpointRealtime(w,id,{...c,enemyX:40},"flee"),"near escape");
 let n=E.checkpointRealtime(w,id,{...c,enemyHP:0,swings:3,hits:3},"win");check(n.hero.gold===gold+6&&E.totals(n).money===total,"reward conserved");check(n.hero.vitals.health===91&&n.hero.gear.items[0].condition===88&&n.hero.gear.items[1].condition===97,"state transfer");check(n.hero.adventure.encounter===null&&n.hero.adventure.wins===1,"resolved");reject(()=>E.checkpointRealtime(n,id,c,"win"),"replay rejected");wins++;
 n=E.checkpointRealtime(w,id,{...c,hp:0,received:10},"loss");check(!n.hero.alive&&n.hero.vitals.health===0,"fatal");losses++;
 n=E.checkpointRealtime(w,id,c,"flee");check(n.hero.alive&&n.hero.gold===gold&&n.hero.adventure.escaped===1,"flee no reward");flees++;
 let s=ready(i,"spar");s=E.beginRealtime(s,id);s=E.checkpointRealtime(s,id,snap(s,{hp:0,received:20}),"loss");check(s.hero.alive&&s.hero.vitals.health===1,"spar nonlethal");nonlethal++;
 }
 return {assertions,wins,losses,flees,nonlethal,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,N),null,2));
