/* 0.39 — Thresholds: directional walking transitions between streamed road and settlement nodes. */
function exits39(){
 if(!playing||!world35())return [];
 const r=road36();
 if(r)return [0,1].map(i=>({p:roadGate36(r,i),dx:i?1:-1,dy:0,target:i?r.b:r.a,kind:'road-exit',r}));
 const p=worldPlan35(hero.stage),out=[];
 if(hero.stage>1&&p.west)out.push({p:p.west,dx:-1,dy:0,target:hero.stage-1,kind:'travel'});
 if(hero.stage<4&&p.east)out.push({p:p.east,dx:1,dy:0,target:hero.stage+1,kind:'travel'});
 for(const q of branches37)if([q.a,q.b].includes(hero.stage)){
  const g=branchGate37(q,hero.stage);if(g)out.push({p:g,dx:0,dy:hero.stage===q.a?1:-1,target:hero.stage===q.a?q.b:q.a,kind:'travel',r:q})
 }
 return out
}
function crosses39(g,x0,y0,x1,y1){
 const {p,dx,dy}=g,a=(x0-p.x)*dx+(y0-p.y)*dy,b=(x1-p.x)*dx+(y1-p.y)*dy;
 if(a>0||b<0||b-a<.001)return false;
 const t=-a/(b-a),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
 return Math.abs((x-p.x)*dy-(y-p.y)*dx)<=12
}
function arrivalOffset39(g){
 const r=road36();let dx,dy;
 if(r){dx=hero.stage===r.a?1:-1;dy=0}
 else if(g.r&&branches37.includes(g.r)){dx=0;dy=hero.stage===g.r.a?-1:1}
 else{dx=g.dx;dy=0}
 const ox=hero.x,oy=hero.y;
 for(const n of [14,10,6]){
  const x=ox+dx*n,y=oy+dy*n;
  if(!blocked(x,y)&&clearLine(ox,oy,x,y)){hero.x=x;hero.y=y;break}
 }
 return {dx,dy}
}
function walkTransition39(x0,y0){
 if(!playing||!world35()||hero.hp<=0||attackWind>0||dodgeTime>0||parry32.window>0)return false;
 if(Math.hypot(hero.x-x0,hero.y-y0)<.001)return false;
 const g=exits39().find(g=>crosses39(g,x0,y0,hero.x,hero.y));if(!g)return false;
 const a=action35();if(!a||a.kind!==g.kind||a.target!==g.target)return false;
 const held={...keys},oldFacing=facing,oldCool=cool,oldDodge=dodgeCD,oldParry=parry32.cd;
 if(!interact35())return false;
 const dir=arrivalOffset39(g);
 // Preserve physical held inputs only; direction turns are explicit on branch roads.
 keys=held;facing=oldFacing;cool=Math.max(cool,oldCool);dodgeCD=Math.max(dodgeCD,oldDodge);parry32.cd=Math.max(parry32.cd,oldParry);
 save();return true
}
const hudBefore39=updateHUD;
updateHUD=function(){
 hudBefore39();if(!playing||!world35())return;
 const a=action35(),el=$('#interact35');
 if(a&&el&&(a.kind==='travel'||a.kind==='road-exit'))text22(el,a.label+' · E / пройти')
};
