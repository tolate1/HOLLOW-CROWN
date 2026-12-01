const E=require('./world33.js'),B=require('./world32.js'),N=require('./district18.js');
function test(E,B,N){
 let assertions=0,appointments=0,measures=0,salaries=0,expiries=0;const check=(x,m)=>{assertions++;if(!x)throw Error(m);};const reject=(f,m)=>{let b=false;try{f();}catch{b=true;}check(b,m);};
 function walk(w){const d=E.district(w,w.hero.location),b=d.buildings.find(b=>["hall","elder"].includes(b.type));for(const p of N.route(d,w.hero.scene,N.entrance(b)))check(E.recordStep(w,p),"walk");}
 function funds(w){const s=w.settlements.find(s=>s.id===w.hero.location);if(s.treasury<50){const q=50-s.treasury;s.household-=q;s.treasury+=q;for(const h of w.households.filter(h=>h.settlement===s.id))h.gold=0;}if(s.stocks.bread<6){const t=w.settlements.find(x=>x.id!==s.id&&x.stocks.bread>=6);t.stocks.bread-=6;s.stocks.bread+=6;}return s;}
 for(let i=0;i<8;i++){
  const old=B.generate("office-"+i);let w=E.decode(B.encode(old));check(w.version===18&&w.governance.office===null,"migration");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");reject(()=>E.appoint(w),"no mandate");walk(w);
  // Prepared election-winning candidate; election itself occurs using the original resident vote algorithm.
  w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;w.hero.reputation=5;w.hero.skills.literacy=3;w.hero.politics.influence=10;
  const food=w.settlements.find(s=>s.stocks.bread>=40);food.stocks.bread-=40;w.hero.cargo.bread+=40;
  w=E.joinBloc(w,"commons");const sid=w.hero.location;for(const p of w.residents.filter(p=>p.settlement===sid&&p.alive&&p.role==="adult"))p.relation=100;
  w=E.advance(w);w=E.nominate(w);while(w.day<30){if(w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");w=E.advance(w);check(w.hero.alive,"candidate survival");}
  let s=funds(w);check(s.politics.heroTermEnd===60,"real election");const previous=s.ruler;w=E.appoint(w);appointments++;check(w.settlements.find(s=>s.id===sid).ruler==="hero:office:"+sid,"ruler appointed");reject(()=>E.appoint(w),"double office");reject(()=>E.decree(w,"audit"),"same day blocked");
  for(const id of Object.keys(E.decrees)){w=E.advance(w);s=funds(w);s.dirt=50;s.unrest=50;const gold=w.hero.gold,money=E.totals(w).money,stock=s.stocks.bread,budget=s.treasury;w=E.decree(w,id);s=w.settlements.find(s=>s.id===sid);check(s.treasury===budget-E.decrees[id].cost&&w.hero.gold===gold,"public money not personal");check(E.totals(w).money===money,"conservation");if(id==="clean")check(s.dirt===32,"clean");if(id==="watch")check(s.unrest===45,"watch");if(id==="relief")check(s.stocks.bread===stock-6,"ration");reject(()=>E.decree(w,id),"one measure");reject(()=>E.propose(w,"audit"),"no parallel council expenditure");measures++;}
  w=E.advance(w);s=funds(w);w.hero.vitals.fatigue=10;w.hero.vitals.health=100;const gold=w.hero.gold;w=E.administration(w);check(w.hero.gold===gold+4&&w.governance.salary===4,"salary");reject(()=>E.administration(w),"duplicate wage");salaries++;
  let resigned=E.resignOffice(w);check(resigned.governance.office===null&&resigned.settlements.find(s=>s.id===sid).ruler===previous,"restored ruler");
  const invalid=JSON.parse(E.encode(w));invalid.governance.office.end++;reject(()=>E.validate(invalid),"invalid term");
  // Keep the hero alive with actual rest and bought food when feasible; terminal death must also dismiss.
  while(w.day<60&&w.hero.alive){if(w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");w=E.advance(w);}
  check(w.governance.office===null&&w.settlements.find(s=>s.id===sid).ruler===previous,"automatic dismissal");if(w.day===60)expiries++;
 }
 return {assertions,appointments,measures,salaries,expiries,status:"passed",fixtures:"prepared candidate relation/reputation/literacy; actual election and actions"};
}
console.log(JSON.stringify(test(E,B,N),null,2));
