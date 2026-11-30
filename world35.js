/* 0.35 — Wanderer: persistent, freely traversable region graph and weapon discovery. */
const worldNames35=['','Пепельная деревня','Торговый город','Дворянский квартал','Цитадель'];
const worldPlanCache35=new Map();
items[-1]={name:'Без оружия',power:1,color:'#b8a78e'};
function world35(h=hero){return h?.world35?.v===1?h.world35:null}
function findPoint35(stage,x,y,pad=8){
 for(let r=0;r<=96;r+=8)for(let i=0;i<(r?16:1);i++){
  const a=i*Math.PI/8,xx=Math.round(x+r*Math.cos(a)),yy=Math.round(y+r*Math.sin(a));
  if(!solidAt(xx,yy,stage,pad)&&(Math.hypot(xx-35,yy-145)<12||pathTo(35,145,xx,yy,stage).length))return {x:xx,y:yy}
 }return null
}
function worldPlan35(stage){
 if(worldPlanCache35.has(stage))return worldPlanCache35.get(stage);
 const west=findPoint35(stage,15,145),east=findPoint35(stage,470,145);
 const houses=layout(stage).filter(h=>!h.wall&&h.y+h.h<140);
 let cache=null;
 if(stage===1)for(const h of houses){
  cache=findPoint35(stage,h.x+h.w/2,h.y+h.h+19,8);
  if(cache&&Math.hypot(cache.x-35,cache.y-145)<150)break;
  cache=null
 }
 if(stage===1&&!cache)cache=findPoint35(1,95,145);
 const p={west,east,cache};worldPlanCache35.set(stage,p);return p
}
function startWorld35(i){
 if(!Number.isInteger(i)||i<0||i>=saves.length||saves[i])return false;
 const p=worldPlan35(1);if(!p.cache||!p.east||!p.west)return false;
 saves[i]={x:35,y:145,hp:100,level:1,gold:0,kills:0,stage:1,talent:0,bag:[],weapon:-1,xp:0,world35:{v:1,regions:{},cacheTaken:false}};
 start(i);return true
}
function action35(){
 const w=world35();if(!playing||!w)return null;
 const p=worldPlan35(hero.stage),near=q=>q&&Math.hypot(hero.x-q.x,hero.y-q.y)<=16&&clearLine(hero.x,hero.y,q.x,q.y);
 if(hero.stage===1&&!w.cacheTaken&&near(p.cache))return {kind:'cache',p:p.cache,label:'Обыскать тайник'};
 if(hero.stage>1&&near(p.west))return {kind:'travel',p:p.west,target:hero.stage-1,label:'В '+worldNames35[hero.stage-1]};
 if(hero.stage<4&&near(p.east))return {kind:'travel',p:p.east,target:hero.stage+1,label:'В '+worldNames35[hero.stage+1]};
 return null
}
function interact35(){
 const w=world35(),a=action35();if(!w||!a||attackWind>0||dodgeTime>0||parry32.window>0)return false;
 if(foes.some(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<25&&clearLine(f.x,f.y,hero.x,hero.y)))return false;
 if(a.kind==='cache'){
  w.cacheTaken=true;if(!hero.bag.includes(0))hero.bag.push(0);
  if(hero.weapon===-1)hero.weapon=0;
  fx.push({x:a.p.x,y:a.p.y,t:.45,kind:'oath24',oath:'way'});save();sound(540);return true
 }
 const target=a.target,arrival=worldPlan35(target)[target>hero.stage?'west':'east'];if(!arrival)return false;
 w.regions[hero.stage]=structuredClone({foes,drops,contract:hero.contract25??null});
 const stored=w.regions[target];hero.stage=target;hero.x=arrival.x;hero.y=arrival.y;
 foes=stored?structuredClone(stored.foes):spawnStage(target);foes.forEach(safeSpawn);
 drops=stored?structuredClone(stored.drops):[];hero.contract25=stored?structuredClone(stored.contract):null;
 delete hero.mission34;delete w.regions[target];fx=[];keys={};cool=attackWind=dodgeTime=0;reset32();resetOath24();clearHold25();hold34=0;
 save();sound(330);return true
}
const finishBefore35=finishReady34;
finishReady34=function(){return world35()?false:finishBefore35()};
const slotsBefore35=slots;
slots=function(){
 slotsBefore35();
 const rows=[...document.querySelectorAll('.hc19-slot')];
 rows.forEach((row,i)=>{
  if(saves[i])return;
  const p=row.querySelector('p'),buttons=row.querySelector('.hc19-row'),old=buttons?.querySelector('button');if(!buttons||!old)return;
  p.textContent='Открытый мир: начните без оружия, исследуйте поселения и возвращайтесь в них.';
  old.classList.remove('primary');old.classList.add('hc19-secondary');old.title='Старая линейная кампания';
  const fresh=document.createElement('button');fresh.className='primary';fresh.textContent='Открытый мир';fresh.onclick=()=>startWorld35(i);buttons.prepend(fresh)
 })
};
const swingBefore35=swing,attackBefore35=attack,parryBefore35=activateParry32;
attack=function(){if(!world35()||hero.weapon!==-1)return attackBefore35();
 if(!playing||cool>0||dodgeTime>0||parry32.window>0)return;
 const f=foes.filter(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<19&&clearLine(hero.x,hero.y,f.x,f.y)).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
 if(f)facing=Math.atan2(f.y-hero.y,f.x-hero.x);attackFacing=facing;attackWind=.13;cool=.46;sound(190)
};
swing=function(){
 if(!world35()||hero.weapon!==-1)return swingBefore35();
 const a=attackFacing;
 const f=foes.filter(f=>f.hp>0&&Math.hypot(f.x-hero.x,f.y-hero.y)<=14&&Math.cos(Math.atan2(f.y-hero.y,f.x-hero.x)-a)>.5&&clearLine(hero.x,hero.y,f.x,f.y)).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
 fx.push({x:hero.x+Math.cos(a)*9,y:hero.y+Math.sin(a)*9,t:.18,kind:'punch35',a});
 if(f)damageFoe(f,1+(hero.talent||0));save();sound(125)
};
activateParry32=function(){if(world35()&&hero.weapon===-1)return false;return parryBefore35()};
const actorBefore35=actor;
actor=function(x,y,col,player,entity=null){
 if(!player||!world35()||hero.weapon!==-1)return actorBefore35(x,y,col,player,entity);
 const v=pose21(true,entity,x,y),p=fx.find(e=>e.kind==='punch35');
 g.save();try{g.translate(x,y);g.scale(.91,.94);g.translate(-x,-y);
 character21(x,y,'citizen',v.a,v.walk,p?'swing':v.phase,p?1-p.t/.18:v.p,0,clock);
 if(p){const a=p.a;pixelLine08(x,y-12,x+Math.cos(a)*10,y-12+Math.sin(a)*5,'#8e7760',3);rect(x+Math.cos(a)*10-1,y-12+Math.sin(a)*5-1,3,3,'#c7aa89')}
 }finally{g.restore()}
};
const keyBefore35=onkeydown;
onkeydown=function(e){if(playing&&world35()&&e.code==='KeyE'){e.preventDefault();if(!e.repeat)interact35();return}return keyBefore35(e)};
const hudBefore35=updateHUD;
updateHUD=function(){
 hudBefore35();const el=$('#interact35'),w=world35();
 if(!el)return;
 const a=w&&playing?action35():null;el.hidden=!a;if(a)text22(el,a.label+' · E');
 if(!w||!refs22)return;
 const n=refs22.nodes,p=worldPlan35(hero.stage);
 text22(n.objective,!w.cacheTaken&&hero.stage===1?'Найдите оружие': 'Свободное исследование');
 text22(n.count,!w.cacheTaken&&hero.stage===1&&p.cache?Math.round(Math.hypot(hero.x-p.cache.x,hero.y-p.cache.y))+' ед.':foes.filter(f=>f.hp>0).length+' враг.');
 if(hero.weapon===-1){$('#parry32').disabled=true;text22($('#parry32 span'),'Без меча');attr22($('#parry32'),'aria-label','Парирование недоступно без оружия')}
};
const artBefore35=combatArt;
combatArt=function(){
 artBefore35();const w=world35();if(!playing||!w)return;
 const p=worldPlan35(hero.stage);g.save();try{
 const ox=Math.round(W/2-hero.x),oy=Math.round(H/2-hero.y);g.translate(ox,oy);
 if(hero.stage===1&&!w.cacheTaken&&p.cache){
  const {x,y}=p.cache;rect(x-7,y-1,15,4,'#303329');rect(x-6,y-7,12,8,'#695039');rect(x-6,y-8,12,3,'#a0895c');rect(x-1,y-5,2,3,'#d6bb79');rect(x-6,y-1,12,1,'#392f24');
  if(x+ox<15||x+ox>W-15||y+oy<15||y+oy>H-15){const a=Math.atan2(y-hero.y,x-hero.x),xx=hero.x+Math.cos(a)*29,yy=hero.y+Math.sin(a)*29;poly([[xx+Math.cos(a)*5,yy+Math.sin(a)*5],[xx-Math.cos(a)*3-Math.sin(a)*3,yy-Math.sin(a)*3+Math.cos(a)*3],[xx-Math.cos(a)*3+Math.sin(a)*3,yy-Math.sin(a)*3-Math.cos(a)*3]],'#d6bb79')}
 }
 for(const [q,dir] of [[hero.stage>1?p.west:null,-1],[hero.stage<4?p.east:null,1]])if(q){
  rect(q.x-9,q.y-3,18,6,'#333b2d');rect(q.x-8,q.y-2,16,1,'#b8a477');rect(q.x-8,q.y+2,16,1,'#b8a477');
  pixelLine08(q.x-dir*4,q.y,q.x+dir*4,q.y,'#e1c991',1);pixelLine08(q.x+dir,q.y-3,q.x+dir*4,q.y,'#e1c991',1);pixelLine08(q.x+dir,q.y+3,q.x+dir*4,q.y,'#e1c991',1)
 }
 for(const e of fx)if(e.kind==='punch35'){g.globalAlpha=Math.max(0,e.t/.18);rect(e.x-2,e.y-10,4,2,'#dec5a2')}
 }finally{g.restore()}
};
