// Bridge runs after the original browser globals (no DOM used).
const HC_COMMANDS=Object.freeze(["advance","trade","travel","work","buyPlot","sellPlot","join","train","plan","build","operate","accept","deliver","cancel","upgrade","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave","use","nextPhase","startShift","perform","finishShift","cancelShift","equip","unequip","commission","repair","patrol","fight","beginRealtime","checkpointRealtime","takeLoot","discardLoot","sellGear","commissionQuality","enlist","resign","drill"]);
const HC_QUERIES=Object.freeze(["totals","neighbors","offers","rank","cost","district","settlementResidents","worksite","census","member","eligibility","overdue","warehouse","room","route","quote","pair","shadowPrice","nearby","layout","allowed","available","actions","describe","schedule","paths","site","eligible","atSite","targets","currentTask","equipped","equipmentReason","patrolReason","loot","saleReason","premiumReason","unit","serviceReason"]);
let hcState=null;
function hcCommand(method,json){
 try {
  const args=JSON.parse(json);if(!Array.isArray(args))throw Error("Expected argument array");
  const E=HCMilitary;
  let result;
  if(method==="catalog")return JSON.stringify({ok:true,result:{commands:HC_COMMANDS,queries:HC_QUERIES}});
  if(method==="generate"||method==="import"){
   const n=method==="generate"?E.generate(args[0]):E.decode(args[0]);E.validate(n);hcState=n;
   return JSON.stringify({ok:true,world:hcState});
  }
  if(!hcState)throw Error("No world loaded");
  if(method==="snapshot")return JSON.stringify({ok:true,world:hcState});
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
  if(HC_COMMANDS.includes(method)){
   const n=E[method](w,...args);E.validate(n);hcState=n;return JSON.stringify({ok:true,world:hcState});
  }
  if(method==="menu")result=menu(w,E);
  else if(HC_QUERIES.includes(method))result=E[method](w,...args);
  else if(method==="metadata")result={goods:E.goods,names:E.names,buildings:E.buildings,catalog:E.catalog,ranks:E.ranks,qualities:E.qualities};
  else if(method==="prices"){const s=w.settlements.find(s=>s.id===w.hero.location);result=Object.fromEntries(E.goods.map(g=>[g,E.price(s,g)]));}
  else if(method==="residentPositions"){const d=E.district(w,w.hero.location);result=E.schedule(w,d);}
  else throw Error("Unknown or forbidden command");
  return JSON.stringify({ok:true,result:result===undefined?null:result});
 } catch(e){return JSON.stringify({ok:false,error:String(e.message||e)});}
}
