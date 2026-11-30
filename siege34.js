/* 0.34 — Siege of the Trade Gate. Campaign objective on entry to region II. */
let cache34=null,hold34=0;
function plan34(){
 if(cache34)return cache34;
 const used=roadPlan25(2),points=[];
 for(const [x,y,name] of [[100,140,'Западная баррикада'],[364,141,'Торговые ворота'],[470,145,'Выход на тракт']]){
  let p=null;
  for(let r=0;r<=64&&!p;r+=8)for(let i=0;i<(r?16:1)&&!p;i++){
   const a=i*Math.PI/8,xx=Math.round(x+r*Math.cos(a)),yy=Math.round(y+r*Math.sin(a));
   if(solidAt(xx,yy,2,12)||[...used,...points].some(q=>Math.hypot(xx-q.x,yy-q.y)<38))continue;
   if(Math.hypot(xx-35,yy-145)>12&&!pathTo(35,145,xx,yy,2).length)continue;
   p={x:xx,y:yy,name}
  }
  if(!p)return [];points.push(p)
 }
 return cache34=points
}
function mission34(h=hero){return h?.stage===2&&h?.mission34?.stage===2&&plan34().length===3?h.mission34:null}
function progress34(){const m=mission34();return m?Math.max(0,Math.min(2,Number.isInteger(m.captured)?m.captured:0)):0}
function captain34(){return foes.some(f=>f.hp>0&&f.elite23==='sentinel')}
function activePoint34(){return mission34()?plan34()[progress34()]:null}
function safePoint34(p){return !!p&&Math.hypot(hero.x-p.x,hero.y-p.y)<=15&&!blocked(hero.x,hero.y)&&clearLine(hero.x,hero.y,p.x,p.y)}
function contested34(p){return !!p&&foes.some(f=>f.hp>0&&Math.hypot(f.x-p.x,f.y-p.y)<33&&clearLine(f.x,f.y,p.x,p.y))}
function exitReady34(){return !!mission34()&&progress34()===2&&!captain34()&&!drops.length}
function finishReady34(){return mission34()?exitReady34()&&safePoint34(plan34()[2])&&!contested34(plan34()[2]):foes.every(f=>f.hp<=0)&&drops.length===0}
function captureTick34(dt){
 const m=mission34(),p=activePoint34();
 if(!playing||!m||progress34()>=2||!safePoint34(p)||contested34(p)||dodgeTime>0){hold34=0;return}
 hold34+=Math.max(0,Math.min(.1,dt));
 if(hold34>=2-1e-6){m.captured=progress34()+1;hold34=0;fx.push({x:p.x,y:p.y,t:.45,kind:'oath24',oath:'way'});save();sound(660)}
}
const advanceBefore34=advance,startBefore34=start,homeBefore34=home,panelBefore34=panel,tickBefore34=battleTick,invBefore34=inventory19;
advance=function(){
 const result=advanceBefore34();hold34=0;
 if(hero.stage===2&&plan34().length===3){hero.mission34={stage:2,captured:0};save()}
 else if(hero.mission34){delete hero.mission34;save()}
 return result
};
start=function(i){hold34=0;return startBefore34(i)};
home=function(){hold34=0;return homeBefore34()};
inventory19=function(tab){if(playing)hold34=0;return invBefore34(tab)};
panel=function(title,html){
 if(title==='Падение'&&mission34()){hero.mission34.captured=0;hold34=0;save()}
 if(title==='Поселение пало'&&mission34())html='<p>Ворота захвачены. Путь открыт; оставшиеся противники не преследуют вас в следующей области.</p>'+html;
 return panelBefore34(title,html)
};
battleTick=function(dt){tickBefore34(dt);if(playing&&hero.hp>0)captureTick34(dt)};
const hudBefore34=updateHUD;
updateHUD=function(){
 hudBefore34();if(!mission34()||!refs22)return;
 const n=refs22.nodes,p=activePoint34(),v=progress34();
 const title=v<2?p.name:captain34()?'Победите стража':drops.length?'Соберите добычу':'Выйдите через ворота';
 text22(n.objective,title);
 text22(n.count,v<2?(contested34(p)?'Угроза':safePoint34(p)?Math.round(hold34/2*100)+'%':v+' / 2'):exitReady34()?Math.round(Math.hypot(hero.x-p.x,hero.y-p.y))+' ед.':'2 / 2');
 meter22(n.progress,(v+(v<2?hold34/2:0))/2*100)
};
const artBefore34=combatArt;
combatArt=function(){
 artBefore34();if(!playing||!mission34())return;
 const p=activePoint34(),v=progress34(),isExit=v===2,ready=!isExit||exitReady34(),near=safePoint34(p),danger=contested34(p);
 const color=!ready?'#8f9381':danger?'#c58a6b':'#dfc391',ox=Math.round(W/2-hero.x),oy=Math.round(H/2-hero.y);
 g.save();try{g.translate(ox,oy);
  for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   pixelLine08(p.x+dx*15,p.y+dy*8,p.x+dx*8,p.y+dy*8,color,1);
   pixelLine08(p.x+dx*15,p.y+dy*8,p.x+dx*15,p.y+dy*3,color,1)
  }
  const y=near?Math.min(p.y-48,hero.y-48):p.y-19;
  if(near&&!isExit){rect(p.x-15,y-2,30,6,'#2c3027');rect(p.x-14,y-1,28,4,'#555343');rect(p.x-14,y-1,28*hold34/2,4,color)}
  else{poly([[p.x-4,y],[p.x,y-5],[p.x+4,y],[p.x,y+5]],'#292d27');poly([[p.x-2,y],[p.x,y-3],[p.x+2,y],[p.x,y+3]],color)}
  if(p.x+ox<15||p.x+ox>W-15||p.y+oy<15||p.y+oy>H-15){
   const a=Math.atan2(p.y-hero.y,p.x-hero.x),x=hero.x+Math.cos(a)*29,y=hero.y+Math.sin(a)*29;
   poly([[x+Math.cos(a)*5,y+Math.sin(a)*5],[x-Math.cos(a)*3-Math.sin(a)*3,y-Math.sin(a)*3+Math.cos(a)*3],[x-Math.cos(a)*3+Math.sin(a)*3,y-Math.sin(a)*3-Math.cos(a)*3]],color)
  }
 }finally{g.restore()}
};
