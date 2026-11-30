
/* 0.21 Iron & Ash — new native-pixel silhouettes and combat presentation.
   Simulation, damage, hit cone, timings, movement, saves and audio are untouched. */
const armor21={
 hero:{ink:'#252928',dark:'#3d4849',mid:'#697779',light:'#9daaa4',edge:'#d6d8c5',cloth:'#62363d',trim:'#b08a62',skin:'#b99b76'},
 guard:{ink:'#302923',dark:'#51423a',mid:'#86634c',light:'#b59873',edge:'#d7bd95',cloth:'#864b39',trim:'#bc865a',skin:'#c6a17a'},
 scout:{ink:'#252e25',dark:'#374b38',mid:'#526c46',light:'#81966a',edge:'#b4bc89',cloth:'#6e6240',trim:'#a68a59',skin:'#ba9a75'},
 knight:{ink:'#242a30',dark:'#424e5a',mid:'#778791',light:'#aab8b8',edge:'#e0dfce',cloth:'#4b5065',trim:'#8b91a7',skin:'#ba9a75'},
 citizen:{ink:'#302a22',dark:'#554936',mid:'#897454',light:'#b49a70',edge:'#d2bd8c',cloth:'#71634d',trim:'#a78b60',skin:'#c7a67f'}
};
function motion21(){return settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
const clamp21=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function blade21(x,y,a,id){
 const dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx,L=[15,19,22,11,20][id]||15;
 const w=[2.2,2.8,3.0,1.6,3.2][id]||2;
 const pt=(l,s)=>[x+dx*l+px*s,y+dy*l+py*s];
 const steel=['#9ca9a6','#a9c0ba','#a8a3bd','#9eaa96','#a1afb3'][id]||'#9ca9a6';
 const edge=id===2?'#e4c8e4':'#e7dfc5';
 poly([pt(-5,-1),pt(0,-1),pt(1,-w),pt(L-4,-w),pt(L,0),pt(L-4,w),pt(1,w),pt(0,1),pt(-5,1)],'#242a2b');
 poly([pt(2,-w+.5),pt(L-4,-w+.5),pt(L-1,0),pt(2,.2)],steel);
 poly([pt(2,.2),pt(L-1,0),pt(L-5,w-.5),pt(2,w-.5)],id===2?'#71647f':'#657b7b');
 pixelLine08(...pt(3,-w+.6),...pt(L-4,-w+.6),edge);
 pixelLine08(...pt(0,-3.5),...pt(0,3.5),'#b59c69',2);
 pixelLine08(...pt(-5,0),...pt(-2,0),'#785b40',2);
 rect(...pt(-5,0),2,2,'#c1a677');
 if(id===2)for(let i=6;i<L-4;i+=4){const q=pt(i,0);rect(q[0],q[1],1,1,'#dfb7dd')}
}
function character21(x,y,type,angle=0,walk=false,phase='idle',progress=0,weapon=0,frame=0){
 const p=armor21[type]||armor21.guard,heavy=type==='knight',heroic=type==='hero',scout=type==='scout',civil=type==='citizen',plate=heavy||heroic;
 const flip=Math.cos(angle)<-.25?-1:1,back=Math.sin(angle)<-.65,front=Math.sin(angle)>.65;
 const moving=walk&&motion21(),step=moving?Math.floor(frame/88)%6:0,stride=moving?[0,2,3,0,-2,-3][step]:0;
 const bob=moving?[0,1,2,1,1,2][step]:0,wind=phase==='wind',swing=phase==='swing',dash=phase==='dodge',hit=phase==='hurt';
 const q=clamp21(progress),lean=dash?3:wind?-2:swing?Math.round(3*Math.sin(Math.PI*q)):hit?-2:0;
 const X=Math.round(x)+lean*flip,Y=Math.round(y)-bob+(dash?3:0)+(hit?1:0);
 const B=heavy?9:scout?5:7,headY=heavy?-27:scout?-23:-25;
 const r=(a,b,w,h,col)=>rect(X+(flip>0?a:-a-w+1),Y+b,w,h,col);
 const shape=(pts,col)=>poly(pts.map(([a,b])=>[X+a*flip,Y+b]),col);
 g.save();
 g.globalAlpha*=.38;poly([[x-9,y+3],[x+6,y+2],[x+14,y+6],[x-5,y+7]],'#20291f');g.restore();
 // Cloak, coat tail or scout satchel: asymmetric silhouettes behind articulated limbs.
 if(heroic||heavy){const tail=moving?Math.round(stride*.7):0;
  shape([[-B,-16],[-B+5,-17],[-3,1],[-7+tail,6],[-B-3+tail,4],[-B-2,-6]],p.ink);
  shape([[-B+1,-15],[-B+4,-15],[-4,1],[-7+tail,4],[-B-1+tail,2]],p.cloth);r(-B+2,-13,1,12,p.trim);
 }else if(scout){r(-8,-8,5,8,p.ink);r(-7,-7,4,5,p.cloth);r(-7,-7,3,1,p.trim)}
 else{shape([[-6,-8],[6,-8],[7,2],[-7,2]],p.ink);r(-5,-7,10,7,p.cloth)}
 // Feet and legs move in antiphase, with separate knee, shin, toe.
 for(const [side,k] of [[-4,stride],[1,-stride]]){
  const yy=dash?-1:0;
  r(side,-5,4,8+k*.5,p.ink);r(side+1,-4,2,5+k*.5,p.dark);
  r(side,1+k*.5+yy,4,3,p.mid);r(side-1,4+k*.5+yy,6,2,p.ink);r(side,4+k*.5+yy,4,1,p.light);
 }
 // Torso taper, belt and shoulder mass.
 shape([[-B,-16],[-B+3,-19],[B-3,-19],[B,-15],[B-2,-5],[-B+2,-4]],p.ink);
 shape([[-B+1,-15],[-B+3,-18],[B-3,-18],[B-1,-15],[B-3,-6],[-B+3,-5]],p.mid);
 if(plate){
  shape([[-B+2,-17],[0,-18],[B-3,-16],[B-4,-12],[0,-10],[-B+3,-12]],p.light);
  r(-B+3,-16,B,1,p.edge);r(-B+3,-10,2*B-6,1,p.dark);r(-B+3,-8,2*B-6,1,p.light);
  if(back){r(-4,-17,8,11,p.cloth);r(-3,-16,1,9,p.trim)}
  else{r(-1,-15,2,5,p.dark);r(-1,-14,1,3,p.edge)}
 }else{shape([[-B+2,-17],[-1,-18],[B-2,-15],[B-3,-7],[-B+3,-6]],p.cloth);r(-B+3,-16,2,9,p.trim);r(1,-13,3,1,p.light)}
 r(-B+2,-6,2*B-4,2,p.ink);r(-1,-6,3,2,p.trim);
 if(heavy){r(-11,-17,7,5,p.ink);r(-10,-17,6,3,p.light);r(-10,-17,5,1,p.edge);r(5,-17,6,5,p.ink);r(6,-16,4,3,p.mid)}
 else if(heroic){r(-9,-16,5,4,p.dark);r(-8,-16,4,2,p.light);r(4,-16,4,3,p.light)}
 // Distinct head shapes: antlered closed helm, broad crested helm, pointed hood, open leather cap.
 if(heroic){
  shape([[-5,headY+1],[-3,headY-2],[3,headY-2],[5,headY+1],[5,headY+7],[2,headY+10],[-3,headY+9],[-5,headY+6]],p.ink);
  r(-4,headY+1,8,6,p.light);r(-3,headY,5,2,p.edge);r(-4,headY+3,1,5,p.dark);
  shape([[-5,headY+1],[-7,headY-5],[-4,headY-3],[-2,headY]],p.dark);r(-6,headY-4,1,3,p.trim);
  shape([[3,headY],[5,headY-4],[7,headY-5],[5,headY+1]],p.dark);r(5,headY-3,1,3,p.trim);
  if(!back){r(-3,headY+3,6,2,p.ink);r(front?-2:1,headY+3,2,1,'#e9c98e');r(-1,headY+6,3,1,p.dark)}else r(-1,headY+1,1,7,p.dark);
 }else if(heavy){
  shape([[-7,headY+1],[-5,headY-2],[5,headY-2],[7,headY+1],[6,headY+8],[-6,headY+8]],p.ink);
  r(-6,headY+1,12,6,p.mid);r(-5,headY,9,2,p.light);r(-5,headY+2,10,1,p.edge);
  if(!back){r(-5,headY+4,10,2,p.ink);r(-2,headY+4,4,1,p.edge)}else r(-1,headY+1,2,7,p.dark);
  shape([[-3,headY-2],[-2,headY-7],[4,headY-6],[3,headY-2]],'#6d4142');r(-1,headY-6,4,1,'#ae7465');
 }else if(scout){
  shape([[-6,headY+2],[-3,headY-3],[1,headY-5],[5,headY],[6,headY+7],[2,headY+9],[-5,headY+7]],p.ink);
  shape([[-5,headY+2],[-2,headY-2],[1,headY-4],[4,headY],[4,headY+6],[-4,headY+6]],p.mid);
  r(-3,headY,2,4,p.light);if(!back){r(-2,headY+3,5,4,p.skin);r(1,headY+3,1,1,p.ink);r(-3,headY+6,7,2,p.cloth)}
 }else{
  r(-5,headY+1,10,8,p.ink);r(-4,headY+2,8,6,p.skin);r(-5,headY,10,3,p.dark);r(-4,headY,7,1,p.light);
  if(!back){r(1,headY+4,2,1,p.ink);r(-1,headY+7,4,1,p.dark)}else r(-4,headY+3,8,5,p.dark);
 }
 // Shield face or off-hand, with curved outline and deliberate heraldic mark.
 if(heavy||heroic){let sx=heavy?-13:-10,sy=wind?-16:-12,sw=heavy?10:7,sh=heavy?16:12;
  shape([[sx,sy],[sx+sw,sy],[sx+sw,sy+sh-5],[sx+Math.floor(sw/2),sy+sh],[sx,sy+sh-5]],p.ink);
  shape([[sx+1,sy+1],[sx+sw-1,sy+1],[sx+sw-1,sy+sh-5],[sx+Math.floor(sw/2),sy+sh-2],[sx+1,sy+sh-5]],p.mid);
  r(sx+1,sy+1,sw-2,1,p.edge);r(sx+Math.floor(sw/2),sy+3,1,sh-7,p.trim);r(sx+2,sy+5,sw-4,1,p.trim);
 }else{r(-B-1,-13,4,7,p.dark);r(-B,-7,3,2,p.skin)}
 if(!civil){
  const a=wind?angle-1.4*flip:swing?angle-1.1+q*2.2:dash?angle+Math.PI:back?-1.8:front?1.0:flip>0?-.65:Math.PI+.65;
  const hx=X+flip*(wind?4:heavy?9:7)+Math.round(Math.cos(a)*(swing?3:0)),hy=Y-9+(swing?2:wind?-2:0);
  pixelLine08(X+flip*(B-2),Y-14,hx,hy,p.ink,4);pixelLine08(X+flip*(B-2),Y-13,hx,hy,p.mid,2);
  rect(hx-1,hy-1,3,3,p.light);blade21(hx,hy,a,heroic?weapon:scout?3:heavy?4:0);
 }
}
character08=character21; // Existing atlas and legacy sprite probes now use live art.
function pose21(player,entity,x,y){
 let a=0,walk=false,phase='idle',p=0,id=0;
 if(playing&&player){a=attackWind>0?attackFacing:facing;walk=Object.keys(keys).some(k=>keys[k]&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k));id=hero.weapon;
  const arc=fx.find(v=>v.kind==='arc'&&v.owner08==='hero');
  if(attackWind>0){phase='wind';p=1-attackWind/.13}else if(dodgeTime>0){phase='dodge';p=1-dodgeTime/.18}else if(arc){phase='swing';p=1-arc.t/.24;a=arc.a}
 }else if(playing&&entity){
  const tx=entity.route?.[0]?.x??hero.x,ty=entity.route?.[0]?.y??hero.y;
  a=entity.wind?entity.angle:Math.atan2(ty-y,tx-x);walk=!entity.wind&&Math.hypot(hero.x-x,hero.y-y)>14&&Math.hypot(hero.x-x,hero.y-y)<180;
  if(entity.wind>0){phase='wind';p=1-entity.wind/(entity.type==='knight'?.62:entity.type==='scout'?.32:.48)}else{const arc=fx.find(v=>v.kind==='arc'&&!v.owner08&&Math.hypot(v.x-x,v.y-y)<2);if(arc){phase='swing';p=1-arc.t/.2;a=arc.a}}
 }else walk=!playing;
 return {a,walk,phase,p:clamp21(p),id};
}
actor=function(x,y,col,player,entity=null){
 const type=player?'hero':entity?.type|| (col==='#71818c'?'knight':col==='#60794b'?'scout':col==='#857046'?'citizen':'guard');
 const v=pose21(player,entity,x,y),hit=playing&&fx.find(e=>e.kind===(player?'hurt':'hit')&&Math.hypot(e.x-x,e.y-y)<4);
 const recoil=hit&&motion21()?Math.sin(clamp21((feel09[hit.kind]-hit.t)/.18)*Math.PI)*2:0;
 const phase=hit&&hit.t>feel09[hit.kind]-.09&&v.phase==='idle'?'hurt':v.phase;
 g.save();try{g.translate(x,y);g.scale(.91,.94);g.translate(-x,-y);character21(x+Math.cos(hit?.angle||0)*recoil,y+Math.sin(hit?.angle||0)*recoil,type,v.a,v.walk,phase,v.p,v.id,clock)}finally{g.restore()}
};
/* Directional sparks, low dust, readable enemy anticipation; no RNG or gameplay side effects. */
impact09=function(ctx,e){
 const life=feel09[e.kind]||.38,p=clamp21(1-e.t/life),motion=motion21(),a=e.angle||0;
 const colors=e.kind==='dust'?['#a3906f','#c6b38b','#6e6652']:e.kind==='hurt'?['#a45a46','#e09a70','#713c35']:e.weapon===2?['#a393bd','#e0c6e7','#6f627f']:['#b6a681','#f0dfb5','#74634a'];
 const at=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 ctx.save();try{
  if(e.kind==='fall'){
   ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));ctx.rotate(Math.round(a/(Math.PI/2))*Math.PI/2);
   ctx.globalAlpha=clamp21((1-p)*2);at(-11,2,23,3,'#32352c');at(-9,-4,12,7,'#41474a');at(-7,-4,9,3,e.type==='knight'?'#9ba8a8':e.type==='scout'?'#71865b':'#a47b5c');at(2,-4,6,6,'#343c3e');at(3,-4,4,2,'#b9bdad');at(-12,-2,5,3,'#484c40');at(-11,2,6,2,'#343a35');at(9,-6,10,1,'#b4b8a7');ctx.restore();
  }
  const n=motion?(e.kind==='dust'?8:e.kind==='fall'?9:12):3;
  for(let i=0;i<n;i++){
   const h=pixelNoise(i,Math.round(e.x),Math.round(e.y)),dir=a+(i/(n-1)-.5)*(e.kind==='dust'?1.5:2.4);
   const travel=(4+h*17)*p,xx=e.x+Math.cos(dir)*travel,yy=e.y+Math.sin(dir)*travel,z=motion?Math.sin(p*Math.PI)*(3+h*9):0;
   ctx.globalAlpha=(1-p)*.25;at(xx,yy+1,3,1,'#30372c');
   ctx.globalAlpha=clamp21((1-p)*1.5);
   if(e.kind==='dust'){at(xx,yy-z,3+Math.floor(h*2),2,colors[i%3]);}
   else{at(xx,yy-z-8,2,i%3?1:2,colors[i%3]);if(p<.62&&i%3===0){at(xx-Math.cos(dir)*2,yy-z-8-Math.sin(dir)*2,2,1,colors[0]);at(xx-Math.cos(dir)*4,yy-z-8-Math.sin(dir)*4,1,1,colors[2])}}
  }
  if(e.kind!=='dust'&&e.kind!=='fall'&&p<.18){ctx.globalAlpha=(1-p/.18)*.92;at(e.x-2,e.y-11,4,2,colors[1]);at(e.x,e.y-14,1,8,colors[1]);at(e.x-4,e.y-10,9,1,colors[0])}
 }finally{ctx.restore()}
};
combatArt=function(){
 if(!playing)return;g.save();g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 try{
  for(const f of foes){if(f.hp<=0||!f.wind)continue;const a=f.angle,wind=1-f.wind/(f.type==='knight'?.62:f.type==='scout'?.32:.48),r=25;
   // Gameplay sector is unchanged; leading edge becomes brighter as hit approaches.
   g.fillStyle='rgba(135,57,39,'+(.10+.12*wind)+')';g.beginPath();g.moveTo(f.x,f.y);g.arc(f.x,f.y,r,a-Math.acos(.4),a+Math.acos(.4));g.closePath();g.fill();
   g.strokeStyle=wind>.72?'#edb37d':'#a96a4b';g.lineWidth=1;g.stroke();
   rect(f.x-6,f.y-37,12,2,'#302b26');rect(f.x-6,f.y-37,12*clamp21(wind),2,'#e8b57b');
  }
  for(const e of fx){if(e.kind!=='arc')continue;const own=e.owner08==='hero',life=own?.24:.2,p=clamp21(1-e.t/life),r=own?([29,33,38][e.weapon08]||29):25;
   const n=motion21()?19:9,extent=motion21()?Math.min(1,.32+p*2.4):1,half=own?Math.acos(.25):Math.acos(.4);
   const pal=own?(e.weapon08===2?['#817195','#bda8ce','#f2e3ed']:['#8c7d5f','#d5bc87','#f3ead3']):['#7d4c38','#c78357','#f0c29a'];
   g.globalAlpha=clamp21((1-p)*1.5);
   for(let j=0;j<n;j++){const k=j/(n-1);if(k>extent)continue;const a=e.a-half+2*half*k,rr=r-1;
    const xx=e.x+Math.cos(a)*rr,yy=e.y+Math.sin(a)*rr;
    rect(xx,yy,2,2,pal[1]);if(j%2===0)rect(xx,yy-1,2,1,pal[2]);if(j%3===0&&p<.62)rect(e.x+Math.cos(a)*(rr-3),e.y+Math.sin(a)*(rr-3),2,1,pal[0]);
   }g.globalAlpha=1;
  }
  if(layout(hero.stage).some(b=>hero.x>=b.x-5&&hero.x<=b.x+b.w+13&&hero.y>=b.y-36&&hero.y<b.y+5))actor(hero.x,hero.y,'#404b55',true);
 }finally{g.restore()}
};
const labBefore21=artLab;
artLab=function(){labBefore21();const section=document.createElement('section');section.className='district18-atlas';section.innerHTML='<p class="eyebrow">Iron & Ash · Персонажи и боевые фазы</p><p>Игровой рендер, четыре класса, четыре направления, три вида оружия и шесть кадров шага.</p>';const canvas=document.createElement('canvas');canvas.id='actor21atlas';canvas.width=288;canvas.height=240;canvas.style.cssText='position:static;width:100%;height:auto;image-rendering:pixelated';const out=canvas.getContext('2d'),snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;snap.getContext('2d').drawImage(c,0,0);
 try{c.width=288;c.height=240;g.imageSmoothingEnabled=false;rect(0,0,288,240,'#3c4936');for(let i=0;i<4;i++)for(let j=0;j<4;j++)character21(36+i*72,37+j*46,['hero','guard','scout','knight'][i],[0,Math.PI/2,Math.PI,-Math.PI/2][j],false,'idle',0,0,0);for(let i=0;i<6;i++)character21(24+i*48,230,'hero',0,true,'idle',0,0,i*88);out.drawImage(c,0,0)}finally{c.width=snap.width;c.height=snap.height;g.imageSmoothingEnabled=false;g.drawImage(snap,0,0)}
 section.appendChild(canvas);document.querySelector('#menu .panel').appendChild(section)
};
