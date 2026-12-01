/* 0.58 — Small obligations: persistent civilian quests. */
const quests58={
 letter:{title:'Письмо плотника',from:'carpenter',to:'scribe54',reward:24,description:'Передайте запечатанное письмо Мартина Эдмунду в торговом городе.'},
 survey:{title:'Состояние тракта',from:'scribe54',to:'scribe54',reward:28,description:'Осмотрите межевой камень в середине Пепельного тракта и вернитесь к Эдмунду.'},
 food:{title:'Запас на дорогу',from:'keeper',to:'keeper',reward:16,description:'Передайте Освальду два дорожных пайка.'}
};
const names58={carpenter:'Мартин',scribe54:'Эдмунд',keeper:'Освальд'};
// 0.62 — personal memory: completed favors and direct injuries.
const personalIds62=['carpenter','farmer','keeper','smith54','baker54','scribe54','porter54'];
function validPersonal62(m){
 return record45(m)&&Object.entries(m).every(([id,n])=>personalIds62.includes(id)&&Number.isInteger(n)&&n>=1&&n<=3)
}
function rememberInjury62(id,h=hero){
 const w=world35(h);if(!w||!personalIds62.includes(id))return;
 const m=w.personal62??={};m[id]=Math.min(3,(m[id]??0)+1)
}
function personalStanding62(id,h=hero){
 if(!personalIds62.includes(id))return 0;
 const w=world35(h),states=w?.quests58?.states;
 const favors=Object.entries(quests58).filter(([key,s])=>states?.[key]===2&&(s.from===id||s.to===id)).length;
 return Math.max(-3,Math.min(3,favors-2*(w?.personal62?.[id]??0)))
}
function personalLine62(id,h=hero){
 const n=personalStanding62(id,h);
 if(n<0)return 'Я помню, что вы со мной сделали. Держитесь подальше.';
 if(n>0)return 'Благодарю за вашу помощь. Я её не забыл.';
 return ''
}
function validQuests58(q){return record45(q)&&q.v===1&&record45(q.states)&&Object.keys(q.states).length===3&&Object.keys(quests58).every(id=>[0,1,2].includes(q.states[id]))&&typeof q.surveyed==='boolean'&&(!q.surveyed||q.states.survey>0)&&(q.states.survey!==2||q.surveyed)&&(q.foodResolution64===undefined||q.foodResolution64==='donation'&&q.states.food===2)}
function journal58(h=hero){return beginning40(h)?world35(h)?.quests58:null}
function initJournal58(){if(!beginning40())return null;const w=world35();w.quests58??={v:1,states:{letter:0,survey:0,food:0},surveyed:false};return w.quests58}
function npc58(id){
 if(!beginning40()||road36())return null;
 if(hero.stage===1){const p=residentsPlan42().find(p=>p.id===id),v=p&&residentPose42(p);return v?.place===place37()&&!fleeing44(p)?{p,v}:null}
 if(hero.stage===2){if(room41()){const a=ownerInside56();return a?.p.id===id&&!townState55(id)?.fear?a:null}
 const p=townPlans54get().find(p=>p.id===id),v=p&&townPose54(p);return v&&!townState55(id)?.fear?{p,v}:null}
 return null
}
function nearQuestNpc58(id){
 const a=npc58(id);if(!a)return false;const l=hero.stage===1?law43():cityLaw55();
 return !l?.bounty&&!l?.pending.length&&Math.hypot(hero.x-a.v.x,hero.y-a.v.y)<=20&&clearLine(hero.x,hero.y,a.v.x,a.v.y)&&!foes.some(f=>f.hp>0&&Math.hypot(hero.x-f.x,hero.y-f.y)<25&&clearLine(hero.x,hero.y,f.x,f.y))
}
// 0.58.1 — terminal quest availability derived from persisted civilian deaths.
function questBlock581(id,h=hero){
 const q=journal58(h),spec=quests58[id];if(!q||!Object.hasOwn(quests58,id)||q.states[id]===2)return null;
 const w=world35(h),dead=n=>w?.life42?.people?.[n]?.hp44===0||w?.law55?.people?.[n]?.hp===0;
 if(dead(spec.to))return spec.to;
 if(q.states[id]===0&&dead(spec.from))return spec.from;
 return null
}
function questReady58(id){const q=journal58();return !questBlock581(id)&&q?.states[id]===1&&(id==='letter'||id==='survey'&&q.surveyed||id==='food'&&rationCount40()>=2)}
let questOpen58=false,holdSurvey58=0;
function questCommit58(id,mode){
 const spec=quests58[id],q=journal58();
 if(!spec||!q||questBlock581(id)||playing||!inventoryOpen19||!questOpen58||!['accept','claim'].includes(mode))return false;
 if(mode==='accept'?(q.states[id]!==0||!nearQuestNpc58(spec.from)):(!questReady58(id)||!nearQuestNpc58(spec.to)))return false;
 const next=structuredClone({...hero,foes,drops}),j=journal58(next);j.states[id]=mode==='accept'?1:2;
 if(mode==='claim'){next.gold+=spec.reward;if(id==='food')next.world35.rations40=rationCount40()-2}
 const a=saves.slice();a[slot]=next;if(!writeChronicles45(a))return false;
 world35().quests58=j;hero.gold=next.gold;world35().rations40=next.world35.rations40;saves=a;if(dialogueNpc65)dialogueNoticeText66(mode==='claim'?'Поручение выполнено · +'+spec.reward+' мон.':'Поручение принято');sound(mode==='claim'?540:330);inventory19('quests58');return true
}
function surveyPoint58(){const r=links36.find(r=>r.id==='ash-road');if(!r)return null;const x=Math.round((roadGate36(r,0).x+roadGate36(r,1).x)/2);return {x,y:roadY36(r,x)}}
function surveyTick58(dt){
 const q=journal58(),p=surveyPoint58();
 if(!playing||!q||questBlock581('survey')||q.states.survey!==1||q.surveyed||road36()?.id!=='ash-road'||!p||Math.hypot(hero.x-p.x,hero.y-p.y)>13||dodgeTime>0||attackWind>0||!clearLine(hero.x,hero.y,p.x,p.y)){holdSurvey58=0;return}
 holdSurvey58+=Math.min(.05,Math.max(0,dt));
 if(holdSurvey58>=.8-1e-6){
  const next=structuredClone({...hero,foes,drops});journal58(next).surveyed=true;const a=saves.slice();a[slot]=next;
  if(writeChronicles45(a)){q.surveyed=true;saves=a;sound(540)}holdSurvey58=0
 }
}
const questStartBefore58=start,questTickBefore58=battleTick,questInvBefore58=inventory19,questArtBefore58=combatArt,questHudBefore58=updateHUD,questInteractBefore58=interact35,questResumeBefore58=resume;
start=function(i){dialogueNotice66='';dialogueNpc65=null;holdSurvey58=0;questOpen58=false;const ret=questStartBefore58(i);if(playing&&initJournal58())save();return ret};
resume=function(){dialogueNotice66='';dialogueNpc65=null;holdSurvey58=0;questOpen58=false;return questResumeBefore58()};
battleTick=function(dt){const ret=questTickBefore58(dt);if(Number.isFinite(dt)&&dt>0)surveyTick58(dt);return ret};
// 0.61 — restitution via the city scribe; transactional and never clears criminal bounty.
const restitutionCost61=40;
function restitutionReason61(){
 const l=cityLaw55();
 if(!l||hero.stage!==2||playing||!inventoryOpen19||!questOpen58)return 'Откройте журнал у Эдмунда';
 if(l.bounty||l.pending.length)return 'Сначала урегулируйте розыск';
 if(!(l.notoriety60>0))return 'Долгов перед жителями нет';
 if(!nearQuestNpc58('scribe54'))return 'Подойдите к Эдмунду';
 if(hero.gold<restitutionCost61)return 'Недостаточно монет';
 return ''
}
function restitute61(){
 if(restitutionReason61())return false;
 const l=cityLaw55(),next=structuredClone({...hero,foes,drops});
 next.gold-=restitutionCost61;next.world35.law55.notoriety60--;
 const candidate=saves.slice();candidate[slot]=next;
 if(!writeChronicles45(candidate))return false;
 hero.gold=next.gold;l.notoriety60=next.world35.law55.notoriety60;saves=candidate;
 if(dialogueNpc65)dialogueNoticeText66('Взнос принят · −40 мон.');sound(330);inventory19('quests58');return true
}
function restitutionCard61(){
 const l=cityLaw55();if(hero.stage!==2||!l||!(l.notoriety60>0))return '';
 const reason=restitutionReason61();
 return '<article class="hc19-upgrade hc61-restitution"><div class="hc46-title"><b>Возмещение ущерба</b><span>Дурная слава: '+l.notoriety60+'</span></div><p>Взнос в городской фонд через Эдмунда уменьшает дурную славу на один пункт. Не заменяет штраф.</p><p>'+ (reason||'Доверие можно восстановить')+'</p><button class="hc19-purchase" '+(reason?'disabled':'')+' onclick="restitute61()">Внести '+restitutionCost61+' мон.</button></article>'
}
// 0.63 — personal service refusal and direct reconciliation.
function merchantRefuses63(kind,h=hero){
 const id=kind==='armor'?'smith54':kind==='food'?'baker54':null;
 return !!id&&personalStanding62(id,h)<0
}
const shopBefore63=nearShop54,actionBefore63=action35;
nearShop54=function(kind){return !merchantRefuses63(kind)&&shopBefore63(kind)};
action35=function(){
 const a=actionBefore63();
 if(a?.kind==='talk54'&&a.shop&&merchantRefuses63(a.shop))return {...a,shop:null,label:'Поговорить · '+a.resident.name};
 return a
};
const reconciliationCost63=25;
function reconciliationReason63(id){
 if(!personalIds62.includes(id)||!(world35()?.personal62?.[id]>0))return 'Нет личной обиды';
 if(playing||!inventoryOpen19||!questOpen58||!nearQuestNpc58(id))return 'Подойдите к жителю вне боя и розыска';
 if(hero.gold<reconciliationCost63)return 'Недостаточно монет';
 return ''
}
function reconcile63(id){
 if(reconciliationReason63(id))return false;
 const next=structuredClone({...hero,foes,drops}),m=next.world35.personal62;
 next.gold-=reconciliationCost63;
 if(--m[id]===0)delete m[id];
 const a=saves.slice();a[slot]=next;
 if(!writeChronicles45(a))return false;
 hero.gold=next.gold;world35().personal62=m;saves=a;if(dialogueNpc65)dialogueNoticeText66('Личный ущерб возмещён · −25 мон.');sound(330);inventory19('quests58');return true
}
function reconciliationCards63(only=null){
 const m=world35()?.personal62;if(!m)return '';
 return personalIds62.filter(id=>(only===null||only===id)&&m[id]>0&&npc58(id)&&nearQuestNpc58(id)).map(id=>{
  const n=npc58(id),reason=reconciliationReason63(id);
  return '<article class="hc19-upgrade hc63-reconcile"><div class="hc46-title"><b>Примирение · '+n.p.name+'</b><span>Отношение '+personalStanding62(id)+'</span></div><p>Личное возмещение за нанесённый ущерб. Не снимает розыск и городскую дурную славу.</p><button class="hc19-purchase" '+(reason?'disabled':'')+' onclick="reconcile63(\''+id+'\')">Возместить '+reconciliationCost63+' мон.</button></article>'
 }).join('')
}
// 0.64 — alternate resolution of the provision request.
const supplyDonation64=10;
function canDonate64(){
 const q=journal58();
 return !!q&&q.states.food===1&&!questBlock581('food')&&!playing&&inventoryOpen19&&questOpen58&&nearQuestNpc58('keeper')&&hero.gold>=supplyDonation64
}
function donateSupply64(){
 if(!canDonate64())return false;
 const next=structuredClone({...hero,foes,drops}),j=journal58(next);
 j.states.food=2;j.foodResolution64='donation';next.gold-=supplyDonation64;
 const a=saves.slice();a[slot]=next;
 if(!writeChronicles45(a))return false;
 hero.gold=next.gold;world35().quests58=j;saves=a;if(dialogueNpc65)dialogueNoticeText66('Закупка оплачена · −10 мон.');sound(330);inventory19('quests58');return true
}
function donationButton64(id,state,blocked){
 if(id!=='food'||state!==1||blocked)return '';
 return '<p>Или помогите закупить припасы: 10 монет без денежной награды.</p><button class="hc19-secondary" '+(canDonate64()?'':'disabled')+' onclick="donateSupply64()">Оплатить закупку · 10 мон.</button>'
}
function questCard58(id){
 const spec=quests58[id],q=journal58(),state=q.states[id],ready=questReady58(id),accept=state===0,allowed=accept?nearQuestNpc58(spec.from):ready&&nearQuestNpc58(spec.to);
 const blocked=questBlock581(id);
 const status=blocked?(state===0?'Недоступно':'Провалено'):state===2?'Выполнено':accept?'Доступно':ready?'Можно сдать':'В процессе';
 const hint=blocked?'Погиб: '+names58[blocked]:state===2?(id==='food'&&q.foodResolution64==='donation'?'Закупка оплачена':'Награда получена'):accept?'Получить: '+names58[spec.from]:id==='survey'&&!q.surveyed?'Межевой камень на Пепельном тракте':id==='food'&&!ready?'Припасы '+rationCount40()+'/2':'Сдать: '+names58[spec.to];
 return '<article class="hc19-upgrade hc58-quest"><div class="hc46-title"><b>'+spec.title+'</b><span>'+status+'</span></div><p>'+spec.description+'</p><p>'+hint+(id==='food'&&q.foodResolution64==='donation'?'':' · '+spec.reward+' мон.')+'</p>'+(state===2||blocked?'':'<button class="hc19-purchase" '+(allowed?'':'disabled')+' onclick="questCommit58(\''+id+'\',\''+(accept?'accept':'claim')+'\')">'+(accept?'Принять поручение':'Получить награду')+'</button>')+donationButton64(id,state,blocked)+'</article>'
}
// 0.65 — contextual conversations, reusing verified quest transactions.
let dialogueNpc65=null;
function dialogueQuests65(id,h=hero){
 const q=journal58(h);if(!q)return [];
 return Object.keys(quests58).filter(key=>{
  const s=quests58[key],state=q.states[key];
  return !questBlock581(key,h)&&(state===0&&s.from===id||state===1&&s.to===id)
 })
}
function dialogueAvailable65(id){
 return personalIds62.includes(id)&&nearQuestNpc58(id)&&
 (dialogueQuests65(id).length>0||world35()?.personal62?.[id]>0||id==='scribe54'&&cityLaw55()?.notoriety60>0)
}
let dialogueNotice66='';
function dialogueNoticeText66(text){dialogueNotice66=text;return text}
function renderDialogue65(id){
 const n=npc58(id);if(!n||!nearQuestNpc58(id))return false;
 const line=personalLine62(id)||n.p.hint,quests=dialogueQuests65(id);
 questOpen58=true;
 panel(n.p.name,'<section class="hc65-dialogue"><div class="eyebrow">'+n.p.job+'</div><p class="hc65-line">'+line+'</p>'+(dialogueNotice66?'<p role="status" class="hc66-notice">'+dialogueNotice66+'</p>':'')+'<div class="hc65-actions">'+quests.map(questCard58).join('')+(id==='scribe54'?restitutionCard61():'')+reconciliationCards63(id)+'</div><button class="hc19-secondary" onclick="dialogueNpc65=null;inventory19(\'quests58\')">Все поручения</button><button class="primary hc19-return" onclick="resume()">Закончить разговор</button></section>');
 inventoryOpen19=true;questOpen58=true;dialogueNpc65=id;
 const back=$('#menu .back');if(back){back.onclick=resume;back.textContent='‹ Закончить разговор'}
 return true
}
function openDialogue65(id){
 if(!safeInteraction41()||!dialogueAvailable65(id))return false;
 dialogueNotice66='';save();playing=false;keys={};document.body.classList.remove('play');inventoryOpen19=true;questOpen58=true;
 if(renderDialogue65(id))return true;
 resume();return false
}
inventory19=function(tab='gear'){
 questOpen58=false;
 if(!beginning40())return questInvBefore58(tab);
 const active=dialogueNpc65;dialogueNpc65=null;
 const ret=questInvBefore58(tab==='quests58'?'gear':tab);
 if(!inventoryOpen19||!journal58())return ret;
 if(tab==='quests58'){
  questOpen58=true;
  if(active&&renderDialogue65(active))return ret;
  panel('Поручения жителей','<p class="hc19-intro">Получайте и сдавайте задания рядом с жителями. Награда выдаётся один раз.</p>'+Object.keys(quests58).map(questCard58).join('')+restitutionCard61()+reconciliationCards63()+'<button class="hc19-secondary" onclick="inventory19(\'gear\')">Снаряжение</button><button class="primary hc19-return" onclick="resume()">Вернуться в бой</button>');
  inventoryOpen19=true;questOpen58=true;const back=$('#menu .back');if(back)back.onclick=()=>inventory19('gear')
 }else if(tab==='gear'){
  const el=$('#menu .hc19-gearstats');if(el)el.insertAdjacentHTML('afterend','<button class="hc19-secondary" onclick="inventory19(\'quests58\')">Поручения жителей · '+Object.keys(quests58).filter(id=>journal58().states[id]===1&&!questBlock581(id)).length+'</button>')
 }return ret
};
interact35=function(){
 const a=action35();if(a?.resident&&!a.shop&&['talk42','talk54','talk56'].includes(a.kind)&&openDialogue65(a.resident.id))return true;
 const previous=talk42,ok=questInteractBefore58();if(ok&&talk42&&talk42!==previous&&a?.resident){const line=personalLine62(a.resident.id);if(line)talk42.message=line}if(ok&&talk42&&talk42!==previous&&a?.resident&&journal58()&&Object.entries(quests58).some(([id,s])=>s.from===a.resident.id&&journal58().states[id]===0&&!questBlock581(id)))talk42.message+=' У меня есть поручение. Откройте журнал в снаряжении.';return ok
};
combatArt=function(){
 questArtBefore58();const q=journal58(),p=surveyPoint58();
 if(!playing||!q||questBlock581('survey')||q.states.survey!==1||q.surveyed||road36()?.id!=='ash-road'||!p)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));rect(p.x-5,p.y-2,10,3,'#45483b');poly([[p.x-3,p.y],[p.x-3,p.y-11],[p.x,p.y-15],[p.x+4,p.y-11],[p.x+4,p.y]],'#8f8c79');rect(p.x-2,p.y-10,2,9,'#b9b49b');rect(p.x-2,p.y-20,5,5,'#c8af79');if(holdSurvey58>0){rect(p.x-7,p.y-24,14,2,'#3b3e31');rect(p.x-7,p.y-24,14*holdSurvey58/.8,2,'#d7c59b')}}finally{g.restore()}
};
updateHUD=function(){
 questHudBefore58();const q=journal58(),p=surveyPoint58();
 if(playing&&refs22&&!questBlock581('survey')&&q?.states.survey===1&&!q.surveyed&&road36()?.id==='ash-road'&&p){const n=refs22.nodes;text22(n.objective,'Осмотрите межевой камень');text22(n.count,Math.round(Math.hypot(hero.x-p.x,hero.y-p.y))+' ед.');meter22(n.progress,holdSurvey58/.8*100)}
};

