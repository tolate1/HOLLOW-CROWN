// District preview traversal; session position is not saved in chronicles.
function createDistrictNavigation(){
 const start={x:6,y:64},step=2;
 function passable(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x%2===0&&y%2===0&&x>=4&&y>=4&&x<=d.width-4&&y<=d.height-4&&!d.buildings.some(b=>{const f=b.footprint||b;return x>=f.x-2&&x<=f.x+f.w+2&&y>=f.y-2&&y<=f.y+f.h+2;});}
 function entrance(b){return b.entrance?{...b.entrance}:{x:b.x+28,y:b.y+52};}
 function move(d,p,dx,dy){if(Math.abs(dx)+Math.abs(dy)!==step||!Number.isInteger(dx)||!Number.isInteger(dy))return p;const x=p.x+dx,y=p.y+dy;return passable(d,x,y)?{x,y}:p;}
 function route(d,a,b){
 if(!passable(d,a.x,a.y)||!passable(d,b.x,b.y))return null;
 const width=d.width/2+1,height=d.height/2+1,n=width*height,prev=new Int32Array(n).fill(-1),q=new Int32Array(n);
 const id=(x,y)=>y/2*width+x/2,point=i=>({x:(i%width)*2,y:Math.floor(i/width)*2});const from=id(a.x,a.y),to=id(b.x,b.y);let head=0,tail=1;q[0]=from;prev[from]=from;
 while(head<tail&&prev[to]<0){const v=q[head++],p=point(v);for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const x=p.x+dx,y=p.y+dy;if(!passable(d,x,y))continue;const z=id(x,y);if(prev[z]!==-1)continue;prev[z]=v;q[tail++]=z;}}
 if(prev[to]<0)return null;const out=[];for(let v=to;v!==from;v=prev[v])out.push(point(v));return out.reverse();
 }
 function near(d,p){return d.buildings.find(b=>{const e=entrance(b);return Math.abs(p.x-e.x)+Math.abs(p.y-e.y)<=6;})||null;}
 return Object.freeze({start,passable,entrance,move,route,near});
}
const DistrictNavigation=createDistrictNavigation(),DistrictSession=new Map();
function mountDistrict(host,w,d,api,act,svg){
 const N=DistrictNavigation,ns="http://www.w3.org/2000/svg",key=w.seed+":"+d.settlement;let p=w.hero.scene||DistrictSession.get(key)||N.start;if(!N.passable(d,p.x,p.y))p=N.start;let path=[],running=false;
 host.innerHTML=svg(d);const map=host.querySelector("svg");map.setAttribute("tabindex","0");map.setAttribute("role","group");map.setAttribute("aria-label","Район: стрелки для движения, нажмите на здание для перехода");
 const make=(tag,attrs)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));return a;};
 const town=w.settlements.find(s=>s.id===d.settlement);const litter=make("g",{"pointer-events":"none","aria-hidden":"true"});for(let i=0;i<Math.floor(town.dirt/4);i++){const roads=(d.streets||[]).filter(r=>r.kind!=="alley"),road=roads[i%roads.length],p=road?.points[(i*3)%road.points.length];if(!p)continue;const x=Math.max(4,Math.min(d.width-6,p.x+2*((i%5)-2))),y=Math.max(4,Math.min(d.height-6,p.y+2*((i%3)-1)));litter.append(make("path",{d:"M"+x+" "+y+"h3v2h-3z",fill:i%2?"#544a36":"#b3a480"}));}map.append(litter);
 const marker=make("g",{"pointer-events":"none"});marker.append(make("ellipse",{cx:0,cy:3,rx:4,ry:2,fill:"#273124"}),make("rect",{x:-2,y:-5,width:4,height:6,fill:"#d8c38b",stroke:"#554538","stroke-width":.6}),make("rect",{x:-2,y:-8,width:4,height:3,fill:"#d1ac7f"}));map.append(marker);
 const controls=document.createElement("div");controls.className="econ-line district-controls";const desc=document.createElement("span");desc.setAttribute("aria-live","polite");const interaction=document.createElement("button");interaction.type="button";controls.append(desc,interaction);
 function button(t,f){const a=document.createElement("button");a.type="button";a.textContent=t;a.onclick=f;controls.append(a);}
 function refresh(){marker.setAttribute("transform","translate("+p.x+" "+p.y+")");DistrictSession.set(key,{x:p.x,y:p.y});const b=N.near(d,p);desc.textContent=b?b.label+" · "+(b.level?"уровень "+b.level:"участок"):"Герой на улице";interaction.hidden=!b||!!w.justice?.custody;interaction.onclick=null;if(b){interaction.textContent=api.enter&&api.allowed(b)?"Войти":b.type==="sanitation"?"Работать уборщиком":"Осмотреть";interaction.disabled=false;if(api.enter&&api.allowed(b)){interaction.title="";interaction.onclick=()=>act(n=>api.enter(n,b.id));}else if(b.type==="sanitation"){const j=api.offers(w).find(j=>j.id==="cleaner");interaction.disabled=!!j.reason;interaction.title=j.reason||"";interaction.onclick=()=>act(n=>api.work(n,"cleaner"));}else{interaction.title="";interaction.onclick=()=>{desc.textContent=b.label+" · "+(b.type==="treasury"?"бюджет "+town.treasury+" монет":b.level?"уровень "+b.level:"земельный участок");};}}}
 function stepTo(next){if(next.x===p.x&&next.y===p.y)return;if(api.recordStep&&!api.recordStep(w,next))return;p=next;refresh();}function manual(dx,dy){path=[];stepTo(N.move(d,p,dx,dy));}
 function tick(){if(!host.isConnected){running=false;return;}if(!path.length){running=false;return;}stepTo(path.shift());requestAnimationFrame(tick);}
 host.hcGo=pos=>{if(w.justice?.custody)return;const r=N.route(d,p,pos);if(r){path=r;if(!running){running=true;requestAnimationFrame(tick);}}};map.querySelectorAll("g[data-type]").forEach((g,i)=>{const b=d.buildings[i];g.style.cursor="pointer";g.onclick=()=>{if(w.justice?.custody)return;const r=N.route(d,p,N.entrance(b));if(!r)return;path=r;if(!running){running=true;requestAnimationFrame(tick);}};});
 map.addEventListener("keydown",e=>{const dirs={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]};if(dirs[e.key]){e.preventDefault();manual(...dirs[e.key]);}});
 for(const [label,dx,dy] of [["←",-2,0],["↑",0,-2],["↓",0,2],["→",2,0]])button(label,()=>manual(dx,dy));
 host.append(controls);refresh();
}
if(typeof module!=='undefined'&&module.exports)module.exports=DistrictNavigation;
