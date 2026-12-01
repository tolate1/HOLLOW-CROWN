const E=require('./world36.js'),B=require('./world35.js'),N=require('./district18.js');
let assertions=0,appointments=0,grants=0,supplies=0,projects=0,shifts=0,expiries=0,npcGrants=0;
const check=(v,m)=>{assertions++;if(!v)throw Error(m);},reject=(f,m)=>{let hit=false;try{f();}catch{hit=true;}check(hit,m);};
const local=w=>w.settlements.find(s=>s.id===w.hero.location),region=w=>w.provinces.find(p=>p.id===local(w).province);
function walk(w){const d=E.district(w,w.hero.location),b=d.buildings.find(b=>["hall","elder"].includes(b.type));for(const q of N.route(d,w.hero.scene,N.entrance(b)))check(E.recordStep(w,q),"walk");}
function day(w){if(w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");w=E.advance(w);check(w.hero.alive,"candidate survival");return w;}
function money(w,s,n){if(s.treasury<n){const k=w.kingdoms.find(k=>k.id===region(w).kingdom),q=n-s.treasury;check(k.treasury>=q,"fixture funds");k.treasury-=q;s.treasury+=q;}}
function material(w,s,g,n){let q=Math.max(0,n-s.stocks[g]);for(const x of w.settlements.filter(x=>x.id!==s.id)){let v=Math.min(q,x.stocks[g]);x.stocks[g]-=v;s.stocks[g]+=v;q-=v;if(!q)break;}check(!q,"fixture materials "+g);}
for(let i=0;i<4;i++){
 const old=B.generate("region-"+i);let w=E.decode(B.encode(old));check(w.version===21&&!w.regional.office,"migration");check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");reject(()=>E.appointRegion(w),"no experience");
 const p0=region(w);w.hero.location=p0.capital;w.hero.scene={settlement:p0.capital,...N.start};w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;w.hero.reputation=6;w.hero.skills.literacy=3;w.hero.politics.influence=10;
 const food=w.settlements.find(s=>s.stocks.bread>=100);food.stocks.bread-=100;w.hero.cargo.bread+=100;walk(w);w=E.joinBloc(w,"commons");const sid=w.hero.location;for(const p of w.residents.filter(p=>p.settlement===sid&&p.alive&&p.role==="adult"))p.relation=100;
 w=day(w);w=E.nominate(w);while(w.day<29)w=day(w);
 const origKing=w.kingdoms.find(k=>k.id===p0.kingdom);const capital=w.settlements.find(s=>s.id===origKing.capital);
 capital.treasury+=origKing.treasury;origKing.treasury=0;material(w,capital,"ore",20);w=day(w);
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
 const fund=(w)=>{const k=king(w),s=local(w);if(k.treasury<160){let q=160-k.treasury;check(s.treasury+s.household>=q,"conserved fixture funds");let t=Math.min(s.treasury,q);s.treasury-=t;s.household-=q-t;k.treasury+=q;for(const h of w.households.filter(h=>h.settlement===s.id))h.gold=0;}};
 w=day(w);fund(w);const law=E.royalLaws.find(l=>l!==king(w).law);let total=E.totals(w).money;w=E.royalLaw(w,law);check(king(w).law===law&&E.totals(w).money===total,"law and conservation");
 w=day(w);fund(w);const p=w.provinces.find(p=>p.kingdom===kid),foreign=w.provinces.find(p=>p.kingdom!==kid),budget=p.treasury;reject(()=>E.royalGrant(w,foreign.id),"foreign province");w=E.royalGrant(w,p.id);check(w.provinces.find(x=>x.id===p.id).treasury===budget+30,"regional grant");
 w=day(w);fund(w);const s=local(w);material(w,s,"bread",10);const bread=s.stocks.bread;w=E.royalRelief(w,s.id);check(local(w).stocks.bread===bread-10,"real ration");
 w=day(w);fund(w);w.hero.vitals.fatigue=10;w.hero.vitals.health=100;const gold=w.hero.gold;w=E.royalShift(w);check(w.hero.gold===gold+8&&w.royal.wages===8,"wages");
 check(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");
 while(w.day<59){for(const s of w.settlements.filter(s=>w.provinces.find(p=>p.id===s.province).kingdom===kid))s.grievances.crown=0;w=day(w);check(!!w.royal.office,"crown retained");}
 local(w).treasury+=king(w).treasury;king(w).treasury=0;material(w,local(w),"ore",20);w=day(w);
 check(w.currency.records.some(r=>r.day===60&&r.kingdom===kid&&r.authority==="hero:crown:"+kid),"mint under hero");
 const invalid=JSON.parse(E.encode(w));invalid.currency.records.find(r=>r.day===60&&r.kingdom===kid).authority=oldKing;reject(()=>E.validate(invalid),"invalid historical mint");
 const retired=E.abdicate(w);check(!retired.royal.office&&king(retired).ruler===oldKing,"abdication");E.validate(retired);
 if(i%2===0){while(w.day%7!==6)w=day(w);for(const s of w.settlements.filter(s=>w.provinces.find(p=>p.id===s.province).kingdom===kid))s.grievances.crown=100;w.royal.office.legitimacy=11;w=day(w);check(!w.royal.office&&king(w).ruler===oldKing,"council deposition");}
 else w=retired;
 E.validate(w);
}
console.log(JSON.stringify({assertions,governorAppointments:appointments,royalScenarios:4,status:"passed",fixtures:"Prepared capital start, candidate support, literacy and conserved food/funds/materials; actual election, royal actions, mint and succession."}));
