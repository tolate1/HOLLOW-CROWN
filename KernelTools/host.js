// Bridge runs after the original browser globals (no DOM used).
const HC_COMMANDS=Object.freeze(["advance","trade","travel","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","nextPhase","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill"]);
const HC_QUERIES=Object.freeze(["totals","neighbors","offers","rank","cost","district","settlementResidents","worksite","census","member","eligibility","overdue","warehouse","room","route","quote","pair","shadowPrice","nearby","layout","allowed","available","actions","describe","schedule","paths","site","eligible","atSite","targets","currentTask","equipped","equipmentReason","patrolReason","loot","saleReason","premiumReason","unit","serviceReason"]);
let hcState=null,hcBattle=null;
function hcCommand(method,json){
 try {
  const args=JSON.parse(json);if(!Array.isArray(args))throw Error("Expected argument array");
  const E=hcState?.version===23?HCFamilies:hcState?.version===22?HCCourt:hcState?.version===21?HCCrown:hcState?.version===20?HCDelegation:hcState?.version===19?HCRegion:hcState?.version===18?HCOffice:HCMilitary;
  let result;
  if(hcBattle&&!(["battleTick","battleCheckpoint","battleRetreat","battleStatus","snapshot","catalog"].includes(method)))throw Error("Сначала завершите или приостановите боевой сеанс");
  if(method==="catalog"){const civic=(hcState?.version||0)>=18,regional=(hcState?.version||0)>=19,delegated=(hcState?.version||0)>=20,royal=(hcState?.version||0)>=21,court=(hcState?.version||0)>=22,families=hcState?.version===23;return JSON.stringify({ok:true,result:{commands:[...HC_COMMANDS,...(civic?["appoint","resignOffice","decree","administration"]:[]),...(regional?E.regionCommands:[])],queries:[...HC_QUERIES,...(civic?["officeReason"]:[]),...(regional?["regionReason"]:[]),...(delegated?["mayorReason","mayorCandidates"]:[]),...(royal?["royalReason"]:[]),...(court?["courtReason","governorCandidates"]:[]),...(families?["familyReason","familyCandidates"]:[])]}});}
  if(["generate","generateOffice","generateRegion","generateDelegation","generateCrown","generateCourt","generateFamilies","import","upgradeRegion","upgradeDelegation","upgradeCrown","upgradeCourt","upgradeFamilies"].includes(method)){
   const version=method==="import"?JSON.parse(args[0]).version:method==="upgradeFamilies"||method==="generateFamilies"?23:method==="upgradeCourt"||method==="generateCourt"?22:method==="upgradeCrown"||method==="generateCrown"?21:method==="upgradeDelegation"||method==="generateDelegation"?20:method==="upgradeRegion"?19:method==="generateRegion"?19:method==="generateOffice"?18:17;
   const api=version===23?HCFamilies:version===22?HCCourt:version===21?HCCrown:version===20?HCDelegation:version===19?HCRegion:version===18?HCOffice:HCMilitary;
   const n=method==="import"||method==="upgradeRegion"||method==="upgradeDelegation"||method==="upgradeCrown"||method==="upgradeCourt"||method==="upgradeFamilies"?api.decode(args[0]):api.generate(args[0]);if(method.startsWith('generate')&&[3,4,5].includes(args[1]))n.districtLayout=args[1];api.validate(n);hcState=n;
   return JSON.stringify({ok:true,world:hcState});
  }
  if(!hcState)throw Error("No world loaded");
  if(method==="snapshot")return JSON.stringify({ok:true,world:hcState});
  if(method==="battleStart"){
   let w=E.decode(E.encode(hcState));const e=w.hero.adventure.encounter;if(!e)throw Error("Нет столкновения");
   if(!e.realtime)w=E.beginRealtime(w,args[0]);
   const battle=createHeadlessBattle(w.version>=18?JSON.stringify({...w,version:17}):E.encode(w),w.hero.adventure.encounter.realtime.id);
   const started=w.version>=18?E.fromBattle(battle.world()):E.decode(battle.world());hcState=started;hcBattle=battle;
   return JSON.stringify({ok:true,world:hcState,result:battle.snapshot(),geometry:battle.geometry()});
  }
  if(["battleTick","battleCheckpoint","battleRetreat","battleStatus"].includes(method)){
   if(!hcBattle)throw Error("Нет активного боя");
   const old=hcBattle.world();
   const frame=method==="battleTick"?hcBattle.tick(...args):method==="battleRetreat"?hcBattle.retreat():method==="battleCheckpoint"?hcBattle.checkpoint():hcBattle.snapshot();
   const next=hcBattle.world();if(next!==old)hcState=hcState.version>=18?E.fromBattle(next):E.decode(next);
   const finished=!hcState.hero.adventure.encounter,paused=method==="battleCheckpoint";
   if(finished||paused)hcBattle=null;
   return JSON.stringify({ok:true,result:frame,finished,paused,...(next!==old||finished||paused?{world:hcState}:{})});
  }
  // Each command receives a clone. Failed validation or action cannot mutate the live world.
  const w=E.decode(E.encode(hcState));
  if(method==="walk"){
   const target=args[0],room=w.hero.room,d=room?E.layout(w,room.building):E.district(w,w.hero.location);
   const p=room||w.hero.scene,steps=DistrictNavigation.route(d,p,target);
   if(steps===null)throw Error("Нет маршрута");
   for(const q of steps)if(!(room?E.recordInteriorStep(w,q):E.recordStep(w,q)))throw Error("Движение недоступно");
   E.validate(w);hcState=w;return JSON.stringify({ok:true,world:hcState,result:steps});
  }
  if(method==="recordStep"||method==="recordInteriorStep"){
   if(!E[method](w,args[0]))throw Error("Движение недоступно");E.validate(w);hcState=w;
   return JSON.stringify({ok:true,world:hcState});
  }
  if(HC_COMMANDS.includes(method)||(w.version>=18&&["appoint","resignOffice","decree","administration"].includes(method))||(w.version>=19&&E.regionCommands.includes(method))){
   const n=E[method](w,...args);E.validate(n);hcState=n;return JSON.stringify({ok:true,world:hcState});
  }
  if(method==="menu")result=menu(w,E);
  else if(method==="officeReason"&&w.version>=18)result=E.officeReason(w,args[0]);
  else if(method==="regionReason"&&w.version>=19)result=E.regionReason(w,...args);
  else if(w.version===23&&["familyReason","familyCandidates"].includes(method))result=E[method](w,...args);
  else if(w.version>=22&&["courtReason","governorCandidates"].includes(method))result=E[method](w,...args);
  else if(w.version>=21&&method==="royalReason")result=E.royalReason(w,...args);
  else if(w.version>=20&&["mayorReason","mayorCandidates"].includes(method))result=E[method](w,...args);
  else if(HC_QUERIES.includes(method))result=E[method](w,...args);
  else if(method==="metadata")result={goods:E.goods,names:E.names,buildings:E.buildings,catalog:E.catalog,ranks:E.ranks,qualities:E.qualities};
  else if(method==="prices"){const s=w.settlements.find(s=>s.id===w.hero.location);result=Object.fromEntries(E.goods.map(g=>[g,E.price(s,g)]));}
  else if(method==="residentPositions"){const d=E.district(w,w.hero.location);result=E.schedule(w,d);}
  else throw Error("Unknown or forbidden command");
  return JSON.stringify({ok:true,result:result===undefined?null:result});
 } catch(e){return JSON.stringify({ok:false,error:String(e.message||e)});}
}
