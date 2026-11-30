/* 0.32 Blade & Resolve */
const spec32={window:.24,cd:2.2,charge:2.5,bonus:3};
let parry32={window:0,cd:0,charge:0,face:0},counter32=null;
function reset32(){parry32={window:0,cd:0,charge:0,face:0};counter32=null}
function ready32(){return playing&&hero.hp>0&&parry32.cd<=0&&cool<=0&&attackWind<=0&&dodgeTime<=0}
function activateParry32(){
 if(!ready32())return false;
 const f=foes.filter(f=>f.hp>0&&(f.wind>0||f.eState23==='wind')&&Math.hypot(f.x-hero.x,f.y-hero.y)<=60&&clearLine(hero.x,hero.y,f.x,f.y)).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
 parry32.face=f?Math.atan2(f.y-hero.y,f.x-hero.x):facing;
 parry32.window=spec32.window;parry32.cd=spec32.cd;parry32.charge=0;sound(190);return true
}
function parryImpact32(f){
 if(!playing||hero.hp<=0||parry32.window<=0||f.hp<=0||Math.cos(Math.atan2(f.y-hero.y,f.x-hero.x)-parry32.face)<.5)return false;
 parry32.window=0;parry32.charge=spec32.charge;fx.push({x:hero.x,y:hero.y,t:.38,kind:'parry32',a:parry32.face});sound(390);return true
}
const combatBefore32=combatStep,attackBefore32=attack,dodgeBefore32=dodge,swingBefore32=swing,damageBefore32=damageFoe;
combatStep=function(dt){for(const k of ['window','cd','charge'])parry32[k]=Math.max(0,parry32[k]-Math.max(0,dt));return combatBefore32(dt)};
attack=function(){if(!parry32.window)return attackBefore32()};
dodge=function(){if(!parry32.window)return dodgeBefore32()};
swing=function(){const old=counter32;counter32={armed:parry32.charge>0,used:false};try{return swingBefore32()}finally{counter32=old}};
damageFoe=function(f,damage){
 const armed=counter32?.armed&&!counter32.used&&f?.hp>0,old=f?.hp;
 damageBefore32(f,damage+(armed?spec32.bonus:0));
 if(armed&&f.hp<old){counter32.used=true;parry32.charge=0;fx.push({x:f.x,y:f.y,t:.36,kind:'counter32',a:attackFacing});sound(390)}
};
const startBefore32=start,advanceBefore32=advance,homeBefore32=home,invBefore32=inventory19,tickBefore32=battleTick;
start=function(i){reset32();return startBefore32(i)};
advance=function(){reset32();return advanceBefore32()};
home=function(){reset32();return homeBefore32()};
inventory19=function(tab){if(playing){parry32.window=0;parry32.charge=0}return invBefore32(tab)};
battleTick=function(dt){tickBefore32(dt);if(!playing){parry32.window=0;parry32.charge=0}};
const keyBefore32=onkeydown;
onkeydown=function(e){if(playing&&e.code==='KeyQ'){e.preventDefault();if(!e.repeat)activateParry32();return}return keyBefore32(e)};
const hudBefore32=updateHUD;
updateHUD=function(){
 hudBefore32();if(!hero||!refs22)return;const b=$('#parry32');if(!b)return;
 const guard=parry32.window>0,charged=parry32.charge>0;
 b.disabled=!ready32();b.classList.toggle('hc32-guard',guard);b.classList.toggle('hc32-counter',charged);
 text22(b.querySelector('span'),guard?'Защита':charged?'Ответ':parry32.cd>0?parry32.cd.toFixed(1)+' с':'Парир.');
 attr22(b,'aria-label',guard?'Парирование активно':charged?'Контрудар готов':parry32.cd>0?'Парирование, восстановление':'Парирование');
 charge22(b,guard?parry32.window/spec32.window:charged?parry32.charge/spec32.charge:1-parry32.cd/spec32.cd);
 if(guard){refs22.evade.disabled=true;attr22(refs22.strike,'aria-disabled',true);charge22(refs22.strike,0)}
 refs22.strike.classList.toggle('hc32-counter',charged)
};
const artBefore32=combatArt;
combatArt=function(){
 artBefore32();if(!playing||(!parry32.window&&!parry32.charge&&!fx.some(e=>e.kind==='parry32'||e.kind==='counter32')))return;
 g.save();try{
  g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
  if(parry32.window>0){for(let j=0;j<9;j++){let a=parry32.face-1.05+j*.2625;rect(hero.x+Math.cos(a)*12-1,hero.y+Math.sin(a)*8-9,2,2,'#c7d6c9')}
   rect(hero.x-5,hero.y-34,10,2,'#303b34');rect(hero.x-5,hero.y-34,10*parry32.window/spec32.window,2,'#cfdfce')}
  if(parry32.charge>0){rect(hero.x-4,hero.y-33,8,2,'#dbc080');rect(hero.x-2,hero.y-35,4,1,'#f4e2aa')}
  for(const e of fx){if(e.kind!=='parry32'&&e.kind!=='counter32')continue;
   const p=1-e.t/(e.kind==='parry32'?.38:.36),m=motion21()?p:.35;g.globalAlpha=Math.max(0,Math.min(1,1-p));
   for(let i=0;i<7;i++){const a=e.a+(i-3)*.32,x=e.x+Math.cos(a)*(6+17*m),y=e.y-11+Math.sin(a)*(5+13*m);rect(x,y,2,2,e.kind==='parry32'?'#d5e6d9':'#edd09a');if(i%2===0)rect(x-Math.cos(a)*3,y-Math.sin(a)*3,2,1,'#a89368')}
   if(p<.2){rect(e.x-4,e.y-12,9,1,'#f3e3c0');rect(e.x,e.y-16,1,9,'#f3e3c0')}
  }
 }finally{g.restore()}
};
