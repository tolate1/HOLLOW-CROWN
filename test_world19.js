const B=require('./world18.js').HCCivic,E=require('./world19.js');
function tests(E,B){
 let assertions=0,days=0,residents=0,births=0,deaths=0,strikes=0;function check(v,m){assertions++;if(!v)throw Error(m);}function reject(fn,m){let bad=false;try{fn()}catch{bad=true;}check(bad,m);}
 for(let i=0;i<12;i++){const old=B.generate("life-"+i),start=E.decode(B.encode(old));check(E.encode(start)===E.encode(E.generate(old.seed)),"migration deterministic");check(E.totals(start).money===B.totals(old).money,"no new money");residents+=start.residents.length;let w=start;for(let j=0;j<6;j++){w=E.advance(w,20);days+=20;check(E.validate(w),"invariants");check(E.totals(w).money===w.currency.initial+w.currency.issued,"money");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");}
 births+=w.settlements.reduce((n,s)=>n+s.social.births,0);deaths+=w.settlements.reduce((n,s)=>n+s.social.deaths,0);strikes+=w.settlements.reduce((n,s)=>n+s.social.strikers,0);
 check(E.encode(E.advance(start,7))===E.encode(E.advance(E.advance(start,2),5)),"chunk deterministic");
 let n=start,p=E.settlementResidents(n,n.hero.location)[0];n=E.talk(n,p.id);check(n.residents.find(x=>x.id===p.id).relation===2,"talk");reject(()=>E.talk(n,p.id),"talk cooldown");
 const s=n.settlements.find(s=>s.id===n.hero.location);s.household-=15;n.hero.gold+=15;n=E.gift(n,p.id);check(n.residents.find(x=>x.id===p.id).relation===7,"gift relation");reject(()=>E.gift(n,p.id),"gift cooldown");check(E.validate(n),"gift money");
 reject(()=>E.talk(n,"unknown"),"unknown NPC");reject(()=>E.petition(n,p.id),"petition gated");
 let q=n.residents.find(x=>x.id===p.id);q.skill=5;q.job="cleaner";n=E.study(n,p.id);check(n.hero.skills.cleaning===(start.hero.skills.cleaning||0)+1,"mentor");reject(()=>E.study(n,p.id),"mentor cooldown");n=E.advance(n);n.hero.reputation=1;q=n.residents.find(x=>x.id===p.id);q.relation=12;q.opinions.mayor=75;const town=n.settlements.find(s=>s.id===n.hero.location);if(town.treasury<8){town.household-=10;town.treasury+=10;}const before=town.social.petitions;n=E.petition(n,p.id);check(n.settlements.find(s=>s.id===n.hero.location).social.petitions===before+1,"petition");reject(()=>E.petition(n,p.id),"petition cooldown");
 const v=E.generate("invalid-"+i);v.households[0].gold=1e9;reject(()=>E.validate(v),"double counting");
 }
 // Explicit life-event fixtures, no arbitrary money creation.
 let w=E.generate("life-events"),p=w.residents.find(p=>p.job==="child");p.ageDays=16*360-1;w=E.advance(w);check(w.residents.find(x=>x.id===p.id).job!=="child","maturity");p=w.residents.find(p=>p.alive&&p.role==="adult");p.hunger=100;p.health=1;w.settlements.find(s=>s.id===p.settlement).hunger=100;w=E.advance(w);check(!w.residents.find(x=>x.id===p.id).alive,"death");
 return {assertions,seeds:12,simulatedDays:days,initialResidents:residents,births,deaths,strikersAtEnd:strikes,status:"passed",runtime:"JavaScript model, no browser"};
}
console.log(JSON.stringify(tests(E,B),null,2));
