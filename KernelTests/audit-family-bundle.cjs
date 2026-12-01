// Audit the actual generated game kernel; optional argument is the extracted artifact path.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../Godot/Content/WorldKernel.txt'),'utf8'),ctx);
let checks=0;function ck(v,m){checks++;assert.ok(v,m);}function c(m,a=[]){const r=JSON.parse(ctx.hcCommand(m,JSON.stringify(a)));ck(r.ok,m+': '+r.error);return r;}
let seeds=0;const scenarios=[];
for(const seed of ['audit-family-a','audit-family-b','audit-family-c','audit-family-d']){
 let w=c('generateFamilies',[seed]).world;ck(w.version===23,'schema');const before=JSON.stringify(w);const menu=c('menu').result;ck(Array.isArray(menu.groups['Семья']),'family menu');ck(c('catalog').result.commands.includes('marry'),'catalog');
 for(const a of ['marry','familySupport','setHeir','claimCrown','royalAppointGovernor']){const r=JSON.parse(ctx.hcCommand(a,JSON.stringify(['bad-id','bad-person'])));ck(!r.ok,'must reject '+a);ck(JSON.stringify(c('snapshot').world)===before,'atomic rejection '+a);}
 ck(JSON.stringify(c('import',[before]).world)===before,'roundtrip');
 const d=c('advance',[1]).world;ck(d.day===1&&d.version===23,'advance');ck(Object.keys(d.families.kin).length===d.residents.length+1,'family graph');
 const legacy=c('generateCourt',[seed]).world;const upgraded=c('upgradeFamilies',[JSON.stringify(legacy)]).world;ck(upgraded.version===23,'migration');ck(JSON.stringify(upgraded.court)===JSON.stringify(legacy.court),'court retained');ck(upgraded.residents.length===legacy.residents.length,'residents retained');seeds++;scenarios.push({seed,residents:d.residents.length,households:d.households.length,categories:Object.keys(menu.groups).length});
}
console.log(JSON.stringify({status:'passed',checks,seeds,scenarios},null,2));
