/* 0.54 — The market town: peaceful first arrival, local residents and differentiated shops. */
const townsfolk54=[
 {id:'smith54',name:'Герольд',job:'Кузнец',home:[299,237],work:[290,145],hint:'Кольчуга защитит лучше кожи. Оружие выбирайте под противника.',shop:'armor'},
 {id:'baker54',name:'Марта',job:'Торговка',home:[97,237],work:[100,145],hint:'На длинный тракт лучше брать запас еды.',shop:'food'},
 {id:'scribe54',name:'Эдмунд',job:'Писарь',home:[345,115],work:[230,145],hint:'На южном пути лежат владения дворян.'},
 {id:'porter54',name:'Конрад',job:'Носильщик',home:[200,245],work:[172,145],hint:'За восточной стеной скрываются разбойники.'}
];
let townPlans54=null;
function segmentTown54(a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2));
 for(let i=0;i<=n;i++)if(solidAt(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,2,1))return false;
 return true
}
function townPlans54get(){
 if(townPlans54)return townPlans54;
 const out=[];
 for(const p of townsfolk54){
  const home=findPoint35(2,...p.home,5),work=findPoint35(2,...p.work,5);if(!home||!work)continue;
  const raw=[home,...pathTo(home.x,home.y,work.x,work.y,2),work],route=[home];let at=0;
  while(at<raw.length-1){
   let j=raw.length-1;while(j>at&&!segmentTown54(raw[at],raw[j]))j--;
   if(j===at)break;
   if(Math.hypot(raw[j].x-raw[at].x,raw[j].y-raw[at].y)>.01)route.push(raw[j]);at=j
  }
  if(at!==raw.length-1||route.length<2)continue;
  const cum=[0];for(let i=1;i<route.length;i++)cum.push(cum[i-1]+Math.hypot(route[i].x-route[i-1].x,route[i].y-route[i-1].y));
  out.push({...p,route,cum,length:cum.at(-1),home,work})
 }return townPlans54=out
}
function validTown54(s){
 return record45(s)&&s.v===1&&record45(s.people)&&Object.entries(s.people).every(([id,d])=>townsfolk54.some(p=>p.id===id)&&finite45(d,0,10000))&&finite45(s.food,0,8)&&Number.isInteger(s.food)&&finite45(s.lastMinute,0,1440)
}
function town54(h=hero){return beginning40(h)?world35(h)?.town54:null}
function initTown54(){
 if(!beginning40())return null;
 const w=world35(),minute=w.life42?.minute??480;
 if(!validTown54(w.town54))w.town54={v:1,people:{},food:8,lastMinute:minute};
 const t=w.town54;for(const p of townPlans54get())t.people[p.id]=Math.max(0,Math.min(p.length,t.people[p.id]??0));return t
}
function tickTown54(dt){
 if(!playing||!Number.isFinite(dt)||dt<=0)return;
 const t=initTown54();if(!t)return;
 const minute=world35().life42?.minute??480;
 if(minute<t.lastMinute)t.food=8;t.lastMinute=minute;
 for(const p of townPlans54get()){
  const d=t.people[p.id],target=working42(minute)?p.length:0,delta=target-d;
  t.people[p.id]=d+Math.sign(delta)*Math.min(Math.abs(delta),Math.min(dt,.05)*19)
 }
}
function townPose54(p,h=hero){
 const t=town54(h),l=world35(h)?.life42;if(!t||!l)return null;
 const d=Math.max(0,Math.min(p.length,t.people[p.id]??0)),day=working42(l.minute);
 if(!day&&d<=.001)return null; // in a closed home, not an accessible room yet
 let j=1;while(j<p.cum.length-1&&p.cum[j]<d)j++;
 const a=p.route[j-1],b=p.route[j],k=(d-p.cum[j-1])/(p.cum[j]-p.cum[j-1]);
 return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,angle:Math.atan2(b.y-a.y,b.x-a.x)+(day?0:Math.PI),moving:day?d<p.length-.001:d>.001,working:day&&d>=p.length-.001,distance:d}
}
function cityLocal54(){return playing&&beginning40()&&hero.stage===2&&!road36()&&!room41()}
function visibleTown54(){
 if(!cityLocal54())return [];
 return townPlans54get().map(p=>({p,v:townPose54(p)})).filter(a=>a.v)
}
function cityBandits54(){
 const out=[];
 for(const [i,anchor] of [[0,[540,254]],[1,[540,28]]]){
  const p=findPoint35(2,...anchor,8);if(!p||p.x<525)continue;
  const f={...p,type:i?'guard':'scout',hp:i?8:5,max:i?8:5,cd:0,wind:0,angle:0,wild40:true,alert40:false,homeX40:p.x,homeY40:p.y};
  out.push(f)
 }return out
}
const arriveBefore54=arrive36,startBefore54=start,tickBefore54=battleTick,addBefore54=addResidents42,actionBefore54=action35,interactBefore54=interact35,merchantBefore54=merchantNear46,inventoryBefore54=inventory19,resumeBefore54=resume;
arrive36=function(a){
 const fresh=beginning40()&&a.target===2&&!world35().regions[2];
 const ret=arriveBefore54(a);if(ret&&fresh){foes=cityBandits54();initTown54();save()}return ret
};
start=function(i){foodShop54=false;const ret=startBefore54(i);if(playing&&initTown54())save();return ret};
battleTick=function(dt){const ret=tickBefore54(dt);if(playing)tickTown54(dt);return ret};
addResidents42=function(objects){
 addBefore54(objects);for(const {p,v} of visibleTown54())objects.push([v.y,()=>drawPerson47(v.x,v.y,{role:p.id,body:null,head:null,weapon:-1,angle:v.angle,moving:v.moving,distance:v.distance})])
};
function nearShop54(kind){
 if(!beginning40()||hero.stage!==2||road36()||room41())return false;
 const p=townPlans54get().find(p=>p.shop===kind),v=p&&townPose54(p);
 return !!v?.working&&Math.hypot(hero.x-v.x,hero.y-v.y)<=24&&clearLine(hero.x,hero.y,v.x,v.y)
}
merchantNear46=function(){return merchantBefore54()||nearShop54('armor')};
let foodShop54=false;
function buyFood54(){
 const t=town54();if(!t||playing||!inventoryOpen19||!foodShop54||!nearShop54('food')||t.food<1||hero.gold<5||rationCount40()>=99)return false;
 hero.gold-=5;t.food--;world35().rations40=rationCount40()+1;save();sound(540);inventory19('gear');return true
}
inventory19=function(tab='gear'){
 if(playing)foodShop54=nearShop54('food');
 const ret=inventoryBefore54(tab);
 if(!foodShop54||!inventoryOpen19||tab!=='gear'||!nearShop54('food'))return ret;
 const t=town54(),el=$('#menu .hc19-gearstats');
 if(el)el.insertAdjacentHTML('afterend','<section class="hc46-equipment"><div class="hc46-title"><b>Лавка Марты</b><span>В наличии '+t.food+'/8</span></div><article class="hc19-weapon"><div class="hc19-emblem">'+icon19('heart')+'</div><div><h3>Дорожный паёк</h3><p>Восстановление 25 HP</p></div><button class="hc19-secondary" '+(t.food<1||hero.gold<5||rationCount40()>=99?'disabled':'')+' onclick="buyFood54()">5 мон.</button></article></section>');
 return ret
};
resume=function(){foodShop54=false;return resumeBefore54()};
action35=function(){
 const old=actionBefore54();if(old)return old;
 const n=visibleTown54().filter(({v})=>Math.hypot(hero.x-v.x,hero.y-v.y)<=17&&clearLine(hero.x,hero.y,v.x,v.y)).sort((a,b)=>Math.hypot(hero.x-a.v.x,hero.y-a.v.y)-Math.hypot(hero.x-b.v.x,hero.y-b.v.y))[0];
 if(!n)return null;
 return {kind:'talk54',p:n.v,resident:n.p,label:n.p.shop&&n.v.working?'Торговать · '+n.p.name:'Поговорить · '+n.p.name,shop:n.v.working?n.p.shop:null}
};
interact35=function(){
 const a=action35();if(a?.kind!=='talk54')return interactBefore54();
 if(!safeInteraction41())return false;
 if(a.shop){inventory19('gear');return true}
 talk42={place:place37(),left:7,name:a.resident.name,job:a.resident.job,message:a.resident.hint};sound(330);return true
};
