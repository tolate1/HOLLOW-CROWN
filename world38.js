// HOLLOW CROWN 0.36a — kinship, marriage and monetary inheritance.
function createFamilies(B,N){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=x=>Number.isSafeInteger(x)&&x>=0,fail=m=>{throw Error(m);};
 const project=w=>({...w,version:22}),local=w=>w.settlements.find(s=>s.id===w.hero.location),resident=(w,id)=>w.residents.find(r=>r.id===id),alive=(w,id)=>id==='hero'?w.hero.alive:!!resident(w,id)?.alive,age=(w,id)=>id==='hero'?24*360+w.day:resident(w,id)?.ageDays;
 const commands=['marry','familySupport','setHeir'];
 function note(w,kind,a,b,amount=0){const f=w.families;f.history.push({day:w.day,kind,a,b,amount});if(f.history.length>80)f.history.shift();w.events.push({day:w.day,text:kind});if(w.events.length>80)w.events.shift();}
 function ancestors(w,id){const out=new Set(),pending=[...(w.families.kin[id]?.parents||[])];while(pending.length){const a=pending.pop();if(!out.has(a)){out.add(a);pending.push(...(w.families.kin[a]?.parents||[]));}}return out;}
 function related(w,a,b){if(a===b)return true;const x=ancestors(w,a),y=ancestors(w,b);return x.has(b)||y.has(a)||[...x].some(id=>y.has(id));}
 function pair(w,a,b){const f=w.families;f.kin[a].spouse=b;f.kin[b].spouse=a;f.marriages++;note(w,'Заключён брак',a,b);}
 function validate(w){if(w?.version!==23)fail('Нужна хроника 23');B.validate(project(w));const f=w.families,ids=['hero',...w.residents.map(r=>r.id)],set=new Set(ids);
  if(!f||!f.kin||Object.keys(f.kin).length!==ids.length||![f.marriages,f.widowhoods,f.births,f.inherited,f.heroBequest].every(ok)||!Number.isInteger(f.lastSupport)||f.lastSupport<-1||f.lastSupport>w.day||!Number.isInteger(f.lastBirth)||f.lastBirth< -360||f.lastBirth>w.day||!Array.isArray(f.history)||f.history.length>80||typeof f.estateSettled!=='boolean'||f.estateSettled===w.hero.alive||f.heir!==null&&!set.has(f.heir))fail('Неверные семейные данные');
  for(const id of ids){const k=f.kin[id];if(!k||!Array.isArray(k.parents)||k.parents.length>2||new Set(k.parents).size!==k.parents.length||k.parents.some(p=>!set.has(p)||p===id||age(w,p)-age(w,id)<16*360))fail('Неверные родители');if(k.spouse!==null&&(!set.has(k.spouse)||k.spouse===id||f.kin[k.spouse]?.spouse!==id||!alive(w,id)||!alive(w,k.spouse)||age(w,id)<18*360||age(w,k.spouse)<18*360||related(w,id,k.spouse)))fail('Неверный брак');}
  if(f.heir!==null&&(f.heir==='hero'||!alive(w,f.heir)||age(w,f.heir)<18*360||f.kin.hero.spouse!==f.heir&&!ancestors(w,f.heir).has('hero')))fail('Неверный наследник');
  for(const h of f.history)if(!ok(h.day)||h.day>w.day||!set.has(h.a)||h.b!==null&&!set.has(h.b)||!ok(h.amount)||typeof h.kind!=='string')fail('Неверный семейный журнал');return true;
 }
 function migrate(old){if(old.version===23){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=23;w.families={kin:Object.fromEntries(['hero',...w.residents.map(r=>r.id)].map(id=>[id,{parents:[],spouse:null}])),marriages:0,widowhoods:0,births:0,inherited:0,heroBequest:0,lastBirth:-360,lastSupport:-1,heir:null,estateSettled:!w.hero.alive,history:[]};
  for(const h of w.households){const members=w.residents.filter(r=>r.household===h.id),adults=members.filter(r=>r.alive&&r.ageDays>=18*360&&r.role==='adult');if(adults.length===2){const [a,b]=adults;w.families.kin[a.id].spouse=b.id;w.families.kin[b.id].spouse=a.id;w.families.marriages++;for(const child of members.filter(r=>r.role==='child'))w.families.kin[child.id].parents=[a,b].filter(p=>p.ageDays-child.ageDays>=16*360).map(p=>p.id);}}
  validate(w);return w;
 }
 function decode(s){return migrate(JSON.parse(s));}function encode(w){validate(w);return JSON.stringify(w);}
 function heirEligible(w,id){return id!=='hero'&&alive(w,id)&&age(w,id)>=18*360&&(w.families.kin.hero.spouse===id||ancestors(w,id).has('hero'));}
 function closePair(w,a,b){const f=w.families;f.kin[a].spouse=null;f.kin[b].spouse=null;f.widowhoods++;note(w,'Брак завершён смертью супруга',a,b);}
 function normalize(w,old){const f=w.families;
  // Transfer only the reserved household purse, never mint currency or transfer a living household's savings.
  for(const h of w.households){const members=w.residents.filter(r=>r.household===h.id);if(!h.gold||!members.length||members.some(r=>r.alive)||!old.residents.some(r=>r.household===h.id&&r.alive))continue;const relatives=new Set();for(const r of members){const k=f.kin[r.id];if(k.spouse)relatives.add(k.spouse);for(const p of k.parents)relatives.add(p);for(const [id,v] of Object.entries(f.kin))if(v.parents.includes(r.id))relatives.add(id);}
   const heir=[...relatives].filter(id=>alive(w,id)&&age(w,id)>=18*360).sort()[0];if(!heir)continue;const s=w.settlements.find(s=>s.id===h.settlement),amount=h.gold;h.gold=0;s.household-=amount;if(heir==='hero')w.hero.gold+=amount;else{const r=resident(w,heir),target=w.households.find(h=>h.id===r.household);w.settlements.find(s=>s.id===r.settlement).household+=amount;target.gold+=amount;}f.inherited+=amount;note(w,'Семейное наследство',members[0].id,heir,amount);
  }
  if(!w.hero.alive&&!f.estateSettled){const heir=f.heir&&heirEligible(w,f.heir)?f.heir:f.kin.hero.spouse;const debt=w.hero.finance.loans.reduce((n,l)=>n+l.balance,0),amount=Math.max(0,w.hero.gold-debt);if(heir&&alive(w,heir)&&amount){const r=resident(w,heir),h=w.households.find(h=>h.id===r.household),s=w.settlements.find(s=>s.id===r.settlement);w.hero.gold-=amount;s.household+=amount;h.gold+=amount;f.heroBequest+=amount;note(w,'Наследство героя', 'hero',heir,amount);}f.estateSettled=true;}
  for(const [id,k] of Object.entries(f.kin)){if(k.spouse&&(!alive(w,id)||!alive(w,k.spouse)))closePair(w,id,k.spouse);}
  if(f.heir&&!heirEligible(w,f.heir))f.heir=null;
  if(w.day>old.day&&w.day%30===0)for(const s of w.settlements){const pool=w.residents.filter(r=>r.settlement===s.id&&r.alive&&r.role==='adult'&&r.ageDays>=18*360&&r.ageDays<50*360&&r.health>=70&&r.hunger<40&&!f.kin[r.id].spouse).sort((a,b)=>a.id.localeCompare(b.id));const a=pool[0],b=a&&pool.find(r=>r.household!==a.household&&!related(w,a.id,r.id));if(b)pair(w,a.id,b.id);}
  validate(w);return w;
 }
 function base(w,k,args){validate(w);const n=B[k](project(w),...args);n.version=23;return normalize(n,w);}
 function advance(w,days=1){validate(w);if(!Number.isInteger(days)||days<1||days>30)fail('Недопустимый срок');let n=w;for(let i=0;i<days;i++){n=base(n,'advance',[1]);if(!n.hero.alive)break;}return n;}
 function reason(w,k,id){const h=w.hero,f=w.families,r=resident(w,id),s=local(w);if(!h.alive||h.legalStatus==='wanted'||w.justice.custody||h.shift||h.adventure.encounter)return 'Семейное действие недоступно';if(k==='setHeir')return heirEligible(w,id)?'':'Нужен живой совершеннолетний супруг или потомок';if(!r||!r.alive||r.settlement!==s.id)return 'Житель находится в другом поселении';if(k==='familySupport')return f.kin.hero.spouse!==id?'Это не супруг':f.lastSupport===w.day?'Помощь уже передана':h.gold<3?'Нужно 3 монеты':'';
  if(k!=='marry')return 'Неизвестное действие';if(f.kin.hero.spouse||f.kin[id].spouse||r.role!=='adult'||r.ageDays<18*360||related(w,'hero',id)||r.relation<30||r.health<50)return 'Нужны свободный совершеннолетний житель, доверие 30 и здоровье 50';const church=B.district(w,s.id).buildings.find(b=>b.type==='church');if(!church||h.room)return 'Подойдите к церкви';const e=N.entrance(church);if(Math.abs(e.x-h.scene.x)+Math.abs(e.y-h.scene.y)>6)return 'Подойдите к церкви';return h.gold<6?'Нужно 6 монет':'';
 }
 function requireAction(w,k,id){validate(w);const why=reason(w,k,id);if(why)fail(why);}
 function marry(w,id){requireAction(w,'marry',id);const n=clone(w),s=local(n),c=n.institutions.find(c=>c.settlement===s.id&&c.type==='church');if(!c)fail('Нет церкви');n.hero.gold-=6;c.treasury+=6;pair(n,'hero',id);validate(n);return n;}
 function familySupport(w,id){requireAction(w,'familySupport',id);const n=clone(w),r=resident(n,id);n.hero.gold-=3;local(n).household+=3;n.households.find(h=>h.id===r.household).gold+=3;n.families.lastSupport=n.day;note(n,'Поддержка семьи','hero',id,3);validate(n);return n;}
 function setHeir(w,id){requireAction(w,'setHeir',id);const n=clone(w);n.families.heir=id;note(n,'Назначен наследник','hero',id);validate(n);return n;}
 function familyCandidates(w){return w.residents.filter(r=>r.alive&&r.settlement===w.hero.location&&r.role==='adult'&&r.ageDays>=18*360&&!w.families.kin[r.id].spouse).sort((a,b)=>b.relation-a.relation||a.id.localeCompare(b.id)).map(r=>({id:r.id,name:r.name,relation:r.relation}));}
 function fromBattle(raw){const n=B.fromBattle(raw);if(!n.families)fail('Семья потеряна');n.version=23;return normalize(n,n);}
 const api={...B,version:23,generate:seed=>migrate(B.generate(seed)),validate,encode,decode,advance,nextPhase:w=>w.phase===3?advance(w):base(w,'nextPhase',[]),fromBattle,familyReason:reason,familyCandidates,regionCommands:[...B.regionCommands,...commands],marry,familySupport,setHeir};
 for(const k of ['travel','trade','work','buyPlot','sellPlot','join','train','plan','build','operate','accept','deliver','cancel','upgrade','talk','gift','petition','study','joinBloc','leaveBloc','campaign','nominate','propose','read','research','permit','settle','rite','cast','eat','autoMeal','rest','borrow','repay','hire','fire','store','expand','collect','dispatch','request','contact','shadowTrade','hearing','surrender','enter','leave','use','startShift','perform','finishShift','cancelShift','equip','unequip','commission','repair','patrol','fight','beginRealtime','checkpointRealtime','takeLoot','discardLoot','sellGear','commissionQuality','enlist','resign','drill','appoint','resignOffice','decree','administration',...B.regionCommands])api[k]=(w,...args)=>base(w,k,args);
 return Object.freeze(api);
}
const HCFamilies=createFamilies(typeof module!=='undefined'&&module.exports?require('./world37.js'):HCCourt,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation);
if(typeof module!=='undefined'&&module.exports)module.exports=HCFamilies;
