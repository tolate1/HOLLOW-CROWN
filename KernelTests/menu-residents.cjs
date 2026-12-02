const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync('Godot/Content/WorldKernel.txt','utf8'),ctx);
function raw(m,a=[]){return JSON.parse(ctx.hcCommand(m,JSON.stringify(a)));}
function call(m,a=[]){const r=raw(m,a);assert(r.ok,r.error);return r;}
let checks=0,talks=0,gifts=0,blocked=0;
function ck(v,m){assert(v,m);checks++;}
for(const seed of ['godot-chronicle-01','natural-economy-v1-04']){
 const w=call('generateFamilies',[seed]).world,m=call('menu').result;
 ck(m.residentCards.length>0,'resident cards');
 for(const card of m.residentCards.slice(0,4)){
  const r=w.residents.find(p=>p.id===card.id);
  ck(r.alive&&r.settlement===w.hero.location&&card.relation===r.relation&&card.skill===r.skill,'actual local record');
  const a=m.groups['Жители'].find(a=>a.method==='talk'&&a.args[0]===r.id);
  ck(!a.reason,'first talk available');const next=call('talk',a.args).world;talks++;
  ck(next.residents.find(p=>p.id===r.id).relation===Math.min(100,r.relation+2),'actual relation gain');
  ck(!!call('menu').result.groups['Жители'].find(a=>a.method==='talk'&&a.args[0]===r.id).reason,'repeat disabled');
  ck(!raw('talk',a.args).ok&&JSON.stringify(call('snapshot').world)===JSON.stringify(next),'repeat no mutation');blocked++;
  const gift=call('menu').result.groups['Жители'].find(a=>a.method==='gift'&&a.args[0]===r.id);
  if(!gift.reason){const after=call('gift',gift.args).world;gifts++;ck(after.hero.gold===next.hero.gold-2,'gift actual cost');ck(after.residents.find(p=>p.id===r.id).relation===Math.min(100,r.relation+7),'gift relation');}
  else {ck(!raw('gift',gift.args).ok,'gift rejection');blocked++;}
  call('import',[JSON.stringify(w)]);
 }
}
ck(talks>0&&blocked>0,'nonvacuous');
console.log(JSON.stringify({status:'passed',checks,talks,gifts,blocked}));
