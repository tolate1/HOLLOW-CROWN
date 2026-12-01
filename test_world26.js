const B=require('./world25.js'),N=require('./district18.js'),E=require('./world26.js');
function tests(E,B,N){
 let assertions=0,steps=0,starts=0,earned=0,workDays=0,unable=0,originSet=new Set(),survival=[];function check(v,m){assertions++;if(!v)throw Error(m);}function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 for(let i=0;i<16;i++){const old=B.generate("scene-"+i),start=E.decode(B.encode(old));check(E.encode(start)===E.encode(E.generate(old.seed)),"migration deterministic");check(start.hero.scene.settlement===start.hero.location,"spawn");let w=start;const d=E.district(w,w.hero.location),b=d.buildings.find(b=>b.type==="sanitation"),route=N.route(d,w.hero.scene,N.entrance(b));check(route!==null,"route");for(const p of route){check(E.recordStep(w,p),"valid step");steps++;}check(E.nearby(w)?.id===b.id,"near");check(E.encode(E.decode(E.encode(w)))===E.encode(w),"position roundtrip");const oldPos=JSON.stringify(w.hero.scene);check(!E.recordStep(w,{x:300,y:300}),"teleport rejected");check(JSON.stringify(w.hero.scene)===oldPos,"no mutation");w=E.advance(w);check(JSON.stringify(w.hero.scene)===oldPos,"time preserves position");const next=E.neighbors(w)[0];w=E.travel(w,next.id);check(w.hero.scene.settlement===next.id&&w.hero.scene.x===N.start.x&&w.hero.scene.y===N.start.y,"travel resets");const invalid=JSON.parse(E.encode(w));invalid.hero.scene.x=13;reject(()=>E.validate(invalid),"invalid position");
 }
 // Natural player starts: no fixture money, no edited skills, no teleporting.
 for(let i=0;i<24;i++){let w=E.generate("natural-"+i);originSet.add(w.hero.originId);starts++;let wages=0,shifts=0,blocked=0;const initial=w.hero.gold;for(let day=0;day<14;day++){if(w.hero.vitals.hunger>=30&&w.hero.vitals.lastMeal!==w.day){try{w=E.eat(w)}catch{}}
 if(w.hero.vitals.fatigue>=30&&w.hero.vitals.lastRest!==w.day){try{w=E.rest(w,"street")}catch{}}
 const job=E.offers(w).filter(j=>!j.reason).sort((a,b)=>b.wage-a.wage||a.id.localeCompare(b.id))[0];if(job){w=E.work(w,job.id);wages+=job.wage;shifts++;}else blocked++;
 w=E.advance(w);check(E.validate(w),"natural invariants");}
 earned+=wages;workDays+=shifts;unable+=blocked;survival.push({origin:w.hero.originId,initialGold:initial,finalGold:w.hero.gold,health:w.hero.vitals.health,hunger:w.hero.vitals.hunger,fatigue:w.hero.vitals.fatigue,shifts,wages,blocked});}
 return {assertions,seeds:16,steps,naturalStarts:starts,naturalOrigins:originSet.size,naturalDays:starts*14,workDays,blockedDays:unable,totalWages:earned,minHealth:Math.min(...survival.map(s=>s.health)),minShifts:Math.min(...survival.map(s=>s.shifts)),naturalResults:survival,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,B,N),null,2));
