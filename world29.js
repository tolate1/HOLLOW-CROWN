// HOLLOW CROWN 0.29 — contextual active professions and quality-based shifts.
function createActiveWork(B,N,config){
 const W=config.activeWork;
 const clone=x=>JSON.parse(JSON.stringify(x)),fail=m=>{throw Error(m);},ok=x=>Number.isSafeInteger(x)&&x>=0;
 const jobs={
 cleaner:{site:["sanitation"],tool:"Метла",tasks:["Подмести улицу","Собрать мусор","Очистить проход"]},
 haul:{site:["warehouse"],tool:"Ручная тележка",tasks:["Забрать груз","Доставить ящик","Разгрузить груз"]},
 guard:{site:["hall","elder"],tool:"Фонарь стражника",tasks:["Осмотреть переулок","Проверить проход","Обойти площадь"]},
 farm:{site:["elder"],tool:"Мотыга",tasks:["Подготовить грядку","Обработать посевы","Собрать урожай"]},
 wood:{site:["elder"],tool:"Топор",tasks:["Осмотреть дерево","Заготовить древесину","Собрать поленья"]},
 mason:{site:["hall","elder"],tool:"Кирка",tasks:["Выбрать камень","Обтесать блок","Сложить камень"]},
 smith:{site:["guild"],tool:"Молот и клещи",inside:true,tasks:["Подготовить металл","Проковать заготовку","Проверить инструмент"]},
 bake:{site:["market"],tool:"Лопата пекаря",inside:true,tasks:["Подготовить тесто","Выпечь хлеб","Разложить готовый хлеб"]}
 };
 const near=(a,b,r=6)=>!!a&&!!b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=r;
 function site(w,id){const j=jobs[id];if(!j)return null;return B.district(w,w.hero.location).buildings.find(b=>j.site.includes(b.type))||null;}
 function eligible(w,id){const j=jobs[id],s=site(w,id),offer=B.offers(w).find(j=>j.id===id);if(!j||!s||!offer)return "Профессия недоступна";if(w.hero.shift)return "Уже есть рабочее задание";if(w.phase>=2)return "Смену начинают утром или днём";if(w.hero.vitals.fatigue>W.startFatigueMax)return "Сначала отдохните";return offer.reason||"";}
 function atSite(w,id){const j=jobs[id],s=site(w,id);if(!s)return false;if(j.inside)return w.hero.room?.building===s.id&&B.available(w).some(s=>s.id==="station:0");return !w.hero.room&&near(w.hero.scene,N.entrance(s));}
 function targets(w,id){const j=jobs[id],s=site(w,id);if(!j||!s)return [];if(j.inside){const d=B.layout(w,s.id);return j.tasks.map((label,i)=>({label,room:s.id,...d.stations[i===1?1:0].approach}));}
 const d=B.district(w,w.hero.location),a=N.entrance(s),rows=Math.ceil(d.buildings.length/4),points=[];
 if(d.layoutVersion===3){const seen=new Set();for(const road of d.streets){for(let i=1;i<road.points.length;i++){const p=road.points[i-1],q=road.points[i],len=Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y));for(let j=8;j<=len;j+=16){const x=2*Math.round((p.x+(q.x-p.x)*j/len)/2),y=2*Math.round((p.y+(q.y-p.y)*j/len)/2),key=x+','+y;if(!seen.has(key)&&N.passable(d,x,y)&&!near(a,{x,y},14)){seen.add(key);points.push({x,y});}}}}}else for(let row=0;row<rows;row++)for(const x of [18,96,174,252,304]){const p={x,y:64+70*row};if(N.passable(d,p.x,p.y)&&!near(a,p,14))points.push(p);}
 points.sort((p,q)=>Math.abs(p.x-a.x)+Math.abs(p.y-a.y)-Math.abs(q.x-a.x)-Math.abs(q.y-a.y)||p.y-q.y||p.x-q.x);
 const chosen=id==="guard"||id==="cleaner"?[points[0],points[Math.floor(points.length/2)],points.at(-1)]:points.slice(0,3);
 return j.tasks.map((label,i)=>({label,room:null,...chosen[i]}));}
 function validate(w){if(w?.version!==15)fail("Неподдерживаемая версия хроники");B.validate({...w,version:14});const h=w.hero,a=h.workRecord;if(!a||![a.completed,a.cancelled,a.excellent,a.bonus].every(ok)||a.excellent>a.completed||a.bonus>a.excellent)fail("Неверная трудовая история");
 const s=h.shift;if(s!==null){const j=jobs[s?.job];if(!j||s.day!==w.day||s.settlement!==h.location||s.site!==site(w,s.job)?.id||w.phase>=2||w.justice.custody||h.lastWorked===w.day||!ok(s.step)||s.step>3||!ok(s.quality)||s.quality<s.step||s.quality>s.step*3||!ok(s.wear)||s.wear<s.step*10||s.wear>s.step*18||!ok(s.effort)||s.effort<s.step*2||s.effort>s.step*4||s.wear>100)fail("Неверное рабочее задание");}return true;}
 function migrate(old){if(old.version===15){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=15;w.hero.shift=null;w.hero.workRecord={completed:0,cancelled:0,excellent:0,bonus:0};validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function event(w,text){w.events.push({day:w.day,text});if(w.events.length>80)w.events.shift();}
 function baseAction(w,k,args){validate(w);if(w.hero.shift&&!["enter","leave","eat","rest","autoMeal","advance","nextPhase"].includes(k))fail("Завершите или отмените текущее задание");const n=B[k]({...w,version:14},...args);n.version=15;if(n.hero.shift&&(n.day!==w.day||n.phase>=2)){n.hero.shift=null;n.hero.workRecord.cancelled++;event(n,"Смена прервана без оплаты");}validate(n);return n;}
 function startShift(w,id){validate(w);const why=eligible(w,id);if(why)fail(why);if(!atSite(w,id))fail("Подойдите к месту работы");const n=clone(w),s=site(n,id);n.hero.shift={job:id,day:n.day,settlement:n.hero.location,site:s.id,step:0,quality:0,wear:0,effort:0};event(n,"Начата смена: "+B.offers(n).find(j=>j.id===id).name);validate(n);return n;}
 function currentTask(w){const s=w.hero.shift;if(!s)return null;return targets(w,s.job)[s.step]||null;}
 function perform(w,mode){validate(w);const s=w.hero.shift,t=currentTask(w);if(!s||!t||!["careful","quick"].includes(mode))fail("Нет рабочего действия");const pos=t.room?w.hero.room:w.hero.scene;if((t.room?w.hero.room?.building!==t.room:!!w.hero.room)||!near(pos,t))fail("Подойдите к рабочему объекту");if(w.hero.vitals.fatigue>=W.taskFatigueLimit||w.hero.vitals.health<=W.taskHealthMinExclusive)fail("Нужен отдых");const n=clone(w),q=n.hero.shift,action=W[mode],effort=action.effort;q.step++;q.quality+=action.quality;q.wear+=action.wear;q.effort+=effort;n.hero.vitals.fatigue=Math.min(100,n.hero.vitals.fatigue+effort);event(n,t.label+" — выполнено");validate(n);return n;}
 function finishShift(w){validate(w);const s=w.hero.shift;if(!s||s.step!==3||!atSite(w,s.job))fail("Завершите все задания и вернитесь к месту работы");const why=B.offers(w).find(j=>j.id===s.job)?.reason;if(why)fail(why);
 const n=B.work({...w,version:14},s.job);n.version=15;n.hero.shift=null;n.hero.workRecord.completed++;n.phase=2;
 if(s.quality>=W.excellentQuality){n.hero.workRecord.excellent++;const town=n.settlements.find(t=>t.id===n.hero.location);if(town.treasury>0){town.treasury--;n.hero.gold++;n.hero.workRecord.bonus++;}}
 event(n,"Смена завершена: качество "+s.quality+"/9"+(s.quality>=W.excellentQuality?" · отличная работа":""));validate(n);return n;}
 function cancelShift(w){validate(w);if(!w.hero.shift)fail("Нет смены");const n=clone(w);n.hero.shift=null;n.hero.workRecord.cancelled++;event(n,"Смена отменена без оплаты");validate(n);return n;}
 function offers(w){return B.offers(w).map(j=>jobs[j.id]?{...j,active:true,reason:eligible(w,j.id)}:j);}
 function work(w,id){return jobs[id]?startShift(w,id):baseAction(w,"work",[id]);}
 function layout(w,id){const d=B.layout(w,id),s=w.hero.shift;if(!s||s.site!==id||!jobs[s.job].inside)return d;const kinds=s.job==="smith"?["rack","anvil"]:["table","oven"];return {...d,stations:d.stations.map((a,i)=>i<2?{...a,kind:kinds[i],label:s.job==="smith"?(i===0?"Металл и инструменты":"Наковальня"):(i===0?"Стол пекаря":"Печь")}:a)};}
 function actions(w,station){const list=B.actions(w,station).filter(a=>!jobs[a.args?.[0]]||a.method!=="work");if(w.hero.shift)return [];const s=w.hero.room&&B.district(w,w.hero.location).buildings.find(b=>b.id===w.hero.room.building);if(s&&station==="station:0")for(const [id,j] of Object.entries(jobs))if(j.inside&&j.site.includes(s.type))list.push({id:"active:"+id,label:"Начать смену: "+B.offers(w).find(a=>a.id===id)?.name,method:"startShift",args:[id]});return list;}
 function use(w,station,id){if(id.startsWith("active:")){validate(w);if(!B.available(w).some(s=>s.id===station)||!actions(w,station).some(a=>a.id===id))fail("Подойдите к рабочему месту");return startShift(w,id.slice(7));}if(id==="clean")fail("Начните активную смену у входа во двор уборщиков");return baseAction(w,"use",[station,id]);}
 const api={...B,version:15,activeJobs:jobs,generate,encode,decode,validate,site,eligible,atSite,targets,currentTask,startShift,perform,finishShift,cancelShift,offers,work,layout,actions,use};
 for(const k of ["advance","nextPhase","travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender","enter","leave"])api[k]=(w,...args)=>baseAction(w,k,args);
 return Object.freeze(api);
}
function mountWorkBoard(host,w,E,N,act){
 const panel=document.createElement("section");panel.className="econ-group work-board";const title=document.createElement("h3");title.textContent="Рабочие задания";panel.append(title);
 const p=t=>{const a=document.createElement("p");a.textContent=t;panel.append(a);return a;};
 const btn=(t,f,why)=>{const a=document.createElement("button");a.type="button";a.textContent=t;a.onclick=f;if(why){a.disabled=true;a.title=why;}panel.append(a);return a;};
 const shift=w.hero.shift;
 if(!shift){p("Подойдите к месту работы. Кузнец и пекарь начинают смену внутри здания.");for(const j of E.offers(w).filter(j=>j.active)){const site=E.site(w,j.id);if(!site)continue;const line=document.createElement("div");line.className="econ-line";const text=document.createElement("span");text.textContent=j.name+" · "+j.wage+" монет · "+site.label;line.append(text);const b=document.createElement("button");b.type="button";b.textContent=E.atSite(w,j.id)?"Начать":"К месту / начать";b.disabled=!!j.reason;b.title=j.reason||"";b.onclick=()=>{if(E.atSite(w,j.id))act(n=>E.startShift(n,j.id));else if(!w.hero.room&&host.hcGo)host.hcGo(N.entrance(site));else if(w.hero.room?.building===site.id&&host.hcGo)host.hcGo(E.layout(w,site.id).stations[0].approach);else document.querySelector("#status").textContent="Сначала выйдите на улицу";};line.append(b);panel.append(line);}host.append(panel);return;}
 const task=E.currentTask(w),j=E.activeJobs[shift.job];p(E.offers(w).find(x=>x.id===shift.job)?.name+" · "+shift.step+"/3 · качество "+shift.quality+"/9 · инструмент "+j.tool+" "+(100-shift.wear)+"%");
 let target=task;if(!target){const site=E.site(w,shift.job);target=j.inside?{room:site.id,...E.layout(w,site.id).stations[0].approach}:{room:null,...N.entrance(site)};}
 p(task?task.label:"Вернитесь за оплатой");const same=target.room?w.hero.room?.building===target.room:!w.hero.room;
 if(same){btn("Подойти",()=>host.hcGo?.(target));const map=host.querySelector("svg"),ns="http://www.w3.org/2000/svg",g=document.createElementNS(ns,"g");g.setAttribute("pointer-events","none");g.setAttribute("transform","translate("+target.x+" "+target.y+")");for(const [tag,attrs] of [["circle",{r:7,fill:"#c2a15d","fill-opacity":.25,stroke:"#e7c77f","stroke-width":1}],["path",{d:"M-3 0H3M0 -3V3",stroke:"#f5d894","stroke-width":1.5}]]){const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);g.append(a);}map.append(g);}
 else p(target.room?"Войдите в рабочее здание":"Выйдите на улицу");
 if(task){btn("Аккуратно",()=>act(n=>E.perform(n,"careful")));btn("Быстро",()=>act(n=>E.perform(n,"quick")));}else btn("Получить оплату",()=>act(E.finishShift));
 btn("Отменить смену",()=>act(E.cancelShift));host.append(panel);
}
const HCActiveWork=createActiveWork(typeof module!=='undefined'&&module.exports?require('./world28.js'):HCDayCycle,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation,typeof module!=='undefined'&&module.exports?require('./balance.generated.js'):HCBalance);
if(typeof module!=='undefined'&&module.exports)module.exports=HCActiveWork;
