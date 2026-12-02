const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync('Godot/Content/WorldKernel.txt','utf8'),ctx);
function call(m,a=[]){const r=JSON.parse(ctx.hcCommand(m,JSON.stringify(a)));assert(r.ok,r.error);return r;}
let checks=0;function ck(v,m){assert(v,m);checks++;}
for(const seed of ['natural-economy-v1-04','natural-economy-v1-11','natural-economy-v1-01']){
 const w=call('generateFamilies',[seed]).world,menu=call('menu').result;
 const jobs=menu.groups['Профессии'].filter(x=>x.method==='work');
 ck(jobs.length>0,'job actions');
 const offers=call('offers').result;
 const available=offers.filter(j=>!j.reason);
 const unavailable=offers.filter(j=>j.reason);
 if(available.length&&unavailable.length)ck(jobs.findIndex(a=>a.args[0]===available[0].id)<jobs.findIndex(a=>a.args[0]===unavailable[0].id),'available offers precede unavailable');
 for(const j of unavailable)ck(jobs.find(a=>a.args[0]===j.id)?.reason,'disabled offer reason');
 if(w.hero.legalStatus==='wanted'){
  const c=w.hero.knowledge.cases.find(c=>!c.paid),law=menu.groups['Право'];
  ck(law.find(a=>a.method==='settle'&&a.args[0]===c.id).reason==='Недостаточно денег','cannot afford fine');
  const surrender=law.find(a=>a.method==='surrender'&&a.args[0]===c.id);
  ck(!surrender.reason&&surrender.label.includes('6 дн.'),'clear legal recovery route');
  call('surrender',[c.id]);ck(call('snapshot').world.justice.custody!==null,'custody');
  for(let i=0;i<6;i++)call('advance',[1]);
  ck(call('snapshot').world.hero.legalStatus==='free','legal status restored');
 }
}
console.log(JSON.stringify({status:'passed',checks}));
