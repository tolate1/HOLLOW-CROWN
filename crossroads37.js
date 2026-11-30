/* 0.37 — Crossroads: spatial identity, alternate paths, discovered destinations. */
const settlements37=[{id:1,x:0,y:0},{id:2,x:1,y:0},{id:3,x:0,y:1},{id:4,x:1,y:1}];
const branches37=[{id:'river-path',a:1,b:3,name:'Прибрежная тропа',seed:371},{id:'pilgrim-road',a:2,b:4,name:'Тропа паломников',seed:372}];
links36.push(...branches37);
const gateCache37=new Map();
function branchGate37(r,stage){
 const key=r.id+':'+stage;if(gateCache37.has(key))return gateCache37.get(key);
 const p=findPoint35(stage,214,stage===r.a?375:-65,8);
 gateCache37.set(key,p);return p
}
function place37(h=hero){
 const w=world35(h);if(!w)return null;
 const r=road36(h);return r?'road:'+r.id:'settlement:'+h.stage
}
function worldPosition37(h=hero){
 if(!world35(h))return null;
 const r=road36(h);if(!r){const p=settlements37.find(p=>p.id===h.stage);return p?{x:p.x,y:p.y}:null}
 const a=settlements37.find(p=>p.id===r.a),b=settlements37.find(p=>p.id===r.b),t=Math.max(0,Math.min(1,(h.x+220)/750));
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
}
function discover37(){
 const w=world35();if(!w)return;
 w.discovered37??={};w.discovered37[place37()]=true
}
function nearestBranch37(){
 if(!playing||!world35()||road36())return null;
 for(const r of branches37){if(![r.a,r.b].includes(hero.stage))continue;
  const p=branchGate37(r,hero.stage),target=r.a===hero.stage?r.b:r.a;
  if(p&&Math.hypot(hero.x-p.x,hero.y-p.y)<=16&&clearLine(hero.x,hero.y,p.x,p.y))return {kind:'travel',p,target,label:'В '+worldNames35[target]}
 }return null
}
const actionBefore37=action35,arriveBefore37=arrive36,interactBefore37=interact35,startBefore37=start;
action35=function(){return nearestBranch37()||actionBefore37()};
arrive36=function(a){
 const r=road36();if(!r||!branches37.includes(r))return arriveBefore37(a);
 const p=branchGate37(r,a.target);if(!p)return false;
 const ok=arriveBefore37(a);if(ok){hero.x=p.x;hero.y=p.y;save()}return ok
};
interact35=function(){const ok=interactBefore37();if(ok){discover37();save()}return ok};
start=function(i){const result=startBefore37(i);if(world35()){discover37();save()}return result};
const artBefore37=combatArt;
combatArt=function(){
 artBefore37();if(!playing||!world35()||road36())return;
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const r of branches37){if(![r.a,r.b].includes(hero.stage))continue;const p=branchGate37(r,hero.stage);if(!p)continue;
  const dir=hero.stage===r.a?1:-1;rect(p.x-2,p.y-13,4,14,'#63503a');rect(p.x-8,p.y-15,16,7,'#8f7e59');rect(p.x-7,p.y-14,14,1,'#c6b280');
  pixelLine08(p.x,p.y-13,p.x,p.y-9,'#e2cca0',1);pixelLine08(p.x-3,p.y-11+dir,p.x,p.y-11-dir,'#e2cca0',1);pixelLine08(p.x+3,p.y-11+dir,p.x,p.y-11-dir,'#e2cca0',1)
 }
 }finally{g.restore()}
};
