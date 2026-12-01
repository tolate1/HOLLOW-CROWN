
/* 0.19 — Chronicle / Forge: optional, bounded RPG investments. */
const forge19=[
 {id:'edge',name:'Закалка клинка',icon:'sword',description:'Каждый ранг добавляет 1 к урону оружия.',cost:45,gate:1,max:3},
 {id:'stride',name:'Лёгкий шаг',icon:'boot',description:'Каждый ранг сокращает восстановление уклонения на 0,2 с.',cost:50,gate:2,max:3},
 {id:'vow',name:'Клятва крови',icon:'heart',description:'Каждый ранг восстанавливает 2 здоровья за поверженного врага.',cost:60,gate:2,max:3}
];
function rank19(id,h=hero){const n=h?.forge19?.[id];return Number.isInteger(n)?Math.max(0,Math.min(3,n)):0}
function quote19(id,h=hero){
 const def=forge19.find(d=>d.id===id);if(!def||!h)return {ok:false,reason:'Недоступно'};
 const rank=rank19(id,h),cost=def.cost*(rank+1),stage=h.stage??1;
 return {rank,cost,ok:rank<def.max&&stage>=def.gate&&Number.isFinite(h.gold)&&h.gold>=cost,reason:rank>=def.max?'Максимум':stage<def.gate?'Откроется в области '+def.gate:h.gold<cost?'Не хватает монет':'Улучшить'};
}
let forgeOpen19=false,inventoryOpen19=false;
function purchase19(id){
 if(!hero||playing||!forgeOpen19)return false;
 const q=quote19(id);if(!q.ok)return false;
 hero.forge19={edge:rank19('edge'),stride:rank19('stride'),vow:rank19('vow'),[id]:q.rank+1};
 hero.gold-=q.cost;save();sound(660);inventory19('forge');return true;
}
const damageBefore19=damageFoe,dodgeBefore19=dodge;
damageFoe=function(f,damage){
 const alive=f.hp>0;
 damageBefore19(f,damage+rank19('edge'));
 if(alive&&f.hp===0&&rank19('vow'))hero.hp=Math.min(100,hero.hp+2*rank19('vow'));
};
dodge=function(){
 const before=dodgeCD;dodgeBefore19();
 if(before<=0&&dodgeCD>0)dodgeCD=Math.max(.8,dodgeCD-.2*rank19('stride'));
};
const paths19={
 sword:'<path d="M19 3 21 2l1 3-12 13-4-4L19 3Z"/><path d="m4 12 8 8M7 17l-5 5m0-3 3 3"/>',
 boot:'<path d="M8 3h8l-1 10 5 3v5H3v-5l5-3V3Z"/><path d="M3 18h17M8 7h7"/>',
 heart:'<path d="M12 21 3 12C-2 5 7 1 12 7c5-6 14-2 9 5l-9 9Z"/><path d="m4 12 5 0 2-4 3 7 2-3h4"/>',
 crown:'<path d="m3 6 5 5 4-8 4 8 5-5-2 13H5L3 6Z"/><path d="M5 16h14"/>',
 book:'<path d="M4 4h7l1 2 1-2h7v15h-7l-1 2-1-2H4V4Z"/><path d="M12 6v13M7 8h2m6 0h2M7 12h2m6 0h2"/>',
 gear:'<path d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1 1-3Z"/><circle cx="12" cy="12" r="3"/>',
 map:'<path d="m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3V5ZM8 2v17M16 5v17"/>',
 exit:'<path d="M13 3H4v18h9m-3-9h12m-5-5 5 5-5 5"/>'
};
function icon19(id){return '<svg class="hc19-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths19[id]||paths19.crown)+'</svg>'}
const names19=['','Пепельная деревня','Торговый город','Дворянский квартал','Цитадель'];
function area19(n){return names19[Math.min(4,Math.max(1,n||1))]}
function num19(n){return Math.max(0,Math.floor(Number(n)||0)).toLocaleString('ru-RU')}
const homeBefore19=home,panelBefore19=panel,resumeBefore19=resume,startBefore19=start;
function nav19(){return [['sword','Играть','slots()'],['crown','Профиль','profile()'],['gear','Настройки','options()'],['map','Атлас мира','artLab()'],['exit','Выход','exitGame()']].map(([i,n,action])=>'<button onclick="'+action+'">'+icon19(i)+'<span>'+n+'</span><i aria-hidden="true">›</i></button>').join('')}
home=function(){
 forgeOpen19=false;inventoryOpen19=false;homeBefore19();const m=$('#menu');m.className='hc19-home';
 m.innerHTML='<div class="hc19-brand"><div class="hc19-crest">'+icon19('crown')+'</div><div class="eyebrow">Пепел королевств</div></div><h1>HOLLOW<br>CROWN</h1><div class="hc19-rule"></div><p class="sub">Ни одна корона не вечна.</p><nav>'+nav19()+'</nav>';
};
panel=function(title,html){
 forgeOpen19=false;inventoryOpen19=false;panelBefore19(title,html);$('#menu').className='hc19-screen';
};
start=function(i){forgeOpen19=false;inventoryOpen19=false;startBefore19(i)};
resume=function(){forgeOpen19=false;inventoryOpen19=false;resumeBefore19()};
slots=function(){
 panel('Хроники',saves.map((s,i)=>'<article class="hc19-slot"><div class="hc19-slothead"><div class="hc19-emblem">'+icon19(s?'crown':'book')+'</div><div><small>Хроника 0'+(i+1)+'</small><h3>'+(s?'Проклятый рыцарь':'Новый поход')+'</h3></div></div><p>'+(s?area19(s.stage)+' · уровень '+num19(s.level)+' · '+num19(s.gold)+' монет':'Начните историю с пепельной деревни.')+'</p><div class="hc19-row"><button class="primary" onclick="start('+i+')">'+(s?'Продолжить':'Начать')+'</button>'+(s?'<button class="hc19-secondary" aria-label="Удалить" onclick="removeSave('+i+')">Удалить</button>':'')+'</div></article>').join(''));
};
profile=function(){
 const active=saves.filter(Boolean);
 panel('Профиль','<div class="hc19-profile"><div class="hc19-emblem">'+icon19('crown')+'</div><h3>Проклятый рыцарь</h3><p>Летопись ваших походов</p></div><div class="hc19-metrics"><div><small>Хроники</small><b>'+active.length+' / 3</b></div><div><small>Побеждено</small><b>'+num19(active.reduce((n,s)=>n+(s.kills||0),0))+'</b></div><div><small>Уровень</small><b>'+Math.max(0,...active.map(s=>s.level||0))+'</b></div><div><small>Область</small><b>'+Math.max(0,...active.map(s=>s.stage||1))+'</b></div></div>');
};
options=function(){
 panel('Настройки','<section class="hc19-setting"><label for="volume19">Громкость <output id="vol19">'+settings.volume+'%</output></label><input id="volume19" aria-label="Громкость" type="range" min="0" max="100" value="'+settings.volume+'" oninput="settings.volume=+this.value;document.getElementById(\'vol19\').value=this.value+\'%\';persistHC(\'hc.settings\',settings)" onchange="sound()"><p>Громкость всех игровых звуков.</p></section><section class="hc19-setting"><label class="hc19-switchrow" for="motion19"><span>Движение фона</span><input id="motion19" aria-label="Движение фона" type="checkbox" '+(settings.motion?'checked':'')+' onchange="settings.motion=this.checked;persistHC(\'hc.settings\',settings)"></label><p>Анимация окружения и дополнительные движения.</p></section>');
};
function inventory19(tab='gear'){
 if(!hero||(!playing&&!inventoryOpen19))return;
 if(playing){save();playing=false;keys={};document.body.classList.remove('play')}
 const rank=rank19('edge'),damage=items[hero.weapon].power+(hero.talent||0)+rank;
 let content='<div class="hc19-invhead"><div><small>Уровень '+num19(hero.level)+'</small><h3>'+area19(hero.stage)+'</h3></div><div class="hc19-gold"><small>Монеты</small><b>'+num19(hero.gold)+'</b></div></div><div class="hc19-tabs"><button aria-pressed="'+(tab==='gear')+'" onclick="inventory19(\'gear\')">Снаряжение</button><button aria-pressed="'+(tab==='forge')+'" onclick="inventory19(\'forge\')">Кузница</button></div>';
 if(tab==='forge'){
  content+='<p class="hc19-intro">Вкладывайте добычу в постоянные улучшения этой хроники.</p>'+forge19.map(d=>{const q=quote19(d.id);return '<article class="hc19-upgrade"><div class="hc19-itemhead"><div class="hc19-emblem">'+icon19(d.icon)+'</div><div><h3>'+d.name+'</h3><div class="hc19-ranks" aria-label="Ранг '+q.rank+' из 3">'+[1,2,3].map(n=>'<i class="'+(n<=q.rank?'on':'')+'"></i>').join('')+'</div></div></div><p>'+d.description+'</p><button class="hc19-purchase" '+(q.ok?'':'disabled')+' onclick="purchase19(\''+d.id+'\')"><span>'+q.reason+'</span>'+(q.rank<d.max?'<b>'+q.cost+' мон.</b>':'')+'</button></article>'}).join('');
 }else{
  content+='<div class="hc19-metrics hc19-gearstats"><div><small>Урон</small><b>'+damage+'</b></div><div><small>Уклонение</small><b>'+(1.6-.2*rank19('stride')).toFixed(1)+' с</b></div><div><small>Лечение за победу</small><b>'+2*rank19('vow')+'</b></div></div>'+hero.bag.filter(i=>items[i]).map(i=>'<article class="hc19-weapon"><div class="hc19-emblem" style="color:'+items[i].color+'">'+icon19('sword')+'</div><div><h3>'+items[i].name+'</h3><p>Урон '+(items[i].power+(hero.talent||0)+rank)+' · дальность '+[29,33,38][i]+'</p></div><button class="hc19-secondary" '+(hero.weapon===i?'disabled':'')+' onclick="equip('+i+')">'+(hero.weapon===i?'Надето':'Надеть')+'</button></article>').join('');
 }
 panel('Снаряжение',content+'<button class="primary hc19-return" onclick="resume()">Вернуться в бой</button>');
 const back=$('#menu .back');if(back){back.onclick=resume;back.textContent='‹ Назад в бой'}
 inventoryOpen19=true;forgeOpen19=tab==='forge';
}
inventory=function(){if(playing)inventory19()};
equip=function(i){if(playing||!inventoryOpen19||!hero||!hero.bag.includes(i)||!items[i])return;hero.weapon=i;save();inventory19('gear')};
