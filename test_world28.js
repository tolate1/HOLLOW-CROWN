const B=require('./world27.js').HCInteriors,N=require('./district18.js'),E=require('./world28.js');
function tests(E,B,N){
 let assertions=0,transitions=0,pathsChecked=0,routeSteps=0,privateHomes=0,privateForges=0,worked=0;
 function check(v,m){assertions++;if(!v)throw Error(m);}
 function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 function walk(w,d,target,inside){const route=N.route(d,inside?w.hero.room:w.hero.scene,target);check(route!==null,"route");for(const p of route){check((inside?E.recordInteriorStep:E.recordStep)(w,p),"step");routeSteps++;}return w;}
 function recover(w){if(w.hero.vitals.fatigue>=25&&w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");return w;}
 for(let i=0;i<6;i++){
 const old=B.generate("clock-"+i),start=E.decode(B.encode(old));check(E.encode(start)===E.encode(E.generate(old.seed)),"migration");let w=start;const day=w.day,initialMoney=E.totals(w).money;for(let j=1;j<=3;j++){w=E.nextPhase(w);check(w.day===day&&w.phase===j,"same day phase");check(E.totals(w).money===initialMoney,"phase no money");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"phase save");transitions++;}w=E.nextPhase(w);check(w.day===day+1&&w.phase===0,"single rollover");check(E.encode(w)===E.encode(E.advance(start)),"daily equivalent");transitions++;
 const d=E.district(w,w.hero.location);for(let from=0;from<4;from++){const to=(from+1)%4;const a=E.schedule(w,d,from),b=E.schedule(w,d,to);check(a.length===E.settlementResidents(w,d.settlement).length,"resident count");check(new Set(a.map(p=>p.x+","+p.y)).size===a.length,"unique endpoints");for(const p of E.paths(w,d,from,to)){check(p.route.every(q=>N.passable(d,q.x,q.y)),"route passable");let prev=p.start;for(const q of p.route){check(Math.abs(prev.x-q.x)+Math.abs(prev.y-q.y)===2,"adjacent");prev=q;routeSteps++;}check(prev.x===p.end.x&&prev.y===p.end.y,"route arrives");pathsChecked++;}if(to===3)check(b.every(p=>p.activity==="Сон"),"night home");}
 let n=E.generate("private-"+i),s=n.settlements.find(s=>s.id===n.hero.location);
 // Capital fixture is a transfer from unassigned household budgets, not creation of money.
 let needed=1000;for(const t of n.settlements){const assigned=n.households.filter(h=>h.settlement===t.id).reduce((a,h)=>a+h.gold,0),q=Math.min(needed,Math.max(0,t.household-assigned-100));t.household-=q;n.hero.gold+=q;needed-=q;if(!needed)break;}check(needed===0,"capital fixture");E.validate(n);
 const cap=n.settlements.find(t=>t.type==="столица"),path=E.route(n,s.id,cap.id);
 if(n.hero.legalStatus==="wanted"){for(const c of n.hero.knowledge.cases)c.paid=true;n.hero.legalStatus="free";}
 for(const id of path.slice(1)){n=recover(n);n=E.travel(n,id);}
 s=n.settlements.find(t=>t.id===cap.id);const ids=n.plots.filter(p=>p.settlement===s.id).slice(0,2).map(p=>p.id);
 n=E.buyPlot(n,ids[0]);n=E.plan(n,ids[0],"house");let plot=n.plots.find(p=>p.id===ids[0]);const district=()=>E.district(n,n.hero.location);let b=district().buildings.find(b=>b.id===plot.id);check(!E.allowed(b),"unfinished denied");
 function construct(n,id,kind){for(const req of E.buildings[kind].stages){n=recover(n);for(const [g,q] of Object.entries(req)){const missing=q-n.hero.cargo[g];if(missing>0)n=E.trade(n,g,missing,"buy");}n=E.build(n,id,true);n=E.advance(n);}return n;}
 n=construct(n,ids[0],"house");let d1=district();b=d1.buildings.find(b=>b.id===ids[0]);check(E.allowed(b),"built house");n=walk(n,d1,N.entrance(b),false);n=E.enter(n,b.id);let room=E.layout(n,b.id);n=walk(n,room,room.stations[0].approach,true);const money=n.hero.gold,oldFatigue=n.hero.vitals.fatigue;n=E.use(n,"station:0","rest");check(n.hero.gold===money&&n.hero.vitals.fatigue<=oldFatigue,"home rest");privateHomes++;n=walk(n,room,room.exit,true);n=E.leave(n);
 n=E.join(n,"forge");while((n.hero.skills.forge||0)<5){if(n.hero.lastWorked===n.day)n=E.advance(n);n=recover(n);n=E.train(n,"forge");n=E.advance(n);}
 n=E.buyPlot(n,ids[1]);n=E.plan(n,ids[1],"forge");n=construct(n,ids[1],"forge");n=recover(n);if(n.hero.cargo.ore<4)n=E.trade(n,"ore",4-n.hero.cargo.ore,"buy");d1=district();b=d1.buildings.find(b=>b.id===ids[1]);n=walk(n,d1,N.entrance(b),false);n=E.enter(n,b.id);room=E.layout(n,b.id);n=walk(n,room,room.stations[0].approach,true);const tools=n.hero.cargo.tools;n=E.use(n,"station:0","produce");check(n.hero.cargo.tools===tools+2,"forge output");reject(()=>E.use(n,"station:0","produce"),"duplicate production");privateForges++;worked++;check(E.encode(n)===E.encode(E.decode(E.encode(n))),"private room save");check(E.validate(n),"private invariant");
 }
 const bad=E.generate("bad-phase");bad.phase=5;reject(()=>E.validate(bad),"invalid phase");
 return {assertions,seeds:6,transitions,pathsChecked,routeSteps,privateHomes,privateForges,worked,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,B,N),null,2));
