/* 0.46 — Cloth to steel: independent equipment slots and defense. */
const gearSpec46={
 leather:{name:'Кожаный жилет',slot:'body',def:15,cost:18,desc:'Прошитая кожа'},
 mail:{name:'Кольчуга',slot:'body',def:30,cost:65,desc:'Стальные кольца'},
 helmet:{name:'Железный шлем',slot:'head',def:10,cost:30,desc:'Открытый шлем'},
 amulet:{name:'Медный амулет',slot:'charm',def:5,cost:15,desc:'Дорожный оберег'}
};
function gear46(h=hero){return beginning40(h)?h.gear46:null}
function initGear46(){if(!beginning40())return null;hero.gear46??={v:1,owned:[],body:null,head:null,charm:null};return hero.gear46}
function defense46(h=hero){const e=gear46(h);return e?Math.min(45,['body','head','charm'].reduce((n,k)=>n+(gearSpec46[e[k]]?.def||0),0)):0}
function hurtAmount46(n){return Math.max(1,Math.round(n*(1-defense46()/100)))}
function grantGear46(id){const e=initGear46();if(!e||!gearSpec46[id]||e.owned.includes(id))return false;e.owned.push(id);save();return true}
function equipGear46(id){
 const e=gear46(),s=gearSpec46[id];if(!e||!s||playing||!inventoryOpen19||!e.owned.includes(id))return false;
 e[s.slot]=e[s.slot]===id?null:id;save();inventory19('gear');return true
}
function merchantNear46(){
 if(!beginning40()||hero.stage!==1||road36()||room41()||law43()?.bounty)return false;
 const p=residentsPlan42().find(p=>p.id==='keeper'),v=p&&residentPose42(p);
 return v?.place==='settlement:1'&&Math.hypot(v.x-hero.x,v.y-hero.y)<=24&&clearLine(hero.x,hero.y,v.x,v.y)
}
let shop46=false;
function buyGear46(id){
 const e=gear46(),s=gearSpec46[id];if(!e||!s||playing||!inventoryOpen19||!shop46||!merchantNear46()||e.owned.includes(id)||hero.gold<s.cost)return false;
 hero.gold-=s.cost;e.owned.push(id);save();sound(540);inventory19('gear');return true
}
const startBefore46=start,damageBefore46=damageFoe,interactBefore46=interact35,invBefore46=inventory19,resumeBefore46=resume;
start=function(i){shop46=false;const ret=startBefore46(i);if(!saveStatus45.locked&&initGear46())save();return ret};
resume=function(){shop46=false;return resumeBefore46()};
damageFoe=function(f,n){
 const alive=f?.hp>0;damageBefore46(f,n);
 if(alive&&f.hp===0&&beginning40()&&f.wild40)grantGear46(f.type==='scout'?'leather':'helmet')
};
interact35=function(){
 const a=action35(),r=room41(),ok=interactBefore46();
 if(ok&&a?.kind==='chest41'&&r?.name==='Дорожный склад')grantGear46('amulet');
 return ok
};
function gearIcon46(id){
 const shapes={leather:'<path d="M8 4L4 7l2 13h12l2-13-4-3-4 5z"/><path d="M8 10l8 8M16 10l-8 8"/>',mail:'<path d="M8 4L4 7l2 13h12l2-13-4-3-4 4z"/><path d="M8 10h8M8 13h8M8 16h8"/>',helmet:'<path d="M4 15V9a8 8 0 0116 0v6l-4 4H8z"/><path d="M5 12h14M12 12v7"/>',amulet:'<path d="M6 3l6 9 6-9M12 12l4 4-4 5-4-5z"/>'};
 return '<svg class="hc19-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+shapes[id]+'</svg>'
}
inventory19=function(tab='gear'){
 if(playing)shop46=!!merchantNear46();
 const ret=invBefore46(tab),e=gear46();
 if(!e||!inventoryOpen19||tab!=='gear')return ret;
 const target=$('#menu .hc19-gearstats');if(!target)return ret;
 const cards=Object.entries(gearSpec46).filter(([id])=>e.owned.includes(id)||shop46).map(([id,s])=>{
  const owned=e.owned.includes(id),on=e[s.slot]===id;
  return '<article class="hc19-weapon hc46-piece"><div class="hc19-emblem">'+gearIcon46(id)+'</div><div><h3>'+s.name+'</h3><p>'+s.desc+' · защита '+s.def+'%</p></div><button class="hc19-secondary" '+(!owned&&hero.gold<s.cost?'disabled':'')+' onclick="'+(owned?'equipGear46':'buyGear46')+'(\''+id+'\')">'+(owned?(on?'Снять':'Надеть'):s.cost+' мон.')+'</button></article>'
 }).join('');
 const slots=['body','head','charm'].map((k,i)=>'<div><small>'+['Корпус','Голова','Амулет'][i]+'</small><b>'+(e[k]?gearSpec46[e[k]].name:'Пусто')+'</b></div>').join('');
 target.insertAdjacentHTML('afterend','<section class="hc46-equipment"><div class="hc46-title"><b>Броня и обереги</b><span>'+defense46()+'% защиты</span></div><div class="hc46-slots">'+slots+'</div>'+(shop46?'<p>Товары кладовщика</p>':'')+(cards||'<p>Найдите броню или купите её у кладовщика.</p>')+'</section>');
 return ret
};
function actorType46(){return gear46()?'gear46':'wanderer'}
function playerPalette46(){
 const e=gear46();return e?.body==='mail'?{...armor21.wanderer,dark:'#414b48',mid:'#687672',light:'#a3ada2',edge:'#ced4bc',cloth:'#626657'}:e?.body==='leather'?{...armor21.wanderer,dark:'#4a392d',mid:'#846047',light:'#b49770',cloth:'#76543e'}:armor21.wanderer
}
const actorBefore46=actor;
actor=function(x,y,col,player,entity=null){
 if(!playing||!player||!gear46())return actorBefore46(x,y,col,player,entity);
 const v=pose21(true,null,x,y),p=fx.find(e=>e.kind==='punch35');
 g.save();try{g.translate(x,y);g.scale(.91,.94);g.translate(-x,-y);
 character21(x,y,'gear46',v.a,v.walk,p?'swing':v.phase,p?1-p.t/.18:v.p,hero.weapon,clock);
 if(p){const a=p.a;pixelLine08(x,y-12,x+Math.cos(a)*10,y-12+Math.sin(a)*5,'#8e7760',3);rect(x+Math.cos(a)*10-1,y-12+Math.sin(a)*5-1,3,3,'#c7aa89')}
 }finally{g.restore()}
};
bootChronicles45();
