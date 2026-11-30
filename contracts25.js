
/* 0.25 — Ashen Roads. Optional, mutually exclusive area contracts with world-space goals.
   Core campaign remains clear foes + collect loot. No implicit state change in old saves. */
const roadSpec25={
 1:{name:'Забытые очаги',sites:['Деревенский очаг','Пограничный камень'],anchors:[[35,145],[214,140]],reward:35},
 2:{name:'Печати торгового города',sites:['Западные ворота','Городская площадь'],anchors:[[15,145],[214,145]],reward:50},
 3:{name:'Утраченные донесения',sites:['Северный дозор','Торговый тракт','Южный дозор'],anchors:[[214,-20],[364,141],[214,350]],reward:65},
 4:{name:'Печати цитадели',sites:['Западный дозор','Казначейский тракт','Восточный дозор'],anchors:[[15,145],[214,145],[470,145]],reward:80}
};
const siteCache25=new Map();
function roadPlan25(stage){
 const t=Math.min(4,Math.max(1,stage));if(siteCache25.has(t))return siteCache25.get(t);
 const d=roadSpec25[t],points=[];
 for(let i=0;i<d.anchors.length;i++){
  const [x,y]=d.anchors[i];let chosen=null;
  for(let r=0;r<=64&&!chosen;r+=8)for(let j=0;j<(r?16:1)&&!chosen;j++){
   const a=j*Math.PI/8,xx=Math.round(x+r*Math.cos(a)),yy=Math.round(y+r*Math.sin(a));
   if(solidAt(xx,yy,t,10)||points.some(p=>Math.hypot(p.x-xx,p.y-yy)<45))continue;
   if(Math.hypot(xx-35,yy-145)>=12&&!pathTo(35,145,xx,yy,t).length)continue;
   chosen={x:xx,y:yy,name:d.sites[i]};
  }
  if(chosen)points.push(chosen);
 }
 siteCache25.set(t,points);return points;
}
const clampInt25=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
function contract25(h=hero){
 const c=h?.contract25;if(!c||c.stage!==h.stage||!['road','hunt'].includes(c.id))return null;
 return c;
}
function goal25(c=contract25()){
 if(!c)return {done:0,need:0,complete:false};
 const need=c.id==='road'?roadPlan25(c.stage).length:clampInt25(c.need,5);
 const done=c.id==='road'?new Set((Array.isArray(c.visited)?c.visited:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<need)).size:clampInt25(c.kills,need);
 return {done,need,complete:need>0&&done>=need};
}
function huntTarget25(){
 const alive=foes.filter(f=>f.hp>0),k=['marshal','raider','sentinel'].find(id=>alive.some(f=>f.elite23===id));
 return k?{target:k,need:1,name:eliteSpec23[k].name}: {target:'any',need:Math.min(3,alive.length),name:'Вражеский дозор'};
}
function reward25(c){
 const t=Math.min(4,Math.max(1,c.stage));
 return c.id==='road'?roadSpec25[t].reward:25+15*t;
}
let contractOpen25=false,hold25={site:-1,time:0},contractHUD25=null;
function clearHold25(){hold25={site:-1,time:0}}
function nextSite25(c=contract25()){if(c?.id!=='road')return -1;const visited=Array.isArray(c.visited)?c.visited:[];return roadPlan25(c.stage).findIndex((_,i)=>!visited.includes(i))}
function acceptContract25(id){
 if(!hero||playing||!inventoryOpen19||!contractOpen25||contract25()||!['road','hunt'].includes(id)||!foes.some(f=>f.hp>0))return false;
 const hunt=huntTarget25();if(id==='road'&&!roadPlan25(hero.stage).length||id==='hunt'&&!hunt.need)return false;
 hero.contract25={stage:hero.stage,id,visited:[],kills:0,target:id==='hunt'?hunt.target:null,need:id==='hunt'?hunt.need:0,claimed:false};
 clearHold25();save();sound(540);inventory19('contracts');return true;
}
const invBefore25=inventory19,homeBefore25=home,panelBefore25=panel,startBefore25=start,resumeBefore25=resume,advanceBefore25=advance;
home=function(){contractOpen25=false;return homeBefore25()};
start=function(i){contractOpen25=false;clearHold25();return startBefore25(i)};
resume=function(){contractOpen25=false;clearHold25();return resumeBefore25()};
advance=function(){contractOpen25=false;clearHold25();return advanceBefore25()};
function settleContract25(){
 const c=contract25();if(!c||c.claimed||!goal25(c).complete||foes.some(f=>f.hp>0)||drops.length)return 0;
 const gold=reward25(c);c.claimed=true;hero.gold+=gold;save();return gold;
}
panel=function(title,html){
 contractOpen25=false;
 const c=contract25();
 if(title==='Падение'&&c&&!c.claimed){c.visited=[];c.kills=0;clearHold25();save()}
 if(title==='Поселение пало'&&hero&&!playing){
  const reward=settleContract25(),g=goal25(c);
  const summary='<div class="hc25-result"><div class="hc25-result-top">'+icon19('crown')+'<div><small>Область '+hero.stage+'</small><h3>'+area19(hero.stage)+'</h3></div></div><div class="hc25-summary"><div><small>Золото</small><b>'+num19(hero.gold)+'</b></div><div><small>Уровень</small><b>'+num19(hero.level)+'</b></div></div>'+(c?'<p class="'+(g.complete?'hc25-success':'')+'">Поручение: '+(g.complete?'выполнено · +'+reward25(c)+' мон.':g.done+' / '+g.need+' · не выполнено')+'</p>':'<p>Область очищена. Дополнительное поручение не было принято.</p>')+'</div>';
  html=summary+html;
 }
 return panelBefore25(title,html);
};
function contractCard25(id,c){
 const t=Math.min(4,Math.max(1,hero.stage)),spec=roadSpec25[t],hunt=huntTarget25(),active=c?.id===id,done=active?goal25(c):null;
 const title=id==='road'?spec.name:'Охота: '+(active&&c.target!=='any'?eliteSpec23[c.target]?.name||'Дозор':hunt.name);
 const text=id==='road'?'Последовательно посетите '+roadPlan25(hero.stage).length+' отмеченных точек. Оставайтесь рядом 1,2 с без врагов поблизости.':'Победите '+(active?c.need:hunt.need)+' отмеченную цель или бойца дозора.';
 const locked=!!c||!foes.some(f=>f.hp>0);
 const g=active?reward25(c):reward25({stage:hero.stage,id});
 const details=active?'<div class="hc25-track"><i style="width:'+Math.round(done.done/Math.max(1,done.need)*100)+'%"></i></div><small>'+done.done+' / '+done.need+' · '+(done.complete?'Готово к награде':'В процессе')+'</small>':'';
 return '<article class="hc25-card '+(active?'is-active':'')+'"><div class="hc25-head"><div class="hc19-emblem">'+icon19(id==='road'?'map':'sword')+'</div><div><small>'+(id==='road'?'Исследование':'Охота')+'</small><h3>'+title+'</h3></div><b class="hc25-reward">+'+g+' мон.</b></div><p>'+text+'</p>'+details+'<button class="hc19-purchase" '+(locked?'disabled':'')+' onclick="acceptContract25(\''+id+'\')">'+(active?'Принято':c?'Выбрано другое поручение':'Принять поручение')+'</button></article>';
}
inventory19=function(tab='gear'){
 if(!hero||(!playing&&!inventoryOpen19))return;
 invBefore25(tab==='contracts'?'gear':tab);
 if(!inventoryOpen19)return;
 const tabs=$('#menu .hc19-tabs');if(!tabs)return;
 tabs.insertAdjacentHTML('beforeend','<button aria-pressed="'+(tab==='contracts')+'" onclick="inventory19(\'contracts\')">Поручения</button>');
 if(tab!=='contracts'){contractOpen25=false;return}
 tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===3)));
 while(tabs.nextElementSibling)tabs.nextElementSibling.remove();
 const c=contract25();
 tabs.insertAdjacentHTML('afterend','<p class="hc25-intro">Выберите одно поручение области. Завершите поручение до полной зачистки. Награда выдаётся один раз после сбора добычи. Смерть сбрасывает ход поручения, но не выбор.</p><div class="hc25-list">'+contractCard25('road',c)+contractCard25('hunt',c)+'</div>');
 contractOpen25=true;forgeOpen19=false;oathOpen24=false;
};
const damageBefore25=damageFoe;
damageFoe=function(f,damage){
 const alive=f?.hp>0;damageBefore25(f,damage);
 const c=contract25();
 if(alive&&f.hp===0&&c?.id==='hunt'&&!c.claimed&&!goal25(c).complete&&(c.target==='any'||c.target===f.elite23)){
  c.kills=Math.min(c.need,(c.kills||0)+1);save();sound(540);
 }
};
function siteTick25(dt){
 const c=contract25();if(!playing||!c||c.id!=='road'||c.claimed||goal25(c).complete){clearHold25();return}
 const i=nextSite25(c),p=roadPlan25(c.stage)[i];if(!p){clearHold25();return}
 const nearby=Math.hypot(hero.x-p.x,hero.y-p.y)<=13&&!blocked(hero.x,hero.y)&&clearLine(hero.x,hero.y,p.x,p.y);
 const threatened=foes.some(f=>f.hp>0&&Math.hypot(f.x-p.x,f.y-p.y)<34&&clearLine(f.x,f.y,p.x,p.y));
 if(!nearby||threatened||dodgeTime>0){clearHold25();return}
 if(hold25.site!==i)hold25={site:i,time:0};
 hold25.time+=Math.max(0,Math.min(.1,dt));
 if(hold25.time>=1.2-1e-6){c.visited=[...new Set([...(Array.isArray(c.visited)?c.visited:[]),i])];clearHold25();fx.push({x:p.x,y:p.y,t:.45,kind:'oath24',oath:'way'});save();sound(660)}
}
const tickBefore25=battleTick;
battleTick=function(dt){tickBefore25(dt);if(playing&&hero.hp>0)siteTick25(dt)};
const hudBefore25=updateHUD,artBefore25=combatArt;
updateHUD=function(){
 hudBefore25();if(!hero||!refs22)return;
 if(!contractHUD25){const e=document.createElement('div');e.className='hc25-status';e.hidden=true;e.innerHTML='<span></span><b></b>';refs22.stats.appendChild(e);contractHUD25={e,n:e.firstElementChild,v:e.lastElementChild}}
 const c=contract25(),h=contractHUD25;h.e.hidden=!c;if(!c)return;
 const g=goal25(c),p=c.id==='road'?roadPlan25(c.stage)[nextSite25(c)]:null;
 text22(h.n,g.complete?'Поручение выполнено':p?p.name:'Охота');
 text22(h.v,g.complete?'✓':g.done+' / '+g.need+(p?' · '+Math.round(Math.hypot(hero.x-p.x,hero.y-p.y))+' ед.':''));
 h.e.classList.toggle('is-done',g.complete);
};
function mark25(x,y,progress,done){
 const color=done?'#91b884':'#dfc18b';g.save();try{
  g.globalAlpha=.8;poly([[x-8,y],[x,y-4],[x+8,y],[x,y+4]],'#363b2f');g.strokeStyle=color;g.lineWidth=1;g.beginPath();g.moveTo(x-8,y);g.lineTo(x,y-4);g.lineTo(x+8,y);g.lineTo(x,y+4);g.closePath();g.stroke();
  rect(x-2,y-11,4,8,'#535342');rect(x-3,y-13,6,3,color);
  if(!done&&progress>0){rect(x-9,y-17,18,2,'#35382d');rect(x-9,y-17,18*progress,2,color)}
 }finally{g.restore()}
}
combatArt=function(){
 artBefore25();const c=contract25();if(!playing||!c||c.claimed)return;
 g.save();try{
  const ox=Math.round(W/2-hero.x),oy=Math.round(H/2-hero.y);g.translate(ox,oy);
  if(c.id==='road'){
   const a=roadPlan25(c.stage),i=nextSite25(c),p=a[i];for(let j=0;j<a.length;j++)if(j===i||(Array.isArray(c.visited)&&c.visited.includes(j)))mark25(a[j].x,a[j].y,hold25.site===j?hold25.time/1.2:0,c.visited?.includes(j));
   if(p){const dx=p.x-hero.x,dy=p.y-hero.y,dist=Math.hypot(dx,dy);
    if(p.x+ox<14||p.x+ox>W-14||p.y+oy<14||p.y+oy>H-14){const a=Math.atan2(dy,dx),r=Math.min(29,dist),x=hero.x+Math.cos(a)*r,y=hero.y+Math.sin(a)*r;poly([[x+Math.cos(a)*6,y+Math.sin(a)*6],[x-Math.cos(a)*3-Math.sin(a)*3,y-Math.sin(a)*3+Math.cos(a)*3],[x-Math.cos(a)*3+Math.sin(a)*3,y-Math.sin(a)*3-Math.cos(a)*3]],'#e2c68f')}
   }
  }else if(!goal25(c).complete){for(const f of foes)if(f.hp>0&&(c.target==='any'||f.elite23===c.target)){const y=f.y-(f.elite23==='marshal'?60:45);poly([[f.x,y-3],[f.x+3,y],[f.x,y+3],[f.x-3,y]],'#dec28e')}}
 }finally{g.restore()}
};
