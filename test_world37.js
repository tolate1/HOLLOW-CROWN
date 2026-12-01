const E=require('./world37.js'),B=require('./world36.js'),N=require('./district18.js');
let assertions=0,appointments=0,governors=0,decisions=0,dismissals=0,refusals=0,expiries=0,deaths=0;
const check=(v,m)=>{assertions++;if(!v)throw Error(m);},reject=(f,m)=>{let hit=false;try{f();}catch{hit=true;}check(hit,m);};
const local=w=>w.settlements.find(s=>s.id===w.hero.location),region=w=>w.provinces.find(p=>p.id===local(w).province);
function walk(w){const d=E.district(w,w.hero.location),b=d.buildings.find(b=>["hall","elder"].includes(b.type));for(const q of N.route(d,w.hero.scene,N.entrance(b)))check(E.recordStep(w,q),"walk");}
function day(w){if(w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");w=E.advance(w);check(w.hero.alive,"candidate survival");return w;}
function money(w,s,n){let q=Math.max(0,n-s.treasury);for(const donor of [...w.kingdoms,...w.provinces,...w.settlements].filter(x=>x!==s)){const v=Math.min(q,donor.treasury);donor.treasury-=v;s.treasury+=v;q-=v;if(!q)break;}check(!q,"fixture funds");}
function material(w,s,g,n){let q=Math.max(0,n-s.stocks[g]);for(const x of w.settlements.filter(x=>x.id!==s.id)){let v=Math.min(q,x.stocks[g]);x.stocks[g]-=v;s.stocks[g]+=v;q-=v;if(!q)break;}check(!q,"fixture materials "+g);}
for(let i=0;i<4;i++){
 const old=B.generate("region-"+i);let w=E.decode(B.encode(old));check(w.version===22&&!w.regional.office,"migration");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");reject(()=>E.appointRegion(w),"no experience");
 const p0=region(w);w.hero.location=p0.capital;w.hero.scene={settlement:p0.capital,...N.start};w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;w.hero.reputation=6;w.hero.skills.literacy=3;w.hero.politics.influence=10;
 const food=w.settlements.find(s=>s.stocks.bread>=100);food.stocks.bread-=100;w.hero.cargo.bread+=100;walk(w);w=E.joinBloc(w,"commons");const sid=w.hero.location;for(const p of w.residents.filter(p=>p.settlement===sid&&p.alive&&p.role==="adult"))p.relation=100;
 w=day(w);w=E.nominate(w);while(w.day<29)w=day(w);
 const origKing=w.kingdoms.find(k=>k.id===p0.kingdom);const capital=w.settlements.find(s=>s.id===origKing.capital);
 capital.treasury+=origKing.treasury;origKing.treasury=0;material(w,capital,"ore",100);w=day(w);
 check(w.currency.records.some(r=>r.kingdom===origKing.id&&r.authority===origKing.ruler),"old monarch mint");check(local(w).politics.heroTermEnd===60,"election");w=E.appoint(w);reject(()=>E.appointRegion(w),"no double mandate");
 for(const id of ["clean","audit","watch"]){w=day(w);money(w,local(w),80);w=E.decree(w,id);}
 check(w.regional.credits[p0.id]===3,"three real municipal decisions");w=E.resignOffice(w);w=day(w);
 const oldRuler=region(w).ruler;w=E.appointRegion(w);appointments++;check(region(w).ruler==="hero:region:"+p0.id,"appointed ruler");reject(()=>E.appoint(w),"no dual mandate");reject(()=>E.regionShift(w),"same day");reject(()=>E.appointRegion(w),"double governor");
 const kid=p0.kingdom,king=w=>w.kingdoms.find(k=>k.id===kid),oldKing=king(w).ruler,target=w.settlements.find(s=>s.province===p0.id&&s.id!==sid).id;
 for(let j=0;j<3;j++){w=day(w);money(w,region(w),120);w=E.regionGrant(w,target);}
 check(w.royal.credits[kid]===3,"three regional decisions");reject(()=>E.claimCrown(w),"no dual mandate");
 w=E.resignRegion(w);w=day(w);
 // Prepared relocation to royal capital; travel economy separately covered.
 w.hero.location=king(w).capital;w.hero.scene={settlement:w.hero.location,...N.start};w.hero.room=null;
 const palace=E.district(w,w.hero.location).buildings.find(b=>b.type==="castle");
 for(const q of N.route(E.district(w,w.hero.location),w.hero.scene,N.entrance(palace)))check(E.recordStep(w,q),"palace walk");
 for(const s of w.settlements.filter(s=>w.provinces.find(p=>p.id===s.province).kingdom===kid))s.grievances.crown=0;
 w=E.claimCrown(w);check(king(w).ruler==="hero:crown:"+kid,"real king");check(w.royal.office.legitimacy===60,"legitimacy");reject(()=>E.royalTax(w,8),"same day");reject(()=>E.appointRegion(w),"no dual mandate");
 w=day(w);const rate=king(w).taxRate,rate2=rate<20?rate+1:rate-1;reject(()=>E.royalTax(w,100),"invalid rate");w=E.royalTax(w,rate2);check(king(w).taxRate===rate2,"actual tax");reject(()=>E.royalTax(w,rate),"daily limit");
 const fund=w=>money(w,king(w),160);
 w=day(w);fund(w);const law=E.royalLaws.find(l=>l!==king(w).law);let total=E.totals(w).money;w=E.royalLaw(w,law);check(king(w).law===law&&E.totals(w).money===total,"law and conservation");
 w=day(w);fund(w);const p=w.provinces.find(p=>p.kingdom===kid),foreign=w.provinces.find(p=>p.kingdom!==kid),budget=p.treasury;reject(()=>E.royalGrant(w,foreign.id),"foreign province");w=E.royalGrant(w,p.id);check(w.provinces.find(x=>x.id===p.id).treasury===budget+30,"regional grant");
 w=day(w);fund(w);const s=local(w);material(w,s,"bread",10);const bread=s.stocks.bread;w=E.royalRelief(w,s.id);check(local(w).stocks.bread===bread-10,"real ration");
 w=day(w);fund(w);w.hero.vitals.fatigue=10;w.hero.vitals.health=100;const gold=w.hero.gold;w=E.royalShift(w);check(w.hero.gold===gold+8&&w.royal.wages===8,"wages");
 check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");
 w=day(w);fund(w);const subject=w.provinces.find(p=>p.kingdom===kid),foreignProvince=w.provinces.find(p=>p.kingdom!==kid),oldGovernor=subject.ruler;
 const cand=w.residents.find(r=>r.settlement===subject.capital&&r.alive&&r.role==="adult");cand.health=100;cand.relation=80;cand.ambition=20;
 const balance=king(w).treasury,provinceBalance=subject.treasury,goldBefore=w.hero.gold,totalBefore=E.totals(w).money;
 reject(()=>E.royalAppointGovernor(w,foreignProvince.id,cand.id),"foreign jurisdiction");reject(()=>E.royalAppointGovernor(w,subject.id,"bad"),"invalid candidate");
 w=E.royalAppointGovernor(w,subject.id,cand.id);governors++;check(w.provinces.find(p=>p.id===subject.id).ruler==="court:governor:"+cand.id,"real appointment");check(king(w).treasury===balance-12&&w.provinces.find(p=>p.id===subject.id).treasury===provinceBalance+12&&w.hero.gold===goldBefore&&E.totals(w).money===totalBefore,"appointment conservation");reject(()=>E.royalDismissGovernor(w,subject.id),"daily limit");
 w=day(w);fund(w);reject(()=>E.royalAppointGovernor(w,subject.id,cand.id),"occupied mandate");const trust=w.court.posts[0].loyalty;w=E.royalGrant(w,subject.id);check(w.court.posts[0].loyalty===Math.min(100,trust+8),"grant loyalty");
 w=day(w);w=E.governorAgenda(w,subject.id,"order");check(w.court.posts[0].agenda==="order","agenda");
 while(w.day%7!==6)w=day(w);
 const ps=w.provinces.find(p=>p.id===subject.id);money(w,ps,120);for(const t of w.settlements.filter(t=>t.province===ps.id)){t.grievances.nobility=0;t.unrest=45;}
 const previousDecisions=w.court.decisions;w=day(w);check(w.court.decisions===previousDecisions+1,"autonomous order");check(w.court.history.some(h=>h.day===w.day&&h.amount===8&&h.province===ps.id),"paid decision");decisions++;
 check(E.encode(w)===E.encode(E.decode(E.encode(w))),"court save roundtrip");const bad=JSON.parse(E.encode(w));bad.court.posts[0].loyalty=101;reject(()=>E.validate(bad),"invalid loyalty");
 if(i===0){w=E.royalDismissGovernor(w,subject.id);dismissals++;}
 else if(i===1){w=E.abdicate(w);check(w.court.posts.length===1,"office survives abdication");while(w.day%7!==6)w=day(w);w.court.posts[0].loyalty=1;w.people.find(p=>p.id===w.court.posts[0].ruler).trust=1;for(const t of w.settlements.filter(t=>t.province===subject.id))t.grievances.nobility=100;w=day(w);check(w.court.refused===1,"refusal");refusals++;}
 else if(i===2){w=E.abdicate(w);check(w.court.posts.length===1,"office survives abdication");const end=w.court.posts[0].end;while(w.day<end){for(const t of w.settlements.filter(t=>t.province===subject.id))t.grievances.nobility=0;w=day(w);}expiries++;}
 else {w=E.abdicate(w);const r=w.residents.find(r=>r.id===cand.id);r.health=1;r.hunger=100;const town=w.settlements.find(s=>s.id===r.settlement);for(const hh of w.households.filter(h=>h.settlement===town.id))hh.gold=0; // keep all town money in aggregate, not new currency
 while(w.court.posts.length&&w.day<w.court.posts[0].end){const r=w.residents.find(r=>r.id===cand.id);r.health=1;r.hunger=100;w=day(w);}check(!w.residents.find(r=>r.id===cand.id).alive,"governor died");deaths++;}
 check(!w.court.posts.length&&w.provinces.find(p=>p.id===subject.id).ruler===oldGovernor,"restored predecessor");E.validate(w);
}
console.log(JSON.stringify({assertions,governors,decisions,dismissals,refusals,expiries,deaths,status:"passed",fixtures:"Prepared candidates and conserved resources; actual elections, appointments and NPC actions."}));
