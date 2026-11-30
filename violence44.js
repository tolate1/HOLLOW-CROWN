/* 0.44 — Broken peace: intentional combat, civilian fear, guard escalation. */
const civilianHP44=10,guardHP44=18;
function initViolence44(){
 const l=initLaw43(),life=initResidents42();if(!l||!life)return null;
 l.assaults44??=0;l.fatal44??=0;l.violent44??=false;l.reinforcements44??=0;
 const g=l.guard;
 g.hp??=guardHP44;g.max??=guardHP44;g.wind44??=0;g.recover44??=0;g.replacement44??=0;
 for(const p of residentsPlan42()){const s=life.people[p.id];s.hp44??=civilianHP44;s.fear44??=0}
 return l
}
function residentState44(p){return world35()?.life42?.people?.[p.id]}
function fleeing44(p){return (residentState44(p)?.fear44||0)>0}
const poseBefore44=residentPose42;
residentPose42=function(p,l=world35()?.life42){
 const s=l?.people?.[p.id];if(!s||s.hp44===0)return null;
 const v=poseBefore44(p,l);if(!v||!s.fear44)return v;
 if(v.place==='settlement:1'){v.angle=Math.atan2(p.route[1].y-p.route[0].y,p.route[1].x-p.route[0].x)+Math.PI;v.activity='Спасается бегством'}
 return v
};
function civilianTarget44(){
 return visibleResidents42().map(({p,v})=>({kind:'civilian',p,v,s:residentState44(p)})).filter(t=>t.s&&t.s.hp44>0)
}
function violenceSeen44(t){
 const l=law43(),g=l.guard;
 if(guardVisible43(l)&&g.hp>0&&Math.hypot(g.x-hero.x,g.y-hero.y)<=100&&segment42(g,hero))return {guard:true};
 const witness=witnesses43().find(a=>a.p.id!==t.p?.id);
 if(witness)return {resident:witness.p.id};
 if(t.kind==='civilian'&&t.s.hp44>0)return {resident:t.p.id};
 return null
}
function reportViolence44(t,fatal,seen){
 const l=law43(),g=l.guard,fine=fatal?100:60;
 l.assaults44++;if(fatal)l.fatal44++;
 const point=room41()?.door||hero;
 if(t.kind==='guard'||seen?.guard){
  l.bounty+=fine;l.reported++;l.violent44=true;g.last={x:point.x,y:point.y};g.mode='search';g.wait=0
 }else if(seen?.resident){
  l.pending.push({id:'assault:'+l.assaults44,left:reportDelay43,witness:seen.resident,x:point.x,y:point.y,fine,violent:true});
 }
}
function hitLocal44(t,amount){
 const l=initViolence44();if(!l)return false;
 const s=t.kind==='guard'?l.guard:t.s,field=t.kind==='guard'?'hp':'hp44',old=s[field];
 if(old<=0)return false;
 s[field]=Math.max(0,old-amount);
 if(t.kind==='civilian'){
  s.fear44=25;
  if(s[field]===0)s.corpse44={x:t.v.x,y:t.v.y,place:place37()}
 }
 if(t.kind==='guard'&&s.hp===0){s.replacement44=25;s.wind44=0;s.route=[];s.mode='fallen'}
 const seen=violenceSeen44(t);
 reportViolence44(t,s[field]===0,seen);
 for(const a of civilianTarget44())if(Math.hypot(a.v.x-hero.x,a.v.y-hero.y)<95&&clearLine(hero.x,hero.y,a.v.x,a.v.y))a.s.fear44=25;
 fx.push({x:t.v.x,y:t.v.y,t:.38,kind:'hit',angle:attackFacing,weapon:Math.max(0,hero.weapon)});
 sound(160);save();return true
}
const swingBefore44=swing;
swing=function(){
 const l=law43();
 if(!l||!villageLocal43())return swingBefore44();
 initViolence44();const old=foes.map(f=>f.hp),a=attackFacing,weapon=hero.weapon;
 swingBefore44();
 if(weapon===-1&&foes.some((f,i)=>f.hp<old[i]))return;
 const ts=civilianTarget44();
 if(guardVisible43(l)&&l.guard.hp>0)ts.push({kind:'guard',v:l.guard});
 const reach=weapon===-1?14:([29,33,38][weapon]||29),cone=weapon===-1?.5:.25;
 const valid=ts.filter(t=>Math.hypot(t.v.x-hero.x,t.v.y-hero.y)<=reach&&Math.cos(Math.atan2(t.v.y-hero.y,t.v.x-hero.x)-a)>cone&&clearLine(hero.x,hero.y,t.v.x,t.v.y)).sort((a,b)=>Math.hypot(a.v.x-hero.x,a.v.y-hero.y)-Math.hypot(b.v.x-hero.x,b.v.y-hero.y));
 for(const t of (weapon===-1?valid.slice(0,1):valid))hitLocal44(t,Math.max(1,(weapon===-1?1:items[weapon].power)+(hero.talent||0)))
};
function tickViolence44(dt){
 if(!playing||!Number.isFinite(dt)||dt<=0)return;
 const l=initViolence44();if(!l)return;
 const g=l.guard,step=Math.min(dt,.05);
 for(const p of residentsPlan42()){const s=residentState44(p);s.fear44=Math.max(0,s.fear44-step)}
 if(g.hp<=0){
  g.replacement44=Math.max(0,g.replacement44-step);
  if(g.replacement44<=0&&(!villageOutside43()||Math.hypot(hero.x-320,hero.y-145)>85)){
   Object.assign(g,{x:320,y:145,hp:guardHP44,max:guardHP44,angle:Math.PI,mode:'patrol',route:[],wait:0,last:null,wind44:0,recover44:0,patrol:0});l.reinforcements44++;save()
  }return
 }
 g.recover44=Math.max(0,g.recover44-step);
 if(!l.violent44||!l.bounty||!villageOutside43()){g.wind44=0;return}
 const d=Math.hypot(hero.x-g.x,hero.y-g.y),seen=segment42(g,hero);
 if(g.wind44>0){
  g.wind44=Math.max(0,g.wind44-step);
  if(g.wind44<=1e-6){
   g.wind44=0;g.recover44=1.15;
   const a=Math.atan2(hero.y-g.y,hero.x-g.x);
   if(d<=24&&seen&&Math.cos(a-g.angle)>.5&&dodgeTime<=0&&!parryImpact32(g)){
    hero.hp=Math.max(0,hero.hp-9);fx.push({x:hero.x,y:hero.y,t:.3,kind:'hurt',angle:g.angle});sound(90)
   }
  }return
 }
 if(d<=20&&seen&&g.recover44<=0){g.angle=Math.atan2(hero.y-g.y,hero.x-g.x);g.wind44=.65}
}
const startBefore44=start,battleBefore44=battleTick,actionBefore44=action35,interactBefore44=interact35,hudBefore44=updateHUD;
start=function(i){const ret=startBefore44(i);if(initViolence44())save();return ret};
battleTick=function(dt){const ret=battleBefore44(dt);if(playing)tickViolence44(dt);return ret};
action35=function(){
 const a=actionBefore44(),l=law43();if(a?.kind==='fine43'&&l?.guard.hp===0)return null;
 return a
};
interact35=function(){
 const a=action35(),l=law43();
 if(a?.kind==='fine43'&&l?.guard.wind44>0)return false;
 const ok=interactBefore44();
 if(ok&&a?.kind==='fine43'&&l){l.violent44=false;l.guard.wind44=0;l.guard.recover44=0;save()}
 return ok
};
function drawGuard44(g,l){
 if(g.hp<=0){rect(g.x-7,g.y-1,14,4,'#413b30');rect(g.x-3,g.y-4,8,5,'#79684c');return}
 const phase=g.wind44>0?'wind':'idle';
 character21(g.x,g.y,'guard',g.angle,!!g.route.length&&!g.wind44,phase,g.wind44>0?1-g.wind44/.65:0,0,clock);
 if(g.wind44>0){rect(g.x-8,g.y-35,16,3,'#403b30');rect(g.x-8,g.y-35,16*(1-g.wind44/.65),3,'#d4a26d')}
 else if(l.bounty){rect(g.x-1,g.y-35,2,5,'#cfa36e');rect(g.x-1,g.y-28,2,2,'#cfa36e')}
}
const addBefore44=addResidents42;
addResidents42=function(objects){
 addBefore44(objects);if(!villageLocal43())return;
 for(const p of residentsPlan42()){const s=residentState44(p),q=s?.corpse44;if(s?.hp44===0&&q?.place===place37())objects.push([q.y,()=>{rect(q.x-7,q.y-2,14,4,'#40372d');rect(q.x+4,q.y-3,4,4,'#a68c6d')}])}
};
updateHUD=function(){
 hudBefore44();const l=law43();if(villageLocal43()&&l?.violent44&&l.bounty&&refs22)text22(refs22.nodes.objective,'Вооружённый розыск')
};