// 0.76 — one restorative stay per shelter per chronicle.
function validRested76(m){
 return record45(m)&&Object.entries(m).every(([id,v])=>v===true&&[3,4].some(t=>roomsOuter75(t).some(r=>r.id===id&&r.house.variant==='inn')))
}
function restPoint76(r=room41()){
 return r?.house?.outer74&&r.house.variant==='inn'?{x:78,y:79}:null
}
function restReady76(){
 const r=room41(),p=restPoint76(r);
 return !!p&&safeInteraction41()&&hero.hp<100&&rationCount40()>0&&!world35().rested76?.[r.id]&&Math.hypot(hero.x-p.x,hero.y-p.y)<=12&&clearLine(hero.x,hero.y,p.x,p.y)
}
function rest76(){
 if(!restReady76())return false;
 const r=room41(),next=structuredClone({...hero,foes,drops});
 next.hp=Math.min(100,next.hp+45);next.world35.rations40=rationCount40()-1;
 (next.world35.rested76??={})[r.id]=true;
 const a=saves.slice();a[slot]=next;if(!writeChronicles45(a))return false;
 hero.hp=next.hp;world35().rations40=next.world35.rations40;world35().rested76=next.world35.rested76;saves=a;sound(540);return true
}
const actionBefore76=action35,interactBefore76=interact35,artBefore76=combatArt;
action35=function(){
 const old=actionBefore76();if(old)return old;
 return restReady76()?{kind:'rest76',p:restPoint76(),label:'Отдохнуть · 1 паёк / +45 здоровья'}:null
};
interact35=function(){return action35()?.kind==='rest76'?rest76():interactBefore76()};
combatArt=function(){
 artBefore76();if(!playing)return;const r=room41(),p=restPoint76(r);if(!p)return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 const used=world35().rested76?.[r.id];rect(p.x-5,p.y-2,10,3,'#493f32');rect(p.x-4,p.y-2,8,1,used?'#777363':'#c3ac76');
 }finally{g.restore()}
};

