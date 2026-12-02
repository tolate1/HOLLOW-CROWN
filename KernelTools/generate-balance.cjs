const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),source=path.join(root,'data/balance.json'),dest=path.join(root,'balance.generated.js');
function validate(d){
 const fail=m=>{throw Error('Balance: '+m)};
 const pos=(n,m)=>{if(!Number.isSafeInteger(n)||n<=0)fail(m)};
 const exact=(obj,keys,m)=>{if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).sort().join(',')!==keys.slice().sort().join(','))fail(m)};
 exact(d,['version','status','units','economy','combat','livelihood','activeWork','families','court','crown','municipal','region','office','military'],'root');
 if(d.version!==1||d.status!=='runtime-economy-v1')fail('version/status');
 const e=d.economy;exact(e,['goods','price','jobs','wageBonus','work','training','rank','construction'],'economy');
 exact(e.goods,['grain','bread','ore','tools','wood','stone'],'goods');
 for(const [g,v] of Object.entries(e.goods)){exact(v,['base','populationDivisor'],g);pos(v.base,g);pos(v.populationDivisor,g)}
 const numeric=(o,keys,m)=>{exact(o,keys,m);for(const k of keys)pos(o[k],m+'.'+k)};
 numeric(e.price,['min','maxBaseMultiplier','coreDemandMultiplier','coreDemandMin','materialDemandMultiplier','materialDemandMin'],'price');
 for(const v of Object.values(e.goods))if(e.price.min>v.base*e.price.maxBaseMultiplier)fail('price bounds');
 exact(e.jobs,['farm','bake','smith','guard','haul'],'jobs');
 const skills={farm:'farming',bake:'baking',smith:'forge',guard:'guard',haul:'trade'};
 for(const [id,v] of Object.entries(e.jobs)){exact(v,['skill','wage'],id);if(v.skill!==skills[id])fail('job skill '+id);pos(v.wage,id)}
 numeric(e.wageBonus,['levelDivisor','max'],'wageBonus');
 numeric(e.work,['shiftsPerDay','skillGain'],'work');
 if(e.work.shiftsPerDay!==1)fail('only one shift supported by existing save schema');
 numeric(e.training,['cost','skillGain'],'training');
 numeric(e.rank,['journeyman','master'],'rank');if(e.rank.master<=e.rank.journeyman)fail('rank order');
 const c=e.construction;exact(c,['manualSkill','hireCost','stages','buildings'],'construction');
 for(const k of ['manualSkill','hireCost','stages'])pos(c[k],k);if(c.stages!==3)fail('existing save schema requires three stages');
 exact(c.buildings,['house','forge','bakery','farm'],'buildings');
 const bs={house:'building',forge:'forge',bakery:'baking',farm:'farming'};
 for(const [id,b] of Object.entries(c.buildings)){
  exact(b,['skill','level','stages'],id);if(b.skill!==bs[id])fail('building skill '+id);pos(b.level,id);
  if(!Array.isArray(b.stages)||b.stages.length!==c.stages)fail('stage count '+id);
  for(const s of b.stages){if(!s||typeof s!=='object'||Array.isArray(s)||!Object.keys(s).length)fail('recipe '+id);for(const [g,n] of Object.entries(s)){if(!Object.hasOwn(e.goods,g))fail('unknown good '+g);pos(n,g)}}
 }
 const combat=d.combat;
 exact(combat,['equipment','quality','damage','wear','realtime','encounters','tactical','craft','loot'],'combat');
 exact(combat.equipment,['old_sword','staff','sword','armor','shield','dagger','axe','buckler'],'equipment');
 const slots={old_sword:'weapon',staff:'weapon',sword:'weapon',armor:'armor',shield:'shield',dagger:'weapon',axe:'weapon',buckler:'shield'};
 for(const [id,item] of Object.entries(combat.equipment)){
  const stat=slots[id]==='weapon'?'power':'defense';
  exact(item,['slot',stat,'materials','fee'],id);
  if(item.slot!==slots[id])fail('equipment slot '+id);pos(item[stat],id);
  if(id==='old_sword'){if(item.materials!==null||item.fee!==0)fail('legacy sword cannot be commissioned');}
  else {pos(item.fee,id);if(!item.materials||typeof item.materials!=='object'||Array.isArray(item.materials)||!Object.keys(item.materials).length)fail('equipment recipe '+id);for(const [good,q] of Object.entries(item.materials)){if(!Object.hasOwn(e.goods,good))fail('unknown good '+good);pos(q,good)}}
 }
 numeric(combat.quality,['powerPerRank','defensePerRank'],'quality');
 numeric(combat.damage,['minimum','unarmed','skillDivisor','skillBonusMax','tiredAt','tiredPenalty'],'damage');
 numeric(combat.wear,['weapon','armor','realtimeShield','tacticalShield'],'wear');
 const rt=combat.realtime;
 exact(rt,['swingFatigue','dodgeFatigue','receivedFatigue','fleeFatigue','dodgeBlockedAt','retreatDistance','reach','shieldDefenseCap'],'realtime');
 for(const k of Object.keys(rt).filter(k=>k!=='reach'))pos(rt[k],k);
 numeric(rt.reach,['staff','dagger','axe','otherWeapon','unarmed'],'reach');
 if(combat.damage.tiredAt>100||rt.dodgeBlockedAt>100)fail('fatigue bounds');
 const en=combat.encounters;
 numeric(en,['baseHp','hpBonusMax','hpUnrestDivisor','basePower','powerBonusMax','powerUnrestDivisor','roadChanceBase','roadChanceMax','roadUnrestDivisor','patrolUnrestMin','patrolReward','patrolUnrestReduction','patrolFatigueMax','patrolHealthMinExclusive'],'encounters');
 // Existing saves and checkpoint validation impose these structural bounds.
 if(en.baseHp<24||en.baseHp+en.hpBonusMax>48||en.basePower<5||en.basePower+en.powerBonusMax>10)fail('encounter save bounds');
 if(en.roadChanceBase>en.roadChanceMax||en.roadChanceMax>100||en.patrolUnrestMin>100||en.patrolFatigueMax>100||en.patrolHealthMinExclusive>=100)fail('encounter probability/vital bounds');
 const t=combat.tactical;numeric(t,['guardFatigue','attackFatigue','withdrawFatigue','approachFatigue','fleeFatigue','guardDefense','withdrawBlockedAt'],'tactical');
 const cft=combat.craft;numeric(cft,['repairFee','repairTools','repairFatigue','commissionFatigue','craftFatigueLimit','craftHealthMinExclusive','qualitySkillPerRank','qualityFeePerRank'],'craft');
 if(t.withdrawBlockedAt>100||cft.craftFatigueLimit>100||cft.craftHealthMinExclusive>=100)fail('tactical/craft vital bounds');
 const l=combat.loot;exact(l,['pool','conditionBase','conditionRange','masterRollDivisor','fineRollDivisor','legacyOre','saleFallbackFee','saleBaseFraction','saleQualityFraction'],'loot');
 for(const k of ['conditionBase','conditionRange','masterRollDivisor','fineRollDivisor','legacyOre','saleFallbackFee'])pos(l[k],k);
 if(!Array.isArray(l.pool)||l.pool.length!==8||new Set(l.pool).size!==8||l.pool.some(id=>!Object.hasOwn(combat.equipment,id)))fail('loot pool');
 if(l.conditionBase+l.conditionRange-1>100)fail('loot condition');
 if(!Number.isFinite(l.saleBaseFraction)||!Number.isFinite(l.saleQualityFraction)||l.saleBaseFraction<0||l.saleQualityFraction<0||l.saleBaseFraction+2*l.saleQualityFraction>1)fail('sale fractions');
 const life=d.livelihood;
 exact(life,['initialHunger','initialFatigue','mealRecovery','mealMinHunger','autoMealHunger','dailyHunger','dailyFatigue','starvationAt','starvationDamage','exhaustionAt','exhaustionDamage','passiveRecovery','recoveryHungerBelow','recoveryFatigueBelow','restHealingHungerBelow','workFatigueLimit','workHealthMinExclusive','travelFatigue','heavyWorkStrain','otherWorkStrain','rest'],'livelihood');
 for(const k of Object.keys(life).filter(k=>k!=='rest')){pos(life[k],k);if(life[k]>100)fail('vital bound '+k);}
 if(life.workHealthMinExclusive>=100||life.mealMinHunger>life.autoMealHunger||life.recoveryHungerBelow>life.starvationAt||life.recoveryFatigueBelow>life.exhaustionAt)fail('vital threshold order');
 exact(life.rest,['street','inn','home'],'rest');
 for(const [id,r] of Object.entries(life.rest)){exact(r,['fee','fatigue','health'],id);pos(r.fatigue,id);pos(r.health,id);if(r.fatigue>100||r.health>100)fail('rest bounds');if(id==='inn')pos(r.fee,id);else if(r.fee!==0)fail('only inn has paid rest');}
 const work=d.activeWork;
 exact(work,['startFatigueMax','taskFatigueLimit','taskHealthMinExclusive','quick','careful','excellentQuality'],'activeWork');
 for(const k of ['startFatigueMax','taskFatigueLimit','taskHealthMinExclusive','excellentQuality'])pos(work[k],k);
 if(work.startFatigueMax>=work.taskFatigueLimit||work.taskFatigueLimit>100||work.taskHealthMinExclusive>=100)fail('shift vital limits');
 for(const k of ['quick','careful']){const a=work[k];numeric(a,['quality','wear','effort'],k);
 if(a.quality<1||a.quality>3||a.wear<10||a.wear>18||a.effort<2||a.effort>4)fail('shift save bounds');}
 if(work.quick.quality>=work.careful.quality||work.quick.effort>work.careful.effort||work.excellentQuality<=3*work.quick.quality||work.excellentQuality>3*work.careful.quality)fail('shift quality order');
 const f=d.families;numeric(f,['marriageFee','supportFee','marriageTrust','marriageHealth','npcMarriageInterval','npcMarriageHealth','npcMarriageHunger','npcMarriageMaxAgeYears'],'families');
 if(f.marriageTrust>100||f.marriageHealth>100||f.npcMarriageHealth>100||f.npcMarriageHunger>100||f.npcMarriageMaxAgeYears<=18)fail('family thresholds');
 const court=d.court;numeric(court,["appointmentFee","royalReserve","reliefCost","orderCost","decisionInterval","agendaLoyaltyMin","resignationLoyaltyMax","provinceReserve","reliefTreasuryThreshold","orderUnrestThreshold","orderUnrestReduction","dismissalGrievance","decisionGrievanceReduction","grantLoyaltyGain"],'court');
 if(court.agendaLoyaltyMin<=court.resignationLoyaltyMax||court.agendaLoyaltyMin>100||court.orderUnrestThreshold>100||court.orderUnrestReduction>100||court.dismissalGrievance>100||court.decisionGrievanceReduction>100||court.grantLoyaltyGain>100)fail('court thresholds');
 const crown=d.crown;numeric(crown,["treasuryReserve","lawCost","grantCost","reliefCost","reliefBread","shiftWage","shiftFatigue","legitimacyInterval","initialLegitimacy","removalLegitimacy","taxMin","taxMax","taxStep"],'crown');
 if(crown.taxMin>=crown.taxMax||crown.taxMax>100||crown.taxStep!==1||crown.initialLegitimacy>100||crown.removalLegitimacy>=crown.initialLegitimacy||crown.shiftFatigue>100)fail('crown thresholds');
 const municipal=d.municipal;numeric(municipal,["appointmentFee","provinceReserve","reliefCost","cleanCost","watchCost","decisionInterval","agendaLoyaltyMin","resignationLoyaltyMax","cityReserve","reliefBread","reliefRecipients","reliefHungerReduction","cleanDirtReduction","watchUnrestReduction","dismissalGrievance","resignationGrievance","decisionGrievanceReduction","grantLoyaltyGain","supplyLoyaltyGain"],'municipal');
 if(municipal.agendaLoyaltyMin<=municipal.resignationLoyaltyMax||municipal.agendaLoyaltyMin>100||municipal.reliefHungerReduction>100||municipal.cleanDirtReduction>100||municipal.watchUnrestReduction>100||municipal.dismissalGrievance>100||municipal.resignationGrievance>100||municipal.decisionGrievanceReduction>100||municipal.grantLoyaltyGain>100||municipal.supplyLoyaltyGain>100)fail('municipal thresholds');
 for(const k of ['region','office','military'])numeric(d[k],{"region":["reserve","grant","supplyFee","supplyBread","senderBreadReserve","buildCost","buildWood","buildStone","buildTools","shiftWage","shiftFatigue","npcInterval","npcReserve","npcGrant","npcTownTreasuryMaxExclusive","npcGrievanceMin"],"office":["reserve","cleanCost","reliefCost","watchCost","auditCost","reliefBread","reliefRecipients","reliefHungerReduction","cleanDirtReduction","cleanGrievanceReduction","reliefGrievanceReduction","watchUnrestReduction","watchGrievanceReduction","auditMayorReduction","auditNobilityReduction","shiftWage","shiftFatigue"],"military":["npcWage","npcRation","maintenanceInterval","maintenanceTools","recruitInterval","recruitTreasuryMin","recruitBreadMin","recruitTools","npcHealthMin","recruitHealthMin","skillInterval","unrestReductionMax","heroBaseWage","heroRation","heroDrillFatigue"]}[k],k);
 if(d.region.npcGrievanceMin>100||d.region.shiftFatigue>100||d.office.shiftFatigue>100||d.military.npcHealthMin>100||d.military.recruitHealthMin>100||d.military.heroDrillFatigue>100)fail('administrative vital bounds');
 for(const k of Object.keys(d.office).filter(k=>k.endsWith('Reduction')))if(d.office[k]>100)fail('office reduction bounds');
 return d;
}
function render(d){return '// Generated by KernelTools/generate-balance.cjs; edit data/balance.json only.\nconst HCBalance=(()=>{const freeze=o=>{if(o&&typeof o==="object"){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};return freeze('+JSON.stringify(validate(d))+');})();\nif(typeof module!=="undefined"&&module.exports)module.exports=HCBalance;\n'}
if(require.main===module){
 const content=render(JSON.parse(fs.readFileSync(source,'utf8')));
 if(process.argv.includes('--check')){if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==content)throw Error('Generated balance stale: run node KernelTools/generate-balance.cjs');}
 else fs.writeFileSync(dest,content);
 console.log('Balance resource validated');
}
module.exports={validate,render};
