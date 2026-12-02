const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync('Godot/Content/WorldKernel.txt','utf8'),ctx);
function raw(m,a=[]){return JSON.parse(ctx.hcCommand(m,JSON.stringify(a)));}
function call(m,a=[]){const r=raw(m,a);assert(r.ok,r.error);return r;}
let checks=0,buys=0,sells=0,blocked=0,vendors=0;
function ck(v,m){assert(v,m);checks++;}
for(const seed of ['godot-chronicle-01','natural-economy-v1-01','natural-economy-v1-04']){
 call('generateFamilies',[seed]);call('advance',[1]);call('nextPhase');
 const w=call('snapshot').world,menu=call('menu').result,market=menu.market;
 if(!market)continue;
 const town=w.settlements.find(s=>s.id===w.hero.location),prices=call('prices').result,people=call('residentPositions').result;
 ck(market.settlement===w.hero.location&&market.phase===w.phase,'context');
 for(const v of market.vendors){ck(people.some(p=>p.id===v.id&&p.location==='work'&&p.site===market.site),'real scheduled vendor');vendors++;}
 for(const g of market.goods){
  ck(g.buy===prices[g.id]&&g.stock===town.stocks[g.id]&&g.held===w.hero.cargo[g.id],'live quote');
  ck(g.sell===Math.max(1,Math.floor(g.buy*.65)),'sell quote');
  for(const side of ['buy','sell']){
   const action=menu.groups['Рынок'].find(a=>a.args[0]===g.id&&a.args[2]===side);
   ck(!!action,'menu action');
   const r=raw('trade',action.args);
   ck(r.ok===!action.reason,'enabled state matches actual transaction');
   if(r.ok){const next=r.world,after=next.settlements.find(s=>s.id===w.hero.location),delta=side==='buy'?1:-1;
    ck(after.stocks[g.id]===g.stock-delta&&next.hero.cargo[g.id]===g.held+delta,'stock and cargo conservation');
    ck(next.hero.gold===w.hero.gold-(side==='buy'?g.buy:-g.sell),'gold conservation');
    side==='buy'?buys++:sells++;
   }else{ck(JSON.stringify(call('snapshot').world)===JSON.stringify(w),'rejected state unchanged');blocked++;}
   call('import',[JSON.stringify(w)]);
  }
  if(!g.buyReason){const purchased=call('trade',[g.id,1,'buy']).world,quote=call('menu').result.market.goods.find(x=>x.id===g.id);
   ck(quote.held===g.held+1&&quote.stock===g.stock-1,'refresh after actual buy');
   const action=call('menu').result.groups['Рынок'].find(a=>a.args[0]===g.id&&a.args[2]==='sell');
   ck(!action.reason,'sell available after buy');const sold=call('trade',action.args).world;sells++;
   ck(sold.hero.cargo[g.id]===g.held,'roundtrip cargo');
   ck(sold.hero.gold===purchased.hero.gold+quote.sell,'actual sell payout');
   call('import',[JSON.stringify(w)]);
  }
 }
}
ck(buys>0&&sells>0&&blocked>0&&vendors>0,'nonvacuous market cases');
console.log(JSON.stringify({status:'passed',checks,buys,sells,blocked,vendors}));