// 0.77 — outer district inhabitants. Persistent route progress, injury and death.
const outerPeople77=[
 {id:'miller77',name:'Альбрехт',job:'Кладовщик',t:3,home:[-122,-131],work:[-94,30],hint:'В дорожном складе оставляют припасы для путников.'},
 {id:'host77',name:'Ингрид',job:'Смотрительница приюта',t:3,home:[-185,382],work:[-150,330],hint:'Отдохните в приюте, если есть дорожный паёк.'},
 {id:'porter77',name:'Рудольф',job:'Носильщик',t:4,home:[402,-131],work:[410,-55],hint:'Северные склады снабжают город.'},
 {id:'keeper77',name:'Агнес',job:'Смотрительница приюта',t:4,home:[345,390],work:[370,335],hint:'Южный приют открыт для путешественников.'}
];
const outerPlans77=new Map();
function segment77(a,b,t){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2));
 for(let i=0;i<=n;i++)if(solidAt(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,t,1))return false;
 return true
}
function plans77(t){
 if(outerPlans77.has(t))return outerPlans77.get(t);
 const out=[];
 for(const p of outerPeople77.filter(p=>p.t===t)){
  const h=cityPlan(t).houses.find(h=>h.outer74&&h.x===p.home[0]&&h.y===p.home[1]);
  if(!h)continue;
  const a={x:Math.round(h.x+h.w/2),y:h.y+h.h+15},b=findPoint35(t,...p.work,3);
  if(!b||solidAt(a.x,a.y,t,2))continue;
  const raw=[a,...pathTo(a.x,a.y,b.x,b.y,t),b],route=[a];let i=0;
  while(i<raw.length-1){
   let j=raw.length-1;while(j>i&&!segment77(raw[i],raw[j],t))j--;
   if(j===i)break;
   if(Math.hypot(raw[i].x-raw[j].x,raw[i].y-raw[j].y)>.01)route.push(raw[j]);i=j
  }
  if(i!==raw.length-1||route.length<2)continue;
  const cum=[0];for(let j=1;j<route.length;j++)cum.push(cum[j-1]+Math.hypot(route[j].x-route[j-1].x,route[j].y-route[j-1].y));
  out.push({...p,route,cum,length:cum.at(-1)})
 }
 outerPlans77.set(t,out);return out
}
function validOuter77(m){
 return record45(m)&&Object.entries(m).every(([id,s])=>outerPeople77.some(p=>p.id===id)&&record45(s)&&finite45(s.d,0,10000)&&finite45(s.hp,0,10)&&finite45(s.fear,0,25))
}
function outerState77(p,h=hero){
 const w=world35(h);if(!w)return null;
 w.outer77??={};return w.outer77[p.id]??={d:0,hp:10,fear:0}
}
function outerPose77(p,h=hero){
 const s=outerState77(p,h);if(!s||s.hp<=0)return null;
 const day=working42(world35(h)?.life42?.minute??480)&&s.fear<=0,d=Math.min(p.length,s.d);
 if(!day&&d<=.001)return null;
 let j=1;while(j<p.cum.length-1&&p.cum[j]<d)j++;
 const a=p.route[j-1],b=p.route[j],k=(d-p.cum[j-1])/(p.cum[j]-p.cum[j-1]);
 return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,angle:Math.atan2(b.y-a.y,b.x-a.x)+(day?0:Math.PI),moving:day?d<p.length-.001:d>.001,distance:d}
}
function visibleOuter77(){
 if(!playing||!beginning40()||hero.stage<3||hero.stage>4||road36()||room41())return [];
 return plans77(hero.stage).map(p=>({p,v:outerPose77(p)})).filter(a=>a.v)
}
function tickOuter77(dt){
 if(!playing||!beginning40()||!Number.isFinite(dt)||dt<=0)return;
 const step=Math.min(.05,dt),day=working42(world35()?.life42?.minute??480);
 for(const t of [3,4])for(const p of plans77(t)){
  const s=outerState77(p);if(!s.hp)continue;s.fear=Math.max(0,s.fear-step);
  const target=day&&s.fear<=0?p.length:0,d=target-s.d;
  s.d+=Math.sign(d)*Math.min(Math.abs(d),step*(s.fear>0?30:18))
 }
}
const tickBefore77=battleTick,addBefore77=addResidents42,actionBefore77=action35,interactBefore77=interact35,swingBefore77=swing;
battleTick=function(dt){const ret=tickBefore77(dt);tickOuter77(dt);return ret};
addResidents42=function(objects){
 addBefore77(objects);for(const {p,v} of visibleOuter77())objects.push([v.y,()=>drawPerson47(v.x,v.y,{role:p.id,weapon:-1,angle:v.angle,moving:v.moving,distance:v.distance})])
};
action35=function(){
 const old=actionBefore77();if(old)return old;
 const a=visibleOuter77().filter(({v})=>Math.hypot(hero.x-v.x,hero.y-v.y)<=17&&clearLine(hero.x,hero.y,v.x,v.y)).sort((a,b)=>Math.hypot(hero.x-a.v.x,hero.y-a.v.y)-Math.hypot(hero.x-b.v.x,hero.y-b.v.y))[0];
 return a?{kind:'talk77',p:a.v,resident:a.p,label:'Поговорить · '+a.p.name}:null
};
interact35=function(){
 const a=action35();if(a?.kind!=='talk77')return interactBefore77();
 if(!safeInteraction41())return false;
 talk42={place:place37(),left:7,name:a.resident.name,job:a.resident.job,message:a.resident.hint};sound(330);return true
};
swing=function(){
 const before=foes.map(f=>f.hp);swingBefore77();
 if(hero.weapon===-1&&foes.some((f,i)=>f.hp<before[i]))return;
 const targets=visibleOuter77().filter(({v})=>hitGeometry49(hero.x,hero.y,attackFacing,v.x,v.y,weapon49()));
 targets.sort((a,b)=>Math.hypot(hero.x-a.v.x,hero.y-a.v.y)-Math.hypot(hero.x-b.v.x,hero.y-b.v.y));
 for(const {p,v} of hero.weapon===-1?targets.slice(0,1):targets){
  const witness=visibleOuter77().find(a=>a.p.id!==p.id&&Math.hypot(a.v.x-hero.x,a.v.y-hero.y)<=95&&clearLine(a.v.x,a.v.y,hero.x,hero.y));
  const s=outerState77(p);s.hp=Math.max(0,s.hp-Math.max(1,(hero.weapon===-1?1:items[hero.weapon].power)+(hero.talent||0)));s.fear=25;
  report79(hero.stage,witness?.p.id||(s.hp>0?p.id:null),s.hp===0);
  fx.push(materialEvent51({x:v.x,y:v.y,t:.38,kind:'hit',angle:attackFacing,weapon:Math.max(0,hero.weapon)},'cloth'));save()
 }
};

