
/* 0.23 — Oathbreakers. Three authored enemy patterns, actual geometry and explicit counterplay. */
const spawnBefore23=spawnStage,damageBefore23=damageFoe,actorBefore23=actor,combatArtBefore23=combatArt,hudBefore23=updateHUD;
const eliteSpec23={
 sentinel:{name:'Клятвенный страж',hp:13,speed:15,bonus:15,ink:'#302d26',armor:'#8c805b',edge:'#d6bd7b',cloth:'#6f5338'},
 raider:{name:'Копейщик',hp:12,speed:30,bonus:18,ink:'#292d29',armor:'#637b6b',edge:'#b7cab1',cloth:'#405d51'},
 marshal:{name:'Маршал Пепла',hp:30,speed:17,bonus:45,ink:'#252628',armor:'#a28b68',edge:'#e6ca91',cloth:'#673e3a'}
};
function elite23(f,kind,stage){
 const s=eliteSpec23[kind],hp=s.hp+Math.max(0,Math.min(8,stage-4))*2;
 return {...f,type:kind==='raider'?'scout':'knight',elite23:kind,hp,max:hp,eState23:'approach',eTimer23:0,eCycle23:0,eMode23:'sweep',eFace23:0,wind:0,cd:0};
}
spawnStage=function(n){
 const a=spawnBefore23(n);
 if(n>=2)a[2]=elite23(a[2],'sentinel',n);
 if(n>=3)a[6]=elite23(a[6],'raider',n);
 if(n>=4)a[a.length-1]=elite23(a[a.length-1],'marshal',n);
 return a;
};
function pattern23(f){
 const fierce=f.elite23==='marshal'&&f.hp<=f.max/2;
 if(f.elite23==='raider'||f.eMode23==='thrust')return {shape:'line',range:f.elite23==='marshal'?57:48,half:7,wind:fierce?.48:.64,recover:fierce?.80:.95,damage:f.elite23==='marshal'?14:9,trigger:39};
 return {shape:'cone',range:f.elite23==='marshal'?38:29,half:f.elite23==='marshal'?1.25:1.05,wind:fierce?.57:.76,recover:fierce?.80:1.05,damage:f.elite23==='marshal'?18:11,trigger:f.elite23==='marshal'?33:24};
}
function hitZone23(f,x,y,p=pattern23(f)){
 const dx=x-f.x,dy=y-f.y,a=f.eFace23||0,along=dx*Math.cos(a)+dy*Math.sin(a),side=-dx*Math.sin(a)+dy*Math.cos(a);
 if(p.shape==='line')return along>=0&&along<=p.range&&Math.abs(side)<=p.half;
 const d=Math.hypot(dx,dy);return d<=p.range&&(d<.01||along/d>=Math.cos(p.half));
}
function approach23(f,dt,speed,stop){
 const d=Math.hypot(hero.x-f.x,hero.y-f.y);if(d>180||(d<=stop&&clearLine(f.x,f.y,hero.x,hero.y)))return;
 let tx=hero.x,ty=hero.y;
 if(!clearLine(f.x,f.y,tx,ty)){
  f.routeWait=(f.routeWait||0)-dt;
  if(f.routeWait<=0){f.route=pathTo(f.x,f.y,tx,ty,hero.stage);f.routeWait=.5}
  if(!f.route?.length)return;
  while(f.route.length>1&&Math.hypot(f.x-f.route[0].x,f.y-f.route[0].y)<3)f.route.shift();
  tx=f.route[0].x;ty=f.route[0].y;
 }
 const dx=tx-f.x,dy=ty-f.y,len=Math.hypot(dx,dy)||1;
 moveUnit(f,dx/len*Math.min(speed*dt,len),dy/len*Math.min(speed*dt,len));
}
function eliteTick23(f,dt,evading){
 f.flash=Math.max(0,(f.flash||0)-dt);
 if(f.eState23==='wind'){
  f.eTimer23=Math.max(0,f.eTimer23-dt);
  if(f.eTimer23>0)return;
  const p=f.ePattern23||pattern23(f);
  if(!evading&&hitZone23(f,hero.x,hero.y,p)&&clearLine(f.x,f.y,hero.x,hero.y)){
   hero.hp=Math.max(0,hero.hp-p.damage);fx.push({x:hero.x,y:hero.y,t:.30,kind:'hurt',angle:f.eFace23});sound(90);
  }
  fx.push({x:f.x,y:f.y,t:.25,kind:'eliteBurst23',a:f.eFace23,pattern:p});
  f.eState23='recover';f.eTimer23=p.recover;f.eCycle23=(f.eCycle23||0)+1;return;
 }
 if(f.eState23==='recover'){
  f.eTimer23=Math.max(0,f.eTimer23-dt);if(f.eTimer23>0)return;
  f.eState23='approach';delete f.ePattern23;return;
 }
 const d=Math.hypot(hero.x-f.x,hero.y-f.y);
 if(d>180)return;
 f.eFace23=Math.atan2(hero.y-f.y,hero.x-f.x);
 f.eMode23=f.elite23==='raider'||(f.elite23==='marshal'&&(f.eCycle23||0)%2===1)?'thrust':'sweep';
 const p=pattern23(f);
 if(d<=p.trigger&&clearLine(f.x,f.y,hero.x,hero.y)){
  f.eState23='wind';f.eTimer23=p.wind;f.ePattern23=p;sound(190);return;
 }
 approach23(f,dt,eliteSpec23[f.elite23].speed*(f.elite23==='marshal'&&f.hp<=f.max/2?1.2:1),p.trigger-3);
}
damageFoe=function(f,damage){
 if(!f.elite23)return damageBefore23(f,damage);
 const was=f.hp;
 if(was<=0)return;
 if(f.elite23==='sentinel'&&f.eState23!=='recover'){
  const a=Math.atan2(hero.y-f.y,hero.x-f.x);
  if(Math.cos(a-(f.eFace23||0))>.5)damage=Math.max(1,Math.floor(damage*.45));
 }
 const before=drops.length;damageBefore23(f,damage);
 if(was>0&&f.hp===0&&drops.length>before){
  drops[drops.length-1].gold+=eliteSpec23[f.elite23].bonus;
  if(f.elite23==='marshal'&&!hero.bag.includes(2))drops[drops.length-1].item=2;
 }
};
combatStep=function(dt){if(attackWind>0&&(attackWind-=dt)<=0){attackWind=0;swing()}dodgeCD=Math.max(0,dodgeCD-dt);let evading=dodgeTime>0;dodgeTime=Math.max(0,dodgeTime-dt);cool=Math.max(0,cool-dt);for(let f of foes){if(f.hp<=0)continue;if(f.elite23){eliteTick23(f,dt,evading);continue;}f.flash=Math.max(0,(f.flash||0)-dt);f.cd=Math.max(0,(f.cd||0)-dt);let dx=hero.x-f.x,dy=hero.y-f.y,d=Math.hypot(dx,dy);if(f.wind>0){f.wind=Math.max(0,f.wind-dt);if(f.wind===0){if(d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&!evading&&clearLine(f.x,f.y,hero.x,hero.y)){hero.hp=Math.max(0,hero.hp-(f.type==='knight'?12:f.type==='scout'?4:7));fx.push({x:hero.x,y:hero.y,t:.3,kind:'hurt',angle:f.angle});sound(90)}fx.push({x:f.x,y:f.y,t:.2,kind:'arc',a:f.angle});f.cd=f.type==='scout'?.85:1.35}continue}if(d<20&&f.cd===0&&clearLine(f.x,f.y,hero.x,hero.y)){f.wind=f.type==='knight'?.62:f.type==='scout'?.32:.48;f.angle=Math.atan2(dy,dx);continue}if(d<180&&d>14){let speed=f.type==='scout'?34:f.type==='knight'?15:23,tx=hero.x,ty=hero.y;if(!clearLine(f.x,f.y,tx,ty)){f.routeWait=(f.routeWait||0)-dt;if(f.routeWait<=0){f.route=pathTo(f.x,f.y,tx,ty,hero.stage);f.routeWait=.5}if(f.route?.length){while(f.route.length>1&&Math.hypot(f.x-f.route[0].x,f.y-f.route[0].y)<3)f.route.shift();tx=f.route[0].x;ty=f.route[0].y}else continue}let vx=tx-f.x,vy=ty-f.y,len=Math.hypot(vx,vy)||1;moveUnit(f,vx/len*speed*dt,vy/len*speed*dt)}}};
function eliteBody23(x,y,f){
 const s=eliteSpec23[f.elite23],p=f.ePattern23||pattern23(f),wind=f.eState23==='wind',recover=f.eState23==='recover',a=f.eFace23||0;
 const phase=wind?'wind':recover&&f.eTimer23>p.recover*.65?'swing':f.flash>0?'hurt':'idle';
 const kind=f.elite23==='raider'?'scout':'knight',old=armor21[kind],oldBlade=blade21;
 const palette={...old,ink:s.ink,mid:s.armor,light:s.edge,edge:'#eddfb8',cloth:s.cloth};
 g.save();try{
  g.translate(x,y);const scale=f.elite23==='marshal'?1.22:1.04;g.scale(scale,scale);g.translate(-x,-y);
  armor21[kind]=palette;if(f.elite23==='raider')blade21=()=>{};
  character21(x,y,kind,a,!wind&&!recover&&Math.hypot(hero.x-x,hero.y-y)>p.trigger,phase,wind?1-f.eTimer23/p.wind:recover?1-f.eTimer23/p.recover:0,0,clock);
  if(f.elite23==='marshal'){poly([[x-7,y-33],[x-6,y-40],[x-2,y-36],[x,y-42],[x+3,y-36],[x+7,y-40],[x+6,y-33]],'#362d27');poly([[x-5,y-34],[x-5,y-37],[x-2,y-34],[x,y-39],[x+3,y-34],[x+5,y-37],[x+5,y-34]],s.edge)}
  if(f.elite23==='raider'){
   const aim=a+(wind?-.20:0),dx=Math.cos(aim),dy=Math.sin(aim),thrust=recover?Math.max(0,1-f.eTimer23/p.recover)*8:wind?-4:0,hx=x+dx*(6+thrust),hy=y-9+dy*(6+thrust);pixelLine08(hx-dx*10,hy-dy*10,hx+dx*22,hy+dy*22,'#372f27',3);pixelLine08(hx-dx*9,hy-dy*9,hx+dx*18,hy+dy*18,'#b29b72');poly([[hx+dx*26,hy+dy*26],[hx+dx*17-dy*3,hy+dy*17+dx*3],[hx+dx*18,hy+dy*18],[hx+dx*17+dy*3,hy+dy*17-dx*3]],'#cbd3c1');
  }
  if(f.elite23==='sentinel'&&!recover){rect(x-11,y-16,3,8,'#e2c87c')}
 }finally{armor21[kind]=old;blade21=oldBlade;g.restore()}
}
actor=function(x,y,col,player,entity=null){
 if(!player&&entity?.elite23&&eliteSpec23[entity.elite23])return eliteBody23(x,y,entity);
 return actorBefore23(x,y,col,player,entity);
};
function zonePath23(f,p){
 const a=f.eFace23??f.a??0,dx=Math.cos(a),dy=Math.sin(a);
 g.beginPath();
 if(p.shape==='line'){
  g.moveTo(f.x-dy*p.half,f.y+dx*p.half);
  g.lineTo(f.x+dx*p.range-dy*p.half,f.y+dy*p.range+dx*p.half);
  g.lineTo(f.x+dx*p.range+dy*p.half,f.y+dy*p.range-dx*p.half);
  g.lineTo(f.x+dy*p.half,f.y-dx*p.half);
 }else{g.moveTo(f.x,f.y);g.arc(f.x,f.y,p.range,a-p.half,a+p.half)}
 g.closePath();
}
combatArt=function(){
 combatArtBefore23();if(!playing)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
  for(const f of foes){
   if(!f.elite23||f.hp<=0)continue;
   if(f.eState23==='wind'){
    const p=f.ePattern23||pattern23(f),progress=clamp21(1-f.eTimer23/p.wind);
    zonePath23(f,p);g.fillStyle='rgba(171,74,43,'+(.12+progress*.16)+')';g.fill();
    g.strokeStyle=progress>.75?'#f2ba80':'#bb8058';g.lineWidth=1;g.stroke();
   }
   const y=f.y-(f.elite23==='marshal'?52:39),w=f.elite23==='marshal'?32:20;
   rect(f.x-w/2-1,y-1,w+2,5,'#292822');rect(f.x-w/2,y,w,3,'#55463b');
   rect(f.x-w/2,y,w*f.hp/f.max,3,f.eState23==='recover'?'#bbd49a':'#b87e51');
   if(f.eState23==='recover'){rect(f.x-2,y-4,4,2,'#c4d6a6')}
   if(f.eState23==='wind'){rect(f.x-w/2,y+4,w*clamp21(1-f.eTimer23/(f.ePattern23||pattern23(f)).wind),1,'#ecd09a')}
  }
  for(const e of fx)if(e.kind==='eliteBurst23'){
   g.globalAlpha=clamp21(e.t/.25)*.75;zonePath23(e,e.pattern);g.strokeStyle='#e6bb8a';g.lineWidth=2;g.stroke();g.globalAlpha=1;
  }
 }finally{g.restore()}
};
let bossHUD23=null;
updateHUD=function(){
 hudBefore23();if(!hero||!refs22)return;
 if(!bossHUD23){
  const el=document.createElement('div');el.className='hc23-elite';el.hidden=true;
  el.innerHTML='<div><b></b><small></small></div><div class="hc23-bar" role="progressbar" aria-label="Здоровье элитного врага" aria-valuemin="0" aria-valuemax="100"><i></i></div>';
  refs22.stats.appendChild(el);bossHUD23={el,title:el.querySelector('b'),state:el.querySelector('small'),bar:el.querySelector('.hc23-bar')};
 }
 const b=bossHUD23,near=foes.filter(f=>f.elite23&&f.hp>0&&Math.hypot(hero.x-f.x,hero.y-f.y)<145).sort((a,z)=>(z.elite23==='marshal')-(a.elite23==='marshal')||Math.hypot(hero.x-a.x,hero.y-a.y)-Math.hypot(hero.x-z.x,hero.y-z.y))[0];
 b.el.hidden=!near;if(!near)return;
 text22(b.title,eliteSpec23[near.elite23].name);
 text22(b.state,near.eState23==='recover'?'Открыт':near.eState23==='wind'?'Атака':near.elite23==='marshal'&&near.hp<=near.max/2?'Фаза II':near.elite23==='sentinel'?'Защита':near.elite23==='raider'?'Дистанция':'Фаза I');
 meter22(b.bar,near.hp/near.max*100);b.el.classList.toggle('hc23-open',near.eState23==='recover');
};
