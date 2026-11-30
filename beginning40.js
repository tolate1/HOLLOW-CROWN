/* 0.40 — A humble beginning: exploration supplies, localized threat and unarmored weapon carrier. */
const suppliesSpec40=[{id:'food',name:'Мешок с припасами',ration:2,gold:0,anchor:[120,240]},{id:'purse',name:'Потерянный кошель',ration:0,gold:18,anchor:[275,95]}];
let supplyCache40=null;
function beginning40(h=hero){return world35(h)?.beginning40===1}
function supplies40(){
 if(supplyCache40)return supplyCache40;
 const plan=worldPlan35(1),used=[plan.cache,plan.west,plan.east,branchGate37(branches37[0],1)].filter(Boolean),out=[];
 for(const s of suppliesSpec40){
  let p=null;
  for(let r=0;r<=100&&!p;r+=10)for(let i=0;i<(r?16:1)&&!p;i++){
   const a=i*Math.PI/8,x=Math.round(s.anchor[0]+r*Math.cos(a)),y=Math.round(s.anchor[1]+r*Math.sin(a));
   if(solidAt(x,y,1,8)||used.some(q=>Math.hypot(q.x-x,q.y-y)<36)||!pathTo(35,145,x,y,1).length)continue;
   p={...s,x,y}
  }
  if(p){out.push(p);used.push(p)}
 }
 return supplyCache40=out
}
function bandits40(){
 const used=[worldPlan35(1).cache,...supplies40()].filter(Boolean),out=[];
 for(const [i,anchor] of [[0,[385,145]],[1,[390,240]]]){
  let p=null;
  for(let r=0;r<=64&&!p;r+=8)for(let j=0;j<(r?16:1)&&!p;j++){
   const a=j*Math.PI/8,x=Math.round(anchor[0]+r*Math.cos(a)),y=Math.round(anchor[1]+r*Math.sin(a));
   if(x<300||solidAt(x,y,1,8)||[...used,...out].some(q=>Math.hypot(q.x-x,q.y-y)<65)||!pathTo(35,145,x,y,1).length)continue;
   p={x,y,hp:i?5:3,max:i?5:3,cd:0,type:i?'guard':'scout',wild40:true,alert40:false,wind:0,angle:0,homeX40:x,homeY40:y}
  }
  if(p)out.push(p)
 }
 return out
}
function activeBandit40(f){
 if(!f.wild40)return true;
 const dist=Math.hypot(hero.x-f.x,hero.y-f.y);
 if(f.alert40){if(dist>185&&!(f.wind>0)){f.alert40=false;f.route=[];f.routeWait=0;return false}return true}
 if(dist<=52&&clearLine(f.x,f.y,hero.x,hero.y)){f.alert40=true;return true}
 return false
}
const newBefore40=startWorld35;
startWorld35=function(i){
 if(!Number.isInteger(i)||i<0||i>=saves.length||saves[i])return false;
 const p=worldPlan35(1);if(!p.cache||!p.east||!p.west||supplies40().length!==2)return false;
 const w={v:1,regions:{},cacheTaken:false,beginning40:1,taken40:{},rations40:0};
 saves[i]={x:35,y:145,hp:100,level:1,gold:0,kills:0,stage:1,talent:0,bag:[],weapon:-1,xp:0,foes:bandits40(),world35:w};
 start(i);return true
};
function rationCount40(){const n=world35()?.rations40;return Number.isInteger(n)?Math.max(0,Math.min(99,n)):0}
const actionBefore40=action35,interactBefore40=interact35;
action35=function(){
 const a=actionBefore40();if(a)return a;
 if(!playing||!beginning40()||hero.stage!==1||road36())return null;
 const w=world35(),p=supplies40().find(q=>!w.taken40?.[q.id]&&Math.hypot(q.x-hero.x,q.y-hero.y)<=16&&clearLine(hero.x,hero.y,q.x,q.y));
 return p?{kind:'supply40',p,label:p.name}:null
};
interact35=function(){
 const a=action35();if(a?.kind!=='supply40')return interactBefore40();
 if(attackWind>0||dodgeTime>0||parry32.window>0||foes.some(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<25&&clearLine(f.x,f.y,hero.x,hero.y)))return false;
 const w=world35();w.taken40??={};if(w.taken40[a.p.id])return false;
 w.taken40[a.p.id]=true;w.rations40=rationCount40()+a.p.ration;hero.gold+=a.p.gold;save();sound(540);return true
};
const damageBefore40=damageFoe;
damageFoe=function(f,damage){if(f?.wild40&&f.hp>0&&damage>0)f.alert40=true;return damageBefore40(f,damage)};
function useRation40(){
 if(!beginning40()||playing||!inventoryOpen19||rationCount40()<1||hero.hp>=100||hero.hp<=0)return false;
 world35().rations40=rationCount40()-1;hero.hp=Math.min(100,hero.hp+25);save();sound(540);inventory19('gear');return true
}
const invBefore40=inventory19;
inventory19=function(tab='gear'){
 const ret=invBefore40(tab);if(!beginning40()||!inventoryOpen19||tab!=='gear')return ret;
 const el=$('#menu .hc19-gearstats');if(!el)return ret;
 el.insertAdjacentHTML('afterend','<article class="hc19-weapon"><div class="hc19-emblem" style="color:#bca17b">'+icon19('heart')+'</div><div><h3>Дорожные припасы · '+rationCount40()+'</h3><p>Восстанавливают 25 здоровья</p></div><button class="hc19-secondary" '+(rationCount40()>0&&hero.hp<100?'':'disabled')+' onclick="useRation40()">Использовать</button></article>');return ret
};
armor21.wanderer={...armor21.citizen,cloth:'#68604a',trim:'#a38b62'};
const artBefore40=combatArt;
combatArt=function(){
 artBefore40();if(!playing||!beginning40()||hero.stage!==1||road36())return;
 const w=world35();g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const p of supplies40())if(!w.taken40?.[p.id]){
  const {x,y}=p;rect(x-5,y,11,3,'#3b4130');
  if(p.id==='food'){poly([[x-5,y],[x-6,y-5],[x-2,y-10],[x+3,y-9],[x+6,y-4],[x+5,y+1]],'#483c2b');poly([[x-4,y],[x-5,y-5],[x-2,y-8],[x+3,y-7],[x+5,y-4],[x+4,y]],'#ad956c');rect(x-2,y-9,4,2,'#d4ba87');rect(x-3,y-4,1,3,'#d0b784')}
  else{poly([[x-5,y],[x-5,y-5],[x-2,y-8],[x+3,y-8],[x+5,y-4],[x+4,y]],'#75543c');rect(x-2,y-8,5,2,'#c2a16a');rect(x-2,y-3,3,2,'#dfc88f')}
 }
 }finally{g.restore()}
};
const hudBefore40=updateHUD;
updateHUD=function(){
 hudBefore40();if(!playing||!beginning40()||hero.stage!==1||road36()||!refs22)return;
 const n=refs22.nodes,w=world35();
 text22(n.objective,w.cacheTaken?'Исследуйте деревню':'Найдите меч');
 text22(n.count,w.cacheTaken?'Припасы '+rationCount40():Math.round(Math.hypot(hero.x-worldPlan35(1).cache.x,hero.y-worldPlan35(1).cache.y))+' ед.');
 meter22(n.progress,([w.cacheTaken,...supplies40().map(p=>!!w.taken40?.[p.id])].filter(Boolean).length/3)*100)
};