// 0.79 — distinct outer jurisdictions, surviving witnesses, restitution.
function validLaw79(m){
 return record45(m)&&Object.entries(m).every(([t,l])=>['3','4'].includes(t)&&record45(l)&&Number.isSafeInteger(l.bounty)&&l.bounty>=0&&l.bounty<=1e9&&Array.isArray(l.pending)&&l.pending.length<=1000&&l.pending.every(q=>record45(q)&&outerPeople77.some(p=>p.id===q.witness&&p.t===Number(t))&&finite45(q.left,0,4)&&[40,100].includes(q.fine)))
}
function law79(t=hero.stage,h=hero,create=false){
 const w=world35(h);if(!w||![3,4].includes(t))return null;
 if(!create)return w.law79?.[t]||null;
 return (w.law79??={})[t]??={bounty:0,pending:[]}
}
function report79(t,witness,fatal,h=hero){
 if(!witness||!outerPeople77.some(p=>p.id===witness&&p.t===t))return false;
 const l=law79(t,h,true);if(!l||l.pending.length>=1000)return false;
 l.pending.push({witness,left:4,fine:fatal?100:40});return true
}
function tickLaw79(dt){
 if(!playing||!beginning40()||!Number.isFinite(dt)||dt<=0)return;
 const step=Math.min(.05,dt);let changed=false;
 for(const t of [3,4]){
  const l=law79(t);if(!l)continue;
  for(const q of l.pending){
   q.left=Math.max(0,q.left-step);
   if(q.left<=1e-6&&world35().outer77?.[q.witness]?.hp>0){l.bounty=Math.min(1e9,l.bounty+q.fine);changed=true}
  }
  const n=l.pending.length;l.pending=l.pending.filter(q=>q.left>1e-6);changed=changed||n!==l.pending.length
 }
 if(changed)save()
}
function wanted79(t=hero.stage,h=hero){const l=law79(t,h);return !!(l&&(l.bounty>0||l.pending.length))}
function pay79(){
 const a=action35(),l=law79();
 if(a?.kind!=='fine79'||!safeInteraction41()||!l||l.pending.length||!l.bounty||hero.gold<l.bounty)return false;
 const next=structuredClone({...hero,foes,drops});next.gold-=l.bounty;next.world35.law79[hero.stage].bounty=0;
 const candidate=saves.slice();candidate[slot]=next;if(!writeChronicles45(candidate))return false;
 hero.gold=next.gold;l.bounty=0;saves=candidate;sound(330);return true
}
const tickBefore79=battleTick,actionBefore79=action35,interactBefore79=interact35,restBefore79=restReady76;
battleTick=function(dt){const ret=tickBefore79(dt);tickLaw79(dt);return ret};
restReady76=function(){return !wanted79()&&restBefore79()};
action35=function(){
 const a=actionBefore79();if(a?.kind!=='talk77')return a;
 const l=law79();if(!l||(!l.bounty&&!l.pending.length))return a;
 if(l.pending.length)return {...a,label:'Сообщение о нападении'};
 return {...a,kind:'fine79',label:'Возместить ущерб · '+l.bounty+' мон.'}
};
interact35=function(){
 if(action35()?.kind==='fine79')return pay79();
 return interactBefore79()
};


