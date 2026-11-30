
/* 0.24 — Oaths of the Ash. Opt-in specialization, bounded combat resource, no legacy stat mutation. */
const oaths24={
 iron:{name:'Железная клятва',icon:'crown',role:'Контратака',gate:2,cost:80,description:'Переживите вражескую атаку уклонением. Следующий удар наносит на 4 больше урона первой цели.',trigger:'Уклонение от попадания',charge:'Контрудар'},
 ash:{name:'Клятва пепла',icon:'sword',role:'Агрессия',gate:3,cost:110,description:'Три успешных удара заряжают следующий удар: +3 урона первой цели и 5 здоровья.',trigger:'Три успешных удара',charge:'Пламя'},
 way:{name:'Клятва пути',icon:'boot',role:'Мобильность',gate:2,cost:80,description:'Победа над врагом восстанавливает 0,6 с уклонения. После победы здоровье восстанавливается на 3.',trigger:'Победа над врагом',charge:'Свободный шаг'}
};
function oathData24(h=hero){
 const raw=h?.oaths24||{},owned=Object.keys(oaths24).filter(id=>raw.owned?.includes?.(id)&&typeof raw.owned!=='string');
 return {owned,active:owned.includes(raw.active)?raw.active:null};
}
function oath24(){return oathData24().active}
let oathOpen24=false,chargeState24={iron:false,ash:0},swing24=null;
function resetOath24(){chargeState24={iron:false,ash:0};swing24=null}
function quoteOath24(id,h=hero){
 const def=oaths24[id],d=oathData24(h);if(!def||!h)return {ok:false};
 const owned=d.owned.includes(id);
 return {owned,active:d.active===id,ok:owned||h.stage>=def.gate&&Number.isFinite(h.gold)&&h.gold>=def.cost,cost:owned?0:def.cost};
}
function selectOath24(id){
 if(!hero||playing||!inventoryOpen19||!oathOpen24)return false;
 const q=quoteOath24(id);if(!q.ok)return false;
 const d=oathData24();if(!q.owned){d.owned.push(id);hero.gold-=q.cost}
 d.active=d.active===id?null:id;hero.oaths24=d;resetOath24();save();sound(660);inventory19('oaths');return true;
}
const startBefore24=start,advanceBefore24=advance,homeBefore24=home,panelBefore24=panel,resumeBefore24=resume,invBefore24=inventory19;
start=function(i){resetOath24();oathOpen24=false;return startBefore24(i)};
advance=function(){resetOath24();return advanceBefore24()};
home=function(){oathOpen24=false;return homeBefore24()};
panel=function(title,html){oathOpen24=false;return panelBefore24(title,html)};
resume=function(){oathOpen24=false;return resumeBefore24()};
function oathCard24(id){
 const d=oaths24[id],q=quoteOath24(id);
 const action=q.active?'Снять клятву':q.owned?'Принять клятву':hero.stage<d.gate?'Область '+d.gate:hero.gold<d.cost?'Недостаточно монет':'Открыть · '+d.cost+' мон.';
 return '<article class="hc24-oath '+(q.active?'is-active':'')+'"><div class="hc24-oathhead"><div class="hc19-emblem">'+icon19(d.icon)+'</div><div><small>'+d.role+'</small><h3>'+d.name+'</h3></div>'+(q.active?'<span class="hc24-equipped">Активна</span>':'')+'</div><p>'+d.description+'</p><div class="hc24-trigger"><small>Условие</small><b>'+d.trigger+'</b></div><button class="hc19-purchase" '+(q.ok?'':'disabled')+' onclick="selectOath24(\''+id+'\')">'+action+'</button></article>';
}
inventory19=function(tab='gear'){
 if(!hero||(!playing&&!inventoryOpen19))return;
 invBefore24(tab==='oaths'?'gear':tab);
 if(!inventoryOpen19)return;
 const tabs=$('#menu .hc19-tabs');if(!tabs)return;
 tabs.insertAdjacentHTML('beforeend','<button aria-pressed="'+(tab==='oaths')+'" onclick="inventory19(\'oaths\')">Клятвы</button>');
 if(tab!=='oaths'){oathOpen24=false;return}
 tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===2)));
 const pane=$('#menu .panel');
 while(tabs.nextElementSibling)tabs.nextElementSibling.remove();
 tabs.insertAdjacentHTML('afterend','<p class="hc24-intro">Одна клятва действует одновременно. Открытые клятвы сохраняются в хронике, смена бесплатна. Боевой заряд сбрасывается при смене, смерти и начале области.</p><div class="hc24-oathlist">'+Object.keys(oaths24).map(oathCard24).join('')+'</div>');
 oathOpen24=true;forgeOpen19=false;
};
function ironTrigger24(){if(oath24()==='iron'&&!chargeState24.iron){chargeState24.iron=true;fx.push({x:hero.x,y:hero.y,t:.45,kind:'oath24',oath:'iron'});sound(540)}}
const stepBefore24=combatStep;
combatStep=function(dt){
 if(oath24()==='iron'&&dodgeTime>0){
  // Read the exact imminent hit geometry; no charge for ordinary movement or wall-blocked attacks.
  for(const f of foes){if(f.hp<=0)continue;
   if(f.elite23){if(f.eState23==='wind'&&f.eTimer23<=dt&&hitZone23(f,hero.x,hero.y,f.ePattern23||pattern23(f))&&clearLine(f.x,f.y,hero.x,hero.y)){ironTrigger24();break}}
   else if(f.wind>0&&f.wind<=dt){const dx=hero.x-f.x,dy=hero.y-f.y,d=Math.hypot(dx,dy);if(d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&clearLine(f.x,f.y,hero.x,hero.y)){ironTrigger24();break}}
  }
 }
 return stepBefore24(dt);
};
const swingBefore24=swing,damageBefore24=damageFoe;
swing=function(){
 const mode=oath24();if(!mode)return swingBefore24();
 const current={mode,hit:false,used:false,primed:mode==='iron'?chargeState24.iron:mode==='ash'?chargeState24.ash>=3:false};
 swing24=current;
 try{swingBefore24()}finally{
  swing24=null;
  if(mode==='ash'&&current.hit&&!current.used)chargeState24.ash=Math.min(3,chargeState24.ash+1);
 }
};
damageFoe=function(f,damage){
 if(!f||f.hp<=0)return;
 const before=f.hp,ctx=swing24,mode=oath24();
 const empower=ctx&&ctx.primed&&!ctx.used&&(ctx.mode==='iron'||ctx.mode==='ash');
 damageBefore24(f,damage+(empower?(ctx.mode==='iron'?4:3):0));
 if(f.hp<before&&ctx){ctx.hit=true;if(empower){ctx.used=true;if(ctx.mode==='iron')chargeState24.iron=false;else{chargeState24.ash=0;hero.hp=Math.min(100,hero.hp+5)}fx.push({x:f.x,y:f.y,t:.45,kind:'oath24',oath:ctx.mode})}}
 if(before>0&&f.hp===0&&mode==='way'){dodgeCD=Math.max(0,dodgeCD-.6);hero.hp=Math.min(100,hero.hp+3);fx.push({x:hero.x,y:hero.y,t:.45,kind:'oath24',oath:'way'});save()}
};
const tickBefore24=battleTick;
battleTick=function(dt){
 tickBefore24(dt);
 if(!playing&&hero?.hp===100&&foes.some(f=>f.hp>0))resetOath24();
};
let oathHUD24=null;
const hudBefore24=updateHUD,combatArtBefore24=combatArt;
updateHUD=function(){
 hudBefore24();if(!hero||!refs22)return;
 if(!oathHUD24){const e=document.createElement('div');e.className='hc24-status';e.hidden=true;e.innerHTML='<span class="hc24-statusname"></span><span class="hc24-statusvalue"></span>';refs22.stats.appendChild(e);oathHUD24={e,n:e.firstElementChild,v:e.lastElementChild}}
 const m=oath24(),h=oathHUD24;h.e.hidden=!m;if(!m)return;
 text22(h.n,oaths24[m].charge);
 text22(h.v,m==='iron'?(chargeState24.iron?'Готов':'Ожидание'):m==='ash'?(chargeState24.ash>=3?'Готов':chargeState24.ash+' / 3'):'Пассивно');
 h.e.classList.toggle('is-ready',m==='iron'?chargeState24.iron:m==='ash'?chargeState24.ash>=3:false);
};
combatArt=function(){
 combatArtBefore24();if(!playing)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
  for(const e of fx)if(e.kind==='oath24'){
   const p=clamp21(e.t/.45),color=e.oath==='iron'?'#e1d5ac':e.oath==='ash'?'#d7a06b':'#b6cf99';
   g.globalAlpha=p;for(let i=0;i<(motion21()?8:4);i++){const a=i*Math.PI/4,r=6+14*(1-p);rect(e.x+Math.cos(a)*r,e.y-11+Math.sin(a)*r,2,2,color)}
  }
 }finally{g.restore()}
};
