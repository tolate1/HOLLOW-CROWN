/* 0.57 — Market ledger: finite stock, buy/sell spread and verified transactions. */
const goods57={
 w0:{name:'Железный меч',weapon:0,buy:24,base:2},
 w1:{name:'Стальной клинок',weapon:1,buy:58,base:1},
 w2:{name:'Клинок сумерек',weapon:2,buy:125,base:1},
 leather:{name:'Кожаный жилет',buy:18,base:2},
 mail:{name:'Кольчуга',buy:65,base:1},
 helmet:{name:'Железный шлем',buy:30,base:2},
 amulet:{name:'Медный амулет',buy:15,base:1}
};
const sellPrice57=id=>Math.floor(goods57[id].buy*.5);
function validMarket57(s){
 return record45(s)&&s.v===1&&Number.isInteger(s.purse)&&finite45(s.purse,0,250)&&finite45(s.lastMinute,0,1440)&&record45(s.stock)&&Object.keys(s.stock).length===Object.keys(goods57).length&&Object.keys(goods57).every(id=>Number.isInteger(s.stock[id])&&finite45(s.stock[id],0,6))
}
function market57(h=hero){return beginning40(h)?world35(h)?.market57:null}
function initMarket57(){
 if(!beginning40())return null;
 const w=world35();
 w.market57??={v:1,purse:100,lastMinute:w.life42?.minute??480,stock:Object.fromEntries(Object.entries(goods57).map(([id,q])=>[id,q.base]))};return w.market57
}
function restock57(){
 const s=initMarket57();if(!s)return;
 const t=world35().life42?.minute??480;
 if(t<s.lastMinute){for(const [id,q] of Object.entries(goods57))s.stock[id]=Math.max(s.stock[id],q.base);s.purse=Math.max(s.purse,100)}
 s.lastMinute=t
}
function cityTrade57(){return beginning40()&&hero.stage===2&&!playing&&inventoryOpen19&&shop46&&nearShop54('armor')}
function owns57(h,id){const q=goods57[id];return q?.weapon!==undefined?h.bag.includes(q.weapon):h.gear46?.owned.includes(id)}
function equipped57(h,id){const q=goods57[id];return q?.weapon!==undefined?h.weapon===q.weapon:h.gear46?.[gearSpec46[id]?.slot]===id}
// 0.59 — earned goodwill, derived from completed quests (no save migration).
function goodwill59(h=hero){
 const states=world35(h)?.quests58?.states;
 return ['letter','survey','food'].filter(id=>states?.[id]===2).length
}
function cityStanding60(h=hero){
 const l=world35(h)?.law55;
 return Math.max(-3,goodwill59(h)-(l?.notoriety60??(l?.bounty>0?1:0)))
}
function purchasePrice59(id,h=hero){
 const base=goods57[id].buy;
 return Math.max(sellPrice57(id)+1,Math.ceil(base*(100-5*cityStanding60(h))/100))
}
function quote57(id,mode,h=hero){
 const q=goods57[id],s=market57(h);if(!Object.hasOwn(goods57,id)||!q||!s||!['buy','sell'].includes(mode))return {ok:false,reason:'Недоступно',price:0};
 const buy=mode==='buy',price=buy?purchasePrice59(id,h):sellPrice57(id),owned=owns57(h,id);
 const reason=buy?(owned?'Уже есть':!s.stock[id]?'Нет в наличии':h.gold<price?'Мало монет':'') : !owned?'Нет предмета':equipped57(h,id)?'Сначала снимите':s.stock[id]>=6?'Склад полон':s.purse<price?'Нет денег у кузнеца':'';
 return {ok:!reason,reason,price}
}
function transact57(id,mode){
 if(!cityTrade57())return false;
 const q=goods57[id],offer=quote57(id,mode);if(!offer.ok)return false;
 const next=structuredClone({...hero,foes,drops}),s=market57(next),buy=mode==='buy',price=offer.price;
 next.gold+=buy?-price:price;s.stock[id]+=buy?-1:1;s.purse=buy?Math.min(250,s.purse+price):s.purse-price;
 const list=q.weapon!==undefined?next.bag:next.gear46.owned,key=q.weapon!==undefined?q.weapon:id;
 if(buy)list.push(key);else list.splice(list.indexOf(key),1);
 const candidate=saves.slice();candidate[slot]=next;
 if(!writeChronicles45(candidate))return false;
 hero.gold=next.gold;hero.bag=next.bag;hero.gear46=next.gear46;world35().market57=s;saves=candidate;
 sound(540);inventory19('gear');return true
}
const buyBefore57=buyGear46,invBefore57=inventory19,startBefore57=start,tickTownBefore57=tickTown54;
buyGear46=function(id){return hero?.stage===2&&beginning40()?transact57(id,'buy'):buyBefore57(id)};
start=function(i){const ret=startBefore57(i);if(playing&&initMarket57())save();return ret};
tickTown54=function(dt){const ret=tickTownBefore57(dt);if(playing&&Number.isFinite(dt)&&dt>0)restock57();return ret};
function row57(id,mode){
 const q=goods57[id],s=market57(),o=quote57(id,mode),buy=mode==='buy',icon=q.weapon!==undefined?weaponIcon22(q.weapon):gearIcon46(id);
 return '<article class="hc19-weapon hc57-row"><div class="hc19-emblem">'+icon+'</div><div><h3>'+q.name+'</h3><p>'+(o.reason|| (buy?'В наличии '+s.stock[id]:'Продажа'))+'</p></div><button class="hc19-secondary" '+(o.ok?'':'disabled')+' onclick="transact57(\''+id+'\',\''+mode+'\')">'+(buy?'Купить · ':'Продать · ')+o.price+'</button></article>'
}
inventory19=function(tab='gear'){
 const ret=invBefore57(tab);if(tab!=='gear'||!cityTrade57())return ret;
 const e=$('#menu .hc19-gearstats'),s=market57();if(!e||!s)return ret;
 const buys=Object.keys(goods57).filter(id=>!owns57(hero,id)).map(id=>row57(id,'buy')).join('');
 const sells=Object.keys(goods57).filter(id=>owns57(hero,id)).map(id=>row57(id,'sell')).join('');
 e.insertAdjacentHTML('afterend','<section class="hc46-equipment hc57-market"><div class="hc46-title"><b>Торговля · Герольд</b><span>Казна '+s.purse+' мон.</span></div><p>Репутация в городе: '+cityStanding60()+' · '+(cityStanding60()>=0?'Скидка '+cityStanding60()*5:'Наценка '+(-cityStanding60()*5))+'%</p><p>Купить</p>'+ (buys||'<p>Все предметы приобретены.</p>')+'<p>Продать</p>'+(sells||'<p>Нет предметов для продажи.</p>')+'</section>');
 return ret
};