// 0.80 — outer watch, collision-aware patrol and nonlethal enforcement interaction.
const patrolPlans80=new Map(),watchRoutes80=new Map();
function patrol80(t){
 if(patrolPlans80.has(t))return patrolPlans80.get(t);
 const a=findPoint35(t,214,145,3),b=findPoint35(t,214,350,3);
 const p=a&&b&&pathTo(a.x,a.y,b.x,b.y,t).length?[a,b]:[];
 patrolPlans80.set(t,p);return p
}
function validWatch80(m){
 return record45(m)&&Object.entries(m).every(([t,g])=>['3','4'].includes(t)&&record45(g)&&finite45(g.x,-300,600)&&finite45(g.y,-300,500)&&finite45(g.angle,-Math.PI,Math.PI)&&finite45(g.hp,0,18)&&[0,1].includes(g.patrol)&&finite45(g.replacement,0,30))
}
function watch80(t=hero.stage,create=false){
 const w=world35();if(!w||![3,4].includes(t))return null;
 const p=patrol80(t);if(!p.length)return null;
 if(!create)return w.watch80?.[t]||null;
 return (w.watch80??={})[t]??={...p[0],angle:Math.PI/2,hp:18,patrol:1,replacement:0}
}
function localWatch80(){
 return playing&&beginning40()&&[3,4].includes(hero.stage)&&!road36()&&!room41()
}
function route80(g,target,t){
 if(segment77(g,target,t))return [{x:target.x,y:target.y}];
 const raw=[g,...pathTo(g.x,g.y,target.x,target.y,t),target],out=[];let i=0;
 while(i<raw.length-1){
  let j=raw.length-1;while(j>i&&!segment77(raw[i],raw[j],t))j--;
  if(j===i)return [];
  if(Math.hypot(raw[i].x-raw[j].x,raw[i].y-raw[j].y)>.01)out.push({x:raw[j].x,y:raw[j].y});i=j
 }return out
}
function tickWatch80(dt){
 if(!localWatch80()||!Number.isFinite(dt)||dt<=0)return;
 const t=hero.stage,g=watch80(t,true),p=patrol80(t),step=Math.min(.05,dt);
 if(!g)return;
 if(g.hp<=0){
  g.replacement=Math.max(0,g.replacement-step);
  if(g.replacement===0&&Math.hypot(hero.x-p[0].x,hero.y-p[0].y)>85){Object.assign(g,{...p[0],hp:18,patrol:1});watchRoutes80.delete(t);save()}return
 }
 const l=law79(t),seen=!!l?.bounty&&Math.hypot(hero.x-g.x,hero.y-g.y)<=105&&segment77(g,hero,t);
 const target=seen?hero:p[g.patrol],d=Math.hypot(target.x-g.x,target.y-g.y);
 if(seen&&d<13){watchRoutes80.delete(t);return}
 if(!seen&&d<3){g.patrol=1-g.patrol;watchRoutes80.delete(t);return}
 let r=watchRoutes80.get(t);
 if(!r||r.g!==g||r.seen!==seen||Math.hypot(r.x-target.x,r.y-target.y)>8){
  r={g,seen,x:target.x,y:target.y,points:route80(g,target,t)};watchRoutes80.set(t,r)
 }
 const v=r.points[0];if(!v)return;
 const dx=v.x-g.x,dy=v.y-g.y,n=Math.hypot(dx,dy),s=Math.min(n,step*(seen?30:18));
 if(n<.001){r.points.shift();return}
 const a={x:g.x+dx/n*s,y:g.y+dy/n*s};
 if(segment77(g,a,t)){g.x=a.x;g.y=a.y;g.angle=Math.atan2(dy,dx);if(s>=n-.001)r.points.shift()}else watchRoutes80.delete(t)
}
const tickBefore80=battleTick,addBefore80=addResidents42,actionBefore80=action35,interactBefore80=interact35,swingBefore80=swing,startBefore80=start;
start=function(i){watchRoutes80.clear();return startBefore80(i)};
battleTick=function(dt){const ret=tickBefore80(dt);tickWatch80(dt);return ret};
addResidents42=function(objects){
 addBefore80(objects);if(!localWatch80())return;const g=watch80();
 if(g?.hp>0)objects.push([g.y,()=>drawPerson47(g.x,g.y,{role:'watch48',body:'mail',head:'helmet',weapon:0,angle:g.angle,moving:!!watchRoutes80.get(hero.stage)?.points.length,distance:g.x+g.y,phase:watchCombat81.get(hero.stage)?.wind>0?'wind':'idle',progress:1-(watchCombat81.get(hero.stage)?.wind||0)/.75})])
};
action35=function(){
 const old=actionBefore80();if(!localWatch80())return old;
 const g=watch80(),l=law79();
 if(g?.hp>0&&Math.hypot(hero.x-g.x,hero.y-g.y)<=17&&clearLine(hero.x,hero.y,g.x,g.y)&&(!old||old.kind==='talk77'||old.kind==='fine79'))
  return l?.bounty&&!l.pending.length?{kind:'fine79',p:g,label:'Стражник · штраф '+l.bounty+' мон.'}:{kind:'watchTalk80',p:g,label:'Поговорить · Стражник'};
 return old
};
interact35=function(){
 if(action35()?.kind!=='watchTalk80')return interactBefore80();
 if(!safeInteraction41())return false;
 talk42={place:place37(),left:7,name:'Стражник',job:'Дозор',message:wanted79()?'Дождитесь решения по сообщению.':'На тракте будьте осторожны.'};sound(330);return true
};
swing=function(){
 const before=foes.map(f=>f.hp);swingBefore80();
 if(!localWatch80()||hero.weapon===-1&&foes.some((f,i)=>f.hp<before[i]))return;
 const g=watch80();if(!g||g.hp<=0||!hitGeometry49(hero.x,hero.y,attackFacing,g.x,g.y,weapon49()))return;
 g.hp=Math.max(0,g.hp-Math.max(1,(hero.weapon===-1?1:items[hero.weapon].power)+(hero.talent||0)));
 if(!g.hp){g.replacement=30;watchRoutes80.delete(hero.stage)}
 const l=law79(hero.stage,hero,true);l.bounty=Math.min(1e9,l.bounty+(g.hp?40:100));
 fx.push(materialEvent51({x:g.x,y:g.y,t:.38,kind:'hit',angle:attackFacing,weapon:Math.max(0,hero.weapon)},'metal'));save()
};

