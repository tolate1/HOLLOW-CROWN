const E=require('./world35.js'),B=require('./world34.js'),N=require('./district18.js');
let checks=0,appointments=0,policies=0,dismissals=0,refusals=0,expiries=0;const ck=(b,m)=>{checks++;if(!b)throw Error(m);},no=(fn,m)=>{let b=false;try{fn()}catch{b=true}ck(b,m);};
const loc=w=>w.settlements.find(s=>s.id===w.hero.location),prov=w=>w.provinces.find(p=>p.id===loc(w).province);
function step(w){if(w.hero.vitals.lastRest!==w.day)w=E.rest(w,"street");w=E.advance(w);ck(w.hero.alive,"hero survival");return w;}
for(let i=0;i<6;i++){
 let w=E.decode(B.encode(B.generate("region-"+i)));ck(w.version===20&&w.delegation.posts.length===0,"migration");no(()=>E.appointMayor(w,loc(w).id,"none"),"no authority");
 const p=prov(w);w.hero.location=p.capital;w.hero.scene={settlement:p.capital,...N.start};w.hero.legalStatus="free";for(const c of w.hero.knowledge.cases)c.paid=true;w.hero.reputation=6;w.hero.skills.literacy=3;w.hero.politics.influence=10;
 const food=w.settlements.find(s=>s.stocks.bread>=80);food.stocks.bread-=80;w.hero.cargo.bread+=80;const d=E.district(w,w.hero.location),hall=d.buildings.find(b=>["hall","elder"].includes(b.type));for(const q of N.route(d,w.hero.scene,N.entrance(hall)))ck(E.recordStep(w,q),"walk");
 w=E.joinBloc(w,"commons");const sid=w.hero.location;for(const r of w.residents.filter(r=>r.settlement===sid&&r.alive&&r.role==="adult"))r.relation=100;
 w=step(w);w=E.nominate(w);while(w.day<30)w=step(w);w=E.appoint(w);
 for(const id of ["clean","audit","watch"]){w=step(w);const s=loc(w),k=w.kingdoms.find(k=>k.id===prov(w).kingdom);if(s.treasury<80){k.treasury-=80-s.treasury;s.treasury=80;}w=E.decree(w,id);}
 w=E.resignOffice(w);w=step(w);w=E.appointRegion(w);w=step(w);
 const town=w.settlements.find(s=>s.province===p.id&&s.id!==sid),id=town.id,old=town.ruler,foreign=w.settlements.find(s=>s.province!==p.id);
 const cand=w.residents.find(r=>r.settlement===id&&r.alive&&r.role==="adult");cand.health=100;cand.relation=60;cand.ambition=20;const k=w.kingdoms.find(k=>k.id===prov(w).kingdom);if(prov(w).treasury<120){k.treasury-=120-prov(w).treasury;prov(w).treasury=120;}const money=E.totals(w).money,treasury=prov(w).treasury;no(()=>E.appointMayor(w,foreign.id,cand.id),"outside jurisdiction");no(()=>E.appointMayor(w,id,"invalid"),"invalid candidate");
 w=E.appointMayor(w,id,cand.id);appointments++;ck(w.settlements.find(s=>s.id===id).ruler==="delegate:"+cand.id,"new ruler");ck(prov(w).treasury===treasury-5&&E.totals(w).money===money,"public money conserved");no(()=>E.dismissMayor(w,id),"same day");ck(E.encode(w)===E.encode(E.decode(E.encode(w))),"roundtrip");
 w=step(w);no(()=>E.appointMayor(w,id,cand.id),"occupied post");const before=w.delegation.posts[0].loyalty;w=E.regionGrant(w,id);ck(w.delegation.posts[0].loyalty===Math.min(100,before+8),"grant loyalty");
 w=step(w);w=E.mayorAgenda(w,id,"watch");ck(w.delegation.posts[0].agenda==="watch","new agenda");while(w.day%5!==4)w=step(w);
 const t=w.settlements.find(s=>s.id===id);if(t.treasury<100){const k=w.kingdoms.find(k=>k.id===prov(w).kingdom);k.treasury-=100-t.treasury;t.treasury=100;}t.grievances.mayor=0;t.unrest=45;const a=w.delegation.decisions;w=step(w);ck(w.delegation.decisions>a,"autonomous policy");policies++;
 if(i%3===0){w=E.dismissMayor(w,id);ck(!w.delegation.posts.length&&w.settlements.find(s=>s.id===id).ruler===old,"dismissal");dismissals++;}
 else if(i%3===1){while(w.day%5!==4)w=step(w);w.delegation.posts[0].loyalty=1;w.people.find(p=>p.id===w.delegation.posts[0].ruler).trust=1;w.settlements.find(s=>s.id===id).grievances.mayor=90;w=step(w);ck(w.delegation.refused===1&&!w.delegation.posts.length&&w.settlements.find(s=>s.id===id).ruler===old,"resignation");refusals++;}
 else{const end=w.delegation.posts[0].end;while(w.day<end){w.settlements.find(s=>s.id===id).grievances.mayor=0;w=step(w);}ck(!w.delegation.posts.length&&w.settlements.find(s=>s.id===id).ruler===old,"expiry");expiries++;}
 E.validate(w);
}
console.log(JSON.stringify({checks,appointments,policies,dismissals,refusals,expiries,status:"passed",fixtures:"Prepared capital start, candidate support and public funds; actual elections, actions and NPC ticks."}));
