
/* 0.22 — Iron Ledger. Stable combat UI, no simulation changes. */
const glyph22={
 heart:'<path d="M12 20 4 12C-1 6 6 2 12 8c6-6 13-2 8 4Z"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M12 6v12m-3-9 3-3 3 3m-6 6 3 3 3-3"/>',
 flag:'<path d="M5 22V3m0 1h14l-3 5 3 5H5"/>',
 sword:'<path d="m5 18 3 3m-1-5 3 3m-7 3 4-4M8 16 19 4l3-1-1 3-12 11m1-5 4 4"/>',
 dodge:'<path d="m8 4 8 8-8 8M3 8l4 4-4 4m12-9 5 5-5 5"/>',
 bag:'<path d="M8 6V3h8v3m-11 1h14l2 14H3L5 7Zm0 5 7 3 7-3m-9 1h4v4h-4Z"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 arrow:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 helm:'<path d="M5 5 12 2l7 3v11l-7 6-7-6Zm2 5h10m-5 0v8"/>',
 check:'<path d="m5 12 4 4L19 6"/>'
};
function glyphIcon22(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+glyph22[k]+'</svg>'}
const names22=['Пепельная деревня','Торговый город','Дворянский квартал','Цитадель'];
let refs22=null;
function initHUD22(){
 const stats=$('#stats'),pad=$('#controls .pad'),strike=$('#controls .strike'),evade=$('#dodge'),bag=$('#controls .actions button:last-child'),pause=$('#hud>button');
 stats.innerHTML='<div class="hc22-top"><div class="hc22-seal">'+glyphIcon22('helm')+'<b data-hc22="level"></b></div><div class="hc22-region"><small data-hc22="chapter"></small><b data-hc22="region"></b></div><div class="hc22-gold">'+glyphIcon22('coin')+'<b data-hc22="gold"></b></div></div><div class="hc22-healthlabel">'+glyphIcon22('heart')+'<span>Здоровье</span><b data-hc22="hp"></b></div><div class="hc22-meter hc22-health" role="progressbar" aria-label="Здоровье" aria-valuemin="0" aria-valuemax="100" data-hc22="health"><i></i></div><div class="hc22-goal"><span data-hc22="objective"></span><b data-hc22="count"></b></div><div class="hc22-meter hc22-progress" role="progressbar" aria-label="Прогресс области" aria-valuemin="0" aria-valuemax="100" data-hc22="progress"><i></i></div>';
 const nodes=Object.fromEntries([...stats.querySelectorAll('[data-hc22]')].map(el=>[el.dataset.hc22,el]));
 for(const b of pad.querySelectorAll('button')){
  const k=b.dataset.key,rotation={ArrowUp:0,ArrowRight:90,ArrowDown:180,ArrowLeft:270}[k];
  b.innerHTML=glyphIcon22('arrow');b.firstElementChild.style.transform='rotate('+rotation+'deg)';
  b.setAttribute('aria-label',({ArrowUp:'Вверх',ArrowRight:'Вправо',ArrowDown:'Вниз',ArrowLeft:'Влево'})[k]);
 }
 strike.innerHTML=glyphIcon22('sword')+'<span>Удар</span><i class="hc22-charge"></i>';strike.setAttribute('aria-label','Удар');
 evade.innerHTML=glyphIcon22('dodge')+'<span>Уклонение</span><i class="hc22-charge"></i>';evade.setAttribute('aria-label','Уклонение');
 bag.innerHTML=glyphIcon22('bag')+'<span>Сумка</span>';bag.setAttribute('aria-label','Сумка');
 pause.innerHTML=glyphIcon22('pause');pause.setAttribute('aria-label','Пауза');
 refs22={stats,nodes,strike,evade,bag,pause};
 return refs22;
}
function text22(el,value){const s=String(value);if(el.textContent!==s)el.textContent=s}
function attr22(el,k,v){v=String(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v)}
function meter22(el,v){
 const p=Math.max(0,Math.min(100,Math.round(v)));
 attr22(el,'aria-valuenow',p);
 const w=p+'%';if(el.firstElementChild.style.width!==w)el.firstElementChild.style.width=w;
}
function charge22(el,p){
 const s=Math.max(0,Math.min(1,p)).toFixed(2);
 if(el.style.getPropertyValue('--charge22')!==s)el.style.setProperty('--charge22',s);
}
updateHUD=function(){
 if(!hero)return;
 const {nodes:n,stats,strike,evade}=refs22||initHUD22();
 const total=foes.length,alive=foes.reduce((count,f)=>count+(f.hp>0?1:0),0),remaining=drops.length;
 const hp=Math.max(0,Math.min(100,Math.round(hero.hp)));
 text22(n.level,hero.level);text22(n.chapter,'Область '+String(hero.stage).padStart(2,'0'));text22(n.region,names22[Math.min(4,Math.max(1,hero.stage))-1]);
 text22(n.gold,hero.gold);text22(n.hp,hp+' / 100');meter22(n.health,hp);
 stats.classList.toggle('hc22-critical',hp<=25);
 text22(n.objective,alive?'Осталось врагов':remaining?'Соберите добычу':'Область очищена');
 text22(n.count,alive?alive+' / '+total:remaining?remaining:'✓');
 meter22(n.progress,total?(total-alive)/total*100:100);
 const ready=dodgeCD<=0&&attackWind<=0,span=evade.querySelector('span');
 if(evade.disabled===ready)evade.disabled=!ready;
 text22(span,ready?'Уклонение':dodgeCD>0?Math.max(0,dodgeCD).toFixed(1)+' с':'Замах');
 attr22(evade,'aria-label',ready?'Уклонение':dodgeCD>0?'Уклонение, восстановление '+Math.max(0,dodgeCD).toFixed(1)+' секунды':'Уклонение недоступно во время замаха');
 const maxDodge=1.6-.2*rank19('stride');
 charge22(evade,ready?1:attackWind>0?0:1-dodgeCD/Math.max(.8,maxDodge));
 const maxAttack=[.46,.53,.67][hero.weapon]||.46;
 charge22(strike,attackWind>0||dodgeTime>0?0:cool>0?1-cool/maxAttack:1);
 strike.classList.toggle('hc22-wind',attackWind>0);
 attr22(strike,'aria-disabled',attackWind>0||cool>0||dodgeTime>0);
};
const invBefore22=inventory19;
function weaponIcon22(i){
 const blades=[
 '<path d="M6 19 18 5l3-2-1 4L8 20Z" fill="#a3aaa3" stroke="#d8d9c6"/><path d="m11 8 6 5" stroke="#cfb17a"/>',
 '<path d="M5 20 17 4l4-2-1 5L9 21Z" fill="#91aaa7" stroke="#e2e6d4"/><path d="m10 8 8 6" stroke="#e0c58c"/>',
 '<path d="M4 21 16 4l5-2-1 6L9 22Z" fill="#847599" stroke="#ded0e3"/><path d="m10 8 8 6" stroke="#d7b4db"/><path d="m10 17 3-4 3-4" stroke="#f2d6e8"/>'
 ];
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">'+blades[i]+'<path d="m4 16 5 5M4 22l4-4" stroke="#ad8e58" stroke-width="2"/></svg>';
}
inventory19=function(tab='gear'){
 invBefore22(tab);
 if(!inventoryOpen19||tab!=='gear')return;
 const ids=hero.bag.filter(i=>items[i]);[...document.querySelectorAll('.hc19-weapon .hc19-emblem')].forEach((el,k)=>{el.innerHTML=weaponIcon22(ids[k]);el.classList.add('hc22-item-art')});
};