// 0.81 — telegraphed outer watch attacks. Transient combat phase never survives reload.
const watchCombat81=new Map();
function phaseWatch81(t){
 const g=watch80(t);let s=watchCombat81.get(t);
 if(!s||s.g!==g){s={g,wind:0,recover:0,angle:0};watchCombat81.set(t,s)}return s
}
function tickCombat81(dt){
 if(!localWatch80()||!Number.isFinite(dt)||dt<=0){watchCombat81.clear();return false}
 const t=hero.stage,g=watch80(t,true);if(!g||g.hp<=0||!law79(t)?.bounty){watchCombat81.delete(t);return false}
 const s=phaseWatch81(t),step=Math.min(.05,dt),dist=Math.hypot(hero.x-g.x,hero.y-g.y);
 s.recover=Math.max(0,s.recover-step);
 if(s.wind>0){
  s.wind=Math.max(0,s.wind-step);
  if(s.wind<=1e-6){
   s.wind=0;s.recover=1.2;
   fx.push({x:g.x,y:g.y,t:.2,kind:'guardArc48',a:s.angle});
   if(dist<=24&&segment77(g,hero,t)&&Math.cos(Math.atan2(hero.y-g.y,hero.x-g.x)-s.angle)>.5&&dodgeTime<=0&&!parryImpact32(g)){
    hero.hp=Math.max(0,hero.hp-hurtAmount46(9));fx.push(materialEvent51({x:hero.x,y:hero.y,t:.3,kind:'hurt',angle:s.angle},heroMaterial51()))
   }
  }return true
 }
 if(dist<=20&&segment77(g,hero,t)){
  if(s.recover<=0){s.angle=g.angle=Math.atan2(hero.y-g.y,hero.x-g.x);s.wind=.75;watchRoutes80.delete(t)}
  return true
 }
 return false
}
const tickWatchBefore81=tickWatch80,startBefore81=start,artBefore81=combatArt;
start=function(i){watchCombat81.clear();return startBefore81(i)};
tickWatch80=function(dt){if(!tickCombat81(dt))return tickWatchBefore81(dt)};
combatArt=function(){
 artBefore81();if(!localWatch80())return;const g=watch80(),s=watchCombat81.get(hero.stage);
 if(!g||g.hp<=0||!s||s.g!==g||s.wind<=0)return;
 const x=g.x,y=g.y,a=s.angle;
 // World-space telegraph, same palette as city guard attacks.
 drawWarning81(x,y,a,s.wind)
};
function drawWarning81(x,y,a,wind){
 const ctx=g; // canvas context; shadowing guard variables avoided here
 ctx.save();try{
  ctx.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
  ctx.fillStyle='rgba(151,57,38,.22)';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,24,a-Math.PI/3,a+Math.PI/3);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b46146';ctx.lineWidth=1;ctx.stroke();
  rect(x-5,y-34,10,2,'#48372d');rect(x-5,y-34,10*(1-wind/.75),2,'#e1ba7c')
 }finally{ctx.restore()}
}


