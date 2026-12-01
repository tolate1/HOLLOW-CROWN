// HOLLOW CROWN 0.30b — original canvas encounter adapter, isolated from hc.saves.
function installWorldBattle(){
 const C=HCBalance.combat;
 const id=new URLSearchParams(location.search).get("encounter");if(!id)return false;
 const key="hc.world15.preview";let raw,world,e,rt;
 function stop(message){playing=false;keys={};document.body.classList.remove("play");panel("Хроника",`<p id="bridge-message"></p><button class="primary" onclick="location.href='world.html?resume=1'">Вернуться в мир</button>`);document.querySelector("#bridge-message").textContent=message;}
 try{raw=localStorage.getItem(key);world=HCMilitary.decode(raw);e=world.hero.adventure.encounter;rt=e?.realtime;if(!rt||rt.id!==id)throw Error("Боевой сеанс не найден или уже завершён");}catch(err){stop(err.message);return true;}
 const h=world.hero,gear=h.gear,cond=slot=>gear.items.find(i=>i.id===gear.equipped[slot])?.condition||0,def=slot=>HCMilitary.equipped(world,slot)?.defense||0;
 const stage=world.settlements.find(s=>s.id===h.location).type==="деревня"?1:world.settlements.find(s=>s.id===h.location).type==="город"?2:3;
 const originalDodge=dodge,originalWeapon=weapon08,originalHUD=updateHUD;
 let finished=false,counters={swings:0,hits:0,dodges:0,received:0};
 const cp=rt.checkpoint;if(cp)for(const k of Object.keys(counters))counters[k]=cp[k];
 const fatigue=()=>Math.min(100,h.vitals.fatigue+counters.swings*C.realtime.swingFatigue+counters.dodges*C.realtime.dodgeFatigue+counters.received*C.realtime.receivedFatigue);
 const weaponId=()=>cond("weapon")-counters.swings*C.wear.weapon>0?gear.equipped.weapon:null;
 const displayWeapon=()=>weaponId()==="staff"?5:weaponId()==="sword"?1:weaponId()==="old_sword"?0:weaponId()==="dagger"?3:weaponId()==="axe"?7:6;
 const power=()=>Math.max(C.damage.minimum,((weaponId()?HCMilitary.equipped(world,"weapon")?.power:C.damage.unarmed)||C.damage.unarmed)+Math.min(C.damage.skillBonusMax,Math.floor((h.skills.melee||0)/C.damage.skillDivisor))-(fatigue()>=C.damage.tiredAt?C.damage.tiredPenalty:0));
 hero={x:cp?.x??35,y:cp?.y??145,hp:cp?.hp??h.vitals.health,level:1+Math.floor((h.skills.melee||0)/3),gold:h.gold,kills:0,xp:0,talent:0,stage,bag:[],weapon:displayWeapon()};
 safeSpawn(hero);let enemy={x:cp?.enemyX??hero.x+62,y:cp?.enemyY??hero.y,hp:cp?.enemyHP??e.hp,max:e.maxHP,cd:0,wind:0,angle:0,type:e.power>=9?"knight":e.power<=5?"scout":"guard"};
 if(!cp){let found=false;for(let r of [62,78,94,110]){for(let k=0;k<16;k++){const a=k*Math.PI/8,x=hero.x+Math.cos(a)*r,y=hero.y+Math.sin(a)*r;if(!blocked(x,y)&&clearLine(hero.x,hero.y,x,y)){enemy.x=x;enemy.y=y;found=true;break;}}if(found)break;}if(!found)safeSpawn(enemy);}
 else safeSpawn(enemy);
 foes=[enemy];drops=[];fx=[];cool=0;attackWind=0;dodgeCD=0;dodgeTime=0;facing=0;saveClock=0;keys={};
 function snapshot(){return {x:hero.x,y:hero.y,enemyX:enemy.x,enemyY:enemy.y,hp:hero.hp,enemyHP:enemy.hp,...counters};}
 function commit(outcome=null){if(finished)return false;try{if(localStorage.getItem(key)!==raw)throw Error("Сохранение изменено в другой вкладке. Сеанс остановлен.");const next=HCMilitary.checkpointRealtime(world,id,snapshot(),outcome),encoded=HCMilitary.encode(next);localStorage.setItem(key,encoded);raw=encoded;world=next;if(outcome){finished=true;stop(outcome==="win"?"Победа. Результат записан в хронику.":outcome==="loss"?(e.kind==="spar"?"Учебный поединок проигран. Герой жив.":"Герой погиб. Забег завершён."):"Вы вышли из боя. Ранения и износ сохранены.");}return true;}catch(err){finished=true;stop(err.message);return false;}}
 function terminal(){return hero.hp<=0?"loss":enemy.hp<=0?"win":null;}
 save=function(){if(!finished)commit(terminal());};
 damageFoe=function(f,damage){if(f.hp<=0)return;f.hp=Math.max(0,f.hp-damage);counters.hits++;fx.push({x:f.x,y:f.y,t:.38,kind:'hit',angle:attackFacing,weapon:hero.weapon});f.flash=.12;if(!f.hp){fx.push({x:f.x,y:f.y,t:.5,kind:'fall',angle:attackFacing,weapon:hero.weapon,type:f.type});sound(390);}};
 swing=function(){if(finished)return;const damage=power(),reach=C.realtime.reach[weaponId()]??(weaponId()?C.realtime.reach.otherWeapon:C.realtime.reach.unarmed);counters.swings++;fx.push({x:hero.x,y:hero.y,t:.24,kind:'arc',a:attackFacing,owner08:'hero',weapon08:hero.weapon});const dx=enemy.x-hero.x,dy=enemy.y-hero.y;if(enemy.hp>0&&Math.hypot(dx,dy)<=reach&&Math.cos(Math.atan2(dy,dx)-attackFacing)>.25&&clearLine(hero.x,hero.y,enemy.x,enemy.y))damageFoe(enemy,damage);hero.weapon=displayWeapon();sound(125);};
 dodge=function(){if(fatigue()>=C.realtime.dodgeBlockedAt||finished)return;const prev=dodgeCD;originalDodge();if(dodgeCD>prev)counters.dodges++;};
 weapon08=function(x,y,a,i=0){if(i===6)return;if(i===7){const dx=Math.cos(a),dy=Math.sin(a),ex=x+dx*16,ey=y+dy*16;pixelLine08(x-dx*4,y-dy*4,ex,ey,"#71563b",3);pixelLine08(ex-dy*5,ey+dx*5,ex+dy*5,ey-dx*5,"#aab3ae",5);pixelLine08(ex-dy*5,ey+dx*5,ex+dy*5,ey-dx*5,"#d1d2c2",2);return;}if(i===5){pixelLine08(x-Math.cos(a)*5,y-Math.sin(a)*5,x+Math.cos(a)*20,y+Math.sin(a)*20,"#4d3727",3);pixelLine08(x,y,x+Math.cos(a)*20,y+Math.sin(a)*20,"#a18456",1);return;}originalWeapon(x,y,a,i);};
 battleTick=function(dt){if(finished)return;const before=hero.hp;combatStep(dt);if(hero.hp<before){const armor=cond("armor")-counters.received*C.wear.armor>0?def("armor"):0,shield=cond("shield")-counters.received*C.wear.realtimeShield>0?Math.min(C.realtime.shieldDefenseCap,def("shield")):0;hero.hp=Math.max(0,before-Math.max(1,e.power-armor-shield));counters.received++;}fx=fx.filter(f=>(f.t-=dt)>0);const result=terminal();if(result)commit(result);};
 updateHUD=function(){originalHUD();const stats=document.querySelector("#stats");const q=document.createElement("small");q.textContent="Выносливость "+fatigue()+"% · "+(HCMilitary.catalog[weaponId()]?.name||"Без оружия");stats.append(q);};
 function pause(){if(finished)return;save();if(finished)return;playing=false;keys={};document.body.classList.remove("play");panel("Пауза хроники",`<p>Состояние боя сохранено. Ранения и износ переносятся в мир после завершения.</p><button class="primary" onclick="resume()">Продолжить бой</button><button onclick="worldBattleRetreat()">Отступить (дистанция ${C.realtime.retreatDistance})</button><button onclick="location.href='world.html?resume=1'">Вернуться к хронике без завершения</button>`);}
 window.worldBattleRetreat=()=>{if(Math.hypot(hero.x-enemy.x,hero.y-enemy.y)<C.realtime.retreatDistance){const p=document.querySelector(".panel p");if(p)p.textContent="Слишком близко к противнику. Продолжите бой и отойдите.";return;}commit("flee");};
 leave=pause;inventory=pause;home=pause;
 window.addEventListener("pagehide",()=>{if(!finished)save();});
 playing=true;document.body.classList.add("play");save();return true;
}
