/* 0.43 — Law of the village: property, witnesses, delayed reports, local guard response. */
const fine43=25,reportDelay43=4,patrol43=[{x:214,y:145},{x:320,y:145}];
function law43(h=hero){return beginning40(h)&&world35(h)?.law43?.v===1?world35(h).law43:null}
function initLaw43(){
 if(!beginning40())return null;const w=world35();
 if(!law43())w.law43={v:1,bounty:0,thefts:0,reported:0,pending:[],guard:{x:214,y:145,angle:0,patrol:1,mode:'patrol',route:[],wait:0,last:null}};
 return w.law43
}
function villageOutside43(){return playing&&beginning40()&&hero.stage===1&&!road36()&&!room41()}
function villageLocal43(){return playing&&beginning40()&&hero.stage===1&&!road36()}
function witnesses43(){
 return visibleResidents42().filter(({v})=>Math.hypot(v.x-hero.x,v.y-hero.y)<=95&&clearLine(v.x,v.y,hero.x,hero.y))
}
function recordTheft43(r,witnesses){
 const l=initLaw43();if(!l||!r)return;
 l.thefts++;
 if(witnesses.length){
  l.pending.push({id:r.id,left:reportDelay43,witness:witnesses[0].p.id,x:r.door.x,y:r.door.y});
  talk42={place:place37(),left:5,name:witnesses[0].p.name,job:witnesses[0].p.job,message:'Это чужие вещи! Я сообщу страже.'};
 }
 save()
}
function guardVisible43(l=law43()){return !!l&&villageOutside43()}
function routeGuard43(g,p){
 if(segment42(g,p))return [{x:p.x,y:p.y}];
 const raw=[{x:g.x,y:g.y},...pathTo(g.x,g.y,p.x,p.y,1),p],out=[];
 let at=0;
 while(at<raw.length-1){
  let next=raw.length-1;while(next>at&&!segment42(raw[at],raw[next]))next--;
  if(next===at)return [];
  if(Math.hypot(raw[next].x-raw[at].x,raw[next].y-raw[at].y)>.01)out.push(raw[next]);
  at=next
 }
 return out
}
function tickLaw43(dt){
 if(!playing||!Number.isFinite(dt)||dt<=0)return;
 const l=initLaw43();if(!l)return;
 const step=Math.min(.05,dt),g=l.guard;
 for(const q of l.pending)q.left-=step;
 for(const q of l.pending.filter(q=>q.left<=1e-6)){
  l.bounty+=fine43;l.reported++;g.last={x:q.x,y:q.y};g.mode='search';g.wait=0
 }
 l.pending=l.pending.filter(q=>q.left>1e-6);
 const sight=villageOutside43()&&l.bounty>0&&Math.hypot(hero.x-g.x,hero.y-g.y)<=100&&segment42(g,hero);
 if(sight){g.last={x:hero.x,y:hero.y};g.mode='pursuit'}
 else if(g.mode==='pursuit')g.mode='search';
 if(!l.bounty){g.last=null;g.mode='patrol'}
 let target=g.last||patrol43[g.patrol];
 const dist=Math.hypot(target.x-g.x,target.y-g.y);
 if(dist<3){
  if(g.last){if(!sight){g.last=null;g.mode='patrol';g.wait=0}}
  else{g.patrol=1-g.patrol;g.wait=0}
  return
 }
 // Keep conversational distance when the wanted player stops.
 if(sight&&dist<12)return;
 g.wait=Math.max(0,(g.wait||0)-step);
 if(!g.route.length||g.wait<=0&&(!g.goal||Math.hypot(target.x-g.goal.x,target.y-g.goal.y)>8)){
  if(g.wait<=0){g.route=routeGuard43(g,target);g.goal={x:target.x,y:target.y};g.wait=.6}
 }
 const p=g.route[0];if(!p)return;
 const dx=p.x-g.x,dy=p.y-g.y,n=Math.hypot(dx,dy);
 if(n<.1){g.route.shift();return}
 const s=Math.min(n,(g.mode==='pursuit'?31:20)*step),x=g.x+dx/n*s,y=g.y+dy/n*s;
 if(!solidAt(x,y,1,1)&&segment42(g,{x,y})){g.x=x;g.y=y;g.angle=Math.atan2(dy,dx);if(s>=n-.001)g.route.shift()}else{g.route=[];g.wait=0}
}
const startBefore43=start,battleBefore43=battleTick,actionBefore43=action35,interactBefore43=interact35,addBefore43=addResidents42,hudBefore43=updateHUD;
start=function(i){const ret=startBefore43(i);if(initLaw43())save();return ret};
battleTick=function(dt){const ret=battleBefore43(dt);if(playing)tickLaw43(dt);return ret};
action35=function(){
 const a=actionBefore43();if(a?.kind==='chest41')return {...a,label:'Взять чужое · кража'};
 if(a)return a;
 const l=law43();if(!guardVisible43(l)||!l.bounty)return null;
 const g=l.guard;
 if(Math.hypot(hero.x-g.x,hero.y-g.y)>18||!segment42(g,hero))return null;
 return {kind:'fine43',p:g,label:hero.gold>=l.bounty?'Уплатить штраф · '+l.bounty:'Штраф · '+l.bounty}
};
interact35=function(){
 const a=action35();
 if(a?.kind==='fine43'){
  const l=law43();if(!safeInteraction41()||!l?.bounty)return false;
  if(hero.gold<l.bounty){talk42={place:place37(),left:5,name:'Стражник',job:'Розыск',message:'Недостаточно монет. Штраф остаётся в силе.'};return false}
  hero.gold-=l.bounty;l.bounty=0;l.guard.last=null;l.guard.mode='patrol';l.guard.route=[];l.guard.wait=0;
  talk42={place:place37(),left:5,name:'Стражник',job:'Розыск',message:'Штраф уплачен. Можете идти.'};save();sound(330);return true
 }
 if(a?.kind==='chest41'&&beginning40()){
  const r=room41(),witness=witnesses43(),ok=interactBefore43();
  if(ok)recordTheft43(r,witness);
  return ok
 }
 return interactBefore43()
};
addResidents42=function(objects){
 addBefore43(objects);const l=law43();if(!guardVisible43(l))return;
 const g=l.guard;objects.push([g.y,()=>{
  character21(g.x,g.y,'guard',g.angle,!!g.route.length,'idle',0,0,clock);
  if(l.bounty){rect(g.x-1,g.y-35,2,5,'#cfa36e');rect(g.x-1,g.y-28,2,2,'#cfa36e')}
 }])
};
updateHUD=function(){
 hudBefore43();const l=law43();if(!villageLocal43()||!l||!refs22)return;
 const n=refs22.nodes;
 if(l.bounty){text22(n.objective,'Розыск · деревня');text22(n.count,l.bounty+' мон.');meter22(n.progress,100)}
 else if(l.pending.length){text22(n.objective,'Кража замечена');text22(n.count,'Свидетель');meter22(n.progress,0)}
};