// 0.87 — seeded chronicle and society kernel. The historical map remains a compatibility fixture.
const origins87=[
 ['peasant','Крестьянин',5,2,'farmer','Родственник'],
 ['smith','Ученик кузнеца',9,1,'carpenter','Наставник'],
 ['orphan','Сирота',0,0,'keeper','Знакомый'],
 ['merchant','Купеческий сын',24,2,'baker54','Деловой знакомый'],
 ['exile','Изгнанник',2,1,'porter54','Знакомый'],
 ['refugee','Беженец',1,1,'keeper','Бывший сосед'],
 ['noble','Обедневший дворянин',16,0,'scribe54','Знакомый семьи'],
 ['deserter','Дезертир',3,1,'porter54','Бывший сослуживец'],
 ['hunter','Лесной охотник',4,3,'farmer','Знакомый'],
 ['scribe','Ученик писаря',8,1,'scribe54','Наставник']
];
const classes87=[
 ['warrior','Воин','melee'],['hunter','Охотник','survival'],['artisan','Ремесленник','craft'],
 ['rogue','Разбойник','stealth'],['merchant','Торговец','trade'],['wanderer','Странник','explore']
];
const skillIds87=['melee','survival','craft','stealth','trade','explore'];
const skillNames87={melee:'Владение оружием',survival:'Выживание',craft:'Ремесло',stealth:'Скрытность',trade:'Торговля',explore:'Исследование'};
const realmNames87=['Вельмарк','Остерхольм','Рейвенвальд','Эшфорд'];
const settlementNames87=[['Берёзовый брод','Мшистый дол','Серый хутор'],['Каменный рынок','Старые ворота','Воронья пристань'],['Высокий вал','Дубовая крепость','Речной предел'],['Королевский Холм','Белый престол','Чернокамень']];
const rulerNames87=['Эдрик','Матильда','Рейнард','Адела','Готфрид','Элеонора','Альрик','Изольда'];
const climates87=['лес','равнина','холмы','болотистый край'];
function rng87(seed){
 let x=seed>>>0;
 return ()=>{x=(x+0x6D2B79F5)>>>0;let v=Math.imul(x^(x>>>15),x|1);v^=v+Math.imul(v^(v>>>7),v|61);return ((v^(v>>>14))>>>0)/4294967296}
}
function generateSociety87(seed){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('invalid world seed');
 const r=rng87(seed),pick=a=>a[Math.floor(r()*a.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));
 const o=pick(origins87),c=pick(classes87),names=rulerNames87.slice(),person=()=>names.splice(Math.floor(r()*names.length),1)[0];
 const king=person(),regions=[0,1].map((i)=>({id:i,governor:person(),tax:int(5,12),treasury:int(60,160)}));
 const settlements=settlementNames87.map((a,i)=>({id:i+1,name:pick(a),region:i<2?0:1,mayor:person(),climate:pick(climates87),population:int(12+i*16,24+i*24),grain:int(35+i*15,90+i*25),treasury:int(30+i*20,90+i*40),yield:int(8+i*3,20+i*4),tax:int(4,10)}));
 const skills=Object.fromEntries(skillIds87.map(id=>[id,id===c[2]?1:0]));
 return {v:1,seed,origin:o[0],classId:c[0],skills,contact:{id:o[4],relation:o[5]},realm:{name:pick(realmNames87),king,tax:int(4,9),treasury:int(180,400)},regions,settlements,day:0,lastMinute:480}
}
function validSociety87(s){
 if(!record45(s)||s.v!==1||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295)return false;
 const ref=generateSociety87(s.seed),nat=(v,max=1e9)=>Number.isInteger(v)&&v>=0&&v<=max;
 if(s.origin!==ref.origin||s.classId!==ref.classId||!record45(s.skills)||Object.keys(s.skills).length!==skillIds87.length||!skillIds87.every(id=>nat(s.skills[id],100000))||!record45(s.contact)||s.contact.id!==ref.contact.id||s.contact.relation!==ref.contact.relation)return false;
 if(!record45(s.realm)||s.realm.name!==ref.realm.name||s.realm.king!==ref.realm.king||s.realm.tax!==ref.realm.tax||!nat(s.realm.treasury))return false;
 if(!Array.isArray(s.regions)||s.regions.length!==2||!s.regions.every((v,i)=>record45(v)&&v.id===i&&v.governor===ref.regions[i].governor&&v.tax===ref.regions[i].tax&&nat(v.treasury)))return false;
 return Array.isArray(s.settlements)&&s.settlements.length===4&&s.settlements.every((v,i)=>record45(v)&&['id','name','region','mayor','climate','yield','tax','population'].every(k=>v[k]===ref.settlements[i][k])&&nat(v.grain,10000)&&nat(v.treasury))&&nat(s.day,10000000)&&finite45(s.lastMinute,0,1440)
}
function societyDay87(s){
 const cap=n=>Math.min(1e9,n);
 for(const town of s.settlements){
  const reg=s.regions[town.region],food=Math.ceil(town.population/4);
  town.grain=Math.max(0,Math.min(10000,town.grain+town.yield-food));
  const revenue=Math.floor(town.population*town.tax/100),regional=Math.floor(revenue*reg.tax/100),royal=Math.floor(regional*s.realm.tax/100);
  town.treasury=cap(town.treasury+revenue-regional);reg.treasury=cap(reg.treasury+regional-royal);s.realm.treasury=cap(s.realm.treasury+royal)
 }
 s.day=Math.min(10000000,s.day+1)
}
function startSeeded87(i,seed){
 if(saveStatus45.locked||!Number.isInteger(i)||i<0||i>=saves.length||saves[i])return false;
 if(seed===undefined){const a=new Uint32Array(1);crypto.getRandomValues(a);seed=a[0]}
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)return false;
 const p=worldPlan35(1);if(!p.cache||!p.east||!p.west||supplies40().length!==2)return false;
 const society=generateSociety87(seed),o=origins87.find(o=>o[0]===society.origin);
 const w={v:1,regions:{},cacheTaken:false,beginning40:1,taken40:{},rations40:o[3],society87:society};
 const next=saves.slice();next[i]={x:35,y:145,hp:100,level:1,gold:o[2],kills:0,stage:1,talent:0,bag:[],weapon:-1,xp:0,foes:bandits40(),world35:w};
 if(!writeChronicles45(next))return false;saves=next;start(i);return true
}
const tickBefore87=battleTick,slotsBefore87=slots,invBefore87=inventory19;
battleTick=function(dt){
 const ret=tickBefore87(dt),s=world35()?.society87,l=world35()?.life42;
 if(playing&&s&&l){if(l.minute<s.lastMinute){societyDay87(s);s.lastMinute=l.minute;save()}else s.lastMinute=l.minute}
 return ret
};
slots=function(){
 slotsBefore87();if(saveStatus45.locked)return;
 const rows=[...document.querySelectorAll('.hc19-slot')];
 rows.forEach((row,i)=>{
  const s=saves[i]?.world35?.society87,p=row.querySelector('p'),buttons=row.querySelector('.hc19-row');
  if(s&&p){p.textContent=origins87.find(o=>o[0]===s.origin)[1]+' · '+s.realm.name+' · Seed '+s.seed;return}
  if(saves[i]||!buttons)return;
  const btn=document.createElement('button');btn.className='primary';btn.textContent='Новая хроника';btn.onclick=()=>startSeeded87(i);
  buttons.prepend(btn)
 })
};
inventory19=function(tab='gear'){
 const ret=invBefore87(tab),s=world35()?.society87;
 if(!s||!inventoryOpen19||tab!=='gear')return ret;
 const el=$('#menu .hc19-gearstats');if(!el)return ret;
 const town=s.settlements[hero.stage-1],o=origins87.find(o=>o[0]===s.origin),c=classes87.find(c=>c[0]===s.classId);
 if(!town)return ret;
 const reg=s.regions[town.region];
 const card=document.createElement('article');card.className='hc19-weapon';
 const block=document.createElement('div'),title=document.createElement('h3'),desc=document.createElement('p'),detail=document.createElement('p');
 title.textContent=o[1]+' · '+c[1];desc.textContent=skillNames87[c[2]]+' '+s.skills[c[2]]+' · День '+(s.day+1);
 detail.textContent=town.name+' · Глава '+town.mayor+' · Наместник '+reg.governor+' · Монарх '+s.realm.king+' · Казна '+town.treasury+' · Зерно '+town.grain;
 block.append(title,desc,detail);card.append(block);el.after(card);return ret
};
