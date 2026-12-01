/* 0.42 — Village lives: persistent neutral residents and work/home schedules. */
const residentSpecs42=[
 {id:'carpenter',name:'Мартин',job:'Плотник',anchor:[174,145],inside:{x:50,y:77},cloth:'#786349',trim:'#b39767',hint:'На западе деревни оставили старый меч. Не выходите на тракт без оружия.'},
 {id:'farmer',name:'Агнес',job:'Земледелец',anchor:[90,274],inside:{x:83,y:66},cloth:'#536747',trim:'#ad9d6b',hint:'У поля остались дорожные припасы. Они помогут восстановить силы.'},
 {id:'keeper',name:'Освальд',job:'Кладовщик',anchor:[290,144],inside:{x:69,y:58},cloth:'#625b6c',trim:'#b2a07a',hint:'Восточная дорога ведёт к торговому городу, южная — к дворянскому кварталу.'}
];
const MIN_PER_SEC42=6,RESIDENT_SPEED42=18;
let residentPlans42=null,talk42=null;
function segment42(a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2));
 for(let i=0;i<=n;i++)if(solidAt(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,1,1))return false;
 return true
}
function residentsPlan42(){
 if(residentPlans42)return residentPlans42;
 const rooms=houses41(),out=[];
 for(let i=0;i<rooms.length;i++){
  const r=rooms[i],s=residentSpecs42[i],work=findPoint35(1,...s.anchor,8);
  if(!work||roomBlocked41(r,s.inside.x,s.inside.y))continue;
  const raw=[r.door,...pathTo(r.door.x,r.door.y,work.x,work.y,1),work],route=[raw[0]];
  let at=0;
  while(at<raw.length-1){
   let next=raw.length-1;while(next>at&&!segment42(raw[at],raw[next]))next--;
   if(next===at)break;
   if(Math.hypot(raw[next].x-raw[at].x,raw[next].y-raw[at].y)>.01)route.push(raw[next]);
   at=next
  }
  if(at!==raw.length-1||route.length<2)continue;
  const cum=[0];for(let j=1;j<route.length;j++)cum.push(cum[j-1]+Math.hypot(route[j].x-route[j-1].x,route[j].y-route[j-1].y));
  armor21['villager42-'+s.id]={...armor21.citizen,cloth:s.cloth,trim:s.trim};
  out.push({...s,room:r.id,route,cum,length:cum[cum.length-1],work})
 }
 return residentPlans42=out
}
function initResidents42(){
 if(!beginning40())return null;const w=world35();
 if(!w.life42||w.life42.v!==1)w.life42={v:1,minute:480,people:{}};
 const l=w.life42;if(!Number.isFinite(l.minute))l.minute=480;
 if(l.minute<0||l.minute>=1440)l.minute=((l.minute%1440)+1440)%1440;
 l.people??={};
 for(const p of residentsPlan42()){
  const s=l.people[p.id]??={distance:0};
  s.distance=Number.isFinite(s.distance)?Math.max(0,Math.min(p.length,s.distance)):0
 }
 return l
}
function working42(minute){return minute>=420&&minute<1080}
function tickResidents42(dt){
 if(!playing||!Number.isFinite(dt)||dt<=0)return;
 const l=initResidents42();if(!l)return;
 const step=Math.min(dt,.05);l.minute=(l.minute+step*MIN_PER_SEC42)%1440;
 for(const p of residentsPlan42()){
  const s=l.people[p.id],target=working42(l.minute)?p.length:0,delta=target-s.distance;
  s.distance+=Math.sign(delta)*Math.min(Math.abs(delta),RESIDENT_SPEED42*step)
 }
 if(talk42){talk42.left-=step;if(talk42.left<=0)talk42=null}
}
function residentPose42(p,l=world35()?.life42){
 const s=l?.people?.[p.id];if(!s)return null;
 const day=working42(l.minute),d=Math.max(0,Math.min(p.length,s.distance));
 if(!day&&d<=.001)return {...p.inside,place:'interior:'+p.room,angle:Math.PI/2,moving:false,activity:'Дома'};
 let j=1;while(j<p.cum.length-1&&p.cum[j]<d)j++;
 const a=p.route[j-1],b=p.route[j],t=(d-p.cum[j-1])/(p.cum[j]-p.cum[j-1]),moving=day?d<p.length-.001:d>.001;
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,place:'settlement:1',angle:Math.atan2(b.y-a.y,b.x-a.x)+(day?0:Math.PI),moving,activity:moving?(day?'Идёт на работу':'Возвращается домой'):'Работает'}
}
function visibleResidents42(){
 if(!playing||!beginning40()||road36()||hero.stage!==1)return [];
 const l=world35()?.life42;if(!l)return [];
 const place=place37();return residentsPlan42().map(p=>({p,v:residentPose42(p,l)})).filter(a=>a.v?.place===place)
}
function addResidents42(objects){
 for(const {p,v} of visibleResidents42())objects.push([v.y,()=>character21(v.x,v.y,'villager42-'+p.id,v.angle,v.moving,'idle',0,0,clock)])
}
const startBefore42=start,battleBefore42=battleTick,actionBefore42=action35,interactBefore42=interact35,hudBefore42=updateHUD;
start=function(i){talk42=null;const ret=startBefore42(i);if(initResidents42())save();return ret};
battleTick=function(dt){const ret=battleBefore42(dt);if(playing)tickResidents42(dt);return ret};
action35=function(){
 const a=actionBefore42();if(a)return a;
 const n=visibleResidents42().filter(({v})=>Math.hypot(hero.x-v.x,hero.y-v.y)<=17&&clearLine(hero.x,hero.y,v.x,v.y)).sort((a,b)=>Math.hypot(hero.x-a.v.x,hero.y-a.v.y)-Math.hypot(hero.x-b.v.x,hero.y-b.v.y))[0];
 return n?{kind:'talk42',p:n.v,resident:n.p,label:'Поговорить · '+n.p.name}:null
};
interact35=function(){
 const a=action35();if(a?.kind!=='talk42')return interactBefore42();
 if(!safeInteraction41())return false;
 talk42={place:place37(),left:7,name:a.resident.name,job:a.resident.job,message:a.resident.hint};sound(330);return true
};
function clockLabel42(l){const n=Math.floor(l.minute);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
updateHUD=function(){
 hudBefore42();const el=$('#talk42');
 if(!playing||!beginning40()||!refs22||!world35()?.life42){if(el)el.hidden=true;return}
 const l=world35().life42,n=refs22.nodes;
 text22(n.chapter,(room41()?'Интерьер':road36()?'Тракт':'Область '+String(hero.stage).padStart(2,'0'))+' · '+clockLabel42(l));
 const active=talk42&&talk42.place===place37();if(el){el.hidden=!active;if(active){text22(el.querySelector('b'),talk42.name+' · '+talk42.job);text22(el.querySelector('p'),talk42.message)}}
};
