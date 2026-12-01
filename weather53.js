/* 0.53 — Weathered roads: deterministic weather fronts, sheltered atmosphere and bounded ambient audio. */
function validWeather53(s){
 return record45(s)&&s.v===1&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=4294967295&&
 ['clear','rain','fog'].includes(s.kind)&&['clear','rain','fog'].includes(s.previous)&&
 finite45(s.elapsed,0,120)&&finite45(s.duration,30,120)&&s.elapsed<=s.duration&&finite45(s.age,0,3600)
}
function weather53(h=hero){return beginning40(h)?world35(h)?.weather53:null}
function initWeather53(){
 if(!beginning40())return null;
 const w=world35();if(!validWeather53(w.weather53))w.weather53={v:1,seed:((slot+1)*7919+371)>>>0,kind:'clear',previous:'clear',elapsed:0,duration:42,age:0};
 return w.weather53
}
function randomWeather53(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function advanceWeather53(s,dt){
 if(!validWeather53(s)||!Number.isFinite(dt)||dt<=0)return;
 const step=Math.min(.05,dt);s.age=(s.age+step)%3600;s.elapsed+=step;
 if(s.elapsed>=s.duration){
  s.elapsed-=s.duration;s.previous=s.kind;
  s.kind=s.kind==='clear'?(randomWeather53(s)<.62?'rain':'fog'):'clear';
  s.duration=42+Math.floor(randomWeather53(s)*35)
 }
}
function weatherMix53(s){
 if(!s)return {rain:0,fog:0};
 const q=clamp21(s.elapsed/5),k=q*q*(3-2*q);
 const weight=kind=>(s.previous===kind?1-k:0)+(s.kind===kind?k:0);
 return {rain:weight('rain'),fog:weight('fog')}
}
function outdoorMix53(h=hero){return room41(h)?{rain:0,fog:0}:weatherMix53(weather53(h))}
function weatherLabel53(s){if(!s)return '';return {clear:'Ясно',rain:'Дождь',fog:'Туман'}[s.kind]||''}
const atmosphereBefore53=atmosphere52;
atmosphere52=function(h=hero){
 const day=atmosphereBefore53(h);if(!day)return null;
 const m=outdoorMix53(h),amount=.24*m.rain+.12*m.fog;
 return {...day,dark:Math.min(.52,day.dark+.09*m.rain+.04*m.fog),rgb:day.rgb.map((v,i)=>Math.round(v*(1-amount)+[68,79,80][i]*amount))}
};
function rainStrokes53(h,w,hgt,s,intensity,motion){
 if(intensity<=.002||!s)return [];
 const ox=Math.round(w/2-h.x),oy=Math.round(hgt/2-h.y),spacing=Math.max(24,Math.ceil(Math.sqrt(w*hgt/115)));
 const phase=motion?s.age:0,dx=phase*31,dy=phase*88;
 const out=[];
 for(let iy=Math.floor((-oy-dy)/spacing)-1;iy<=Math.ceil((hgt-oy-dy)/spacing)+1;iy++)for(let ix=Math.floor((-ox-dx)/spacing)-1;ix<=Math.ceil((w-ox-dx)/spacing)+1;ix++){
  const n=pixelNoise(ix,iy,531);
  if(n>intensity*.78)continue;
  const x=ix*spacing+dx+ox+pixelNoise(ix,iy,532)*spacing,y=iy*spacing+dy+oy+pixelNoise(ix,iy,533)*spacing;
  if(x<-8||x>w+8||y<-12||y>hgt+12)continue;
  out.push({x,y,len:4+Math.floor(n*7),alpha:.18+.15*n})
 }return out.slice(0,144)
}
function paintWeather53(ctx,h,w,hgt){
 const s=weather53(h),m=outdoorMix53(h);if(!s||m.rain+m.fog<.002)return;
 ctx.save();try{
  const motion=motion21(),ox=Math.round(w/2-h.x),oy=Math.round(hgt/2-h.y);
  if(m.fog>.002){
   ctx.globalAlpha=.075*m.fog;ctx.fillStyle='#b9c3b5';ctx.fillRect(0,0,w,hgt);
   const shift=motion?s.age*3:0,cell=110;
   for(let iy=Math.floor(-oy/cell)-1;iy<=Math.ceil((hgt-oy)/cell)+1;iy++)for(let ix=Math.floor((-ox-shift)/cell)-1;ix<=Math.ceil((w-ox-shift)/cell)+1;ix++){
    const x=ix*cell+shift+ox+pixelNoise(ix,iy,534)*cell,y=iy*cell+oy+pixelNoise(iy,ix,535)*cell,r=58+pixelNoise(ix,iy,536)*28;
    if(x+r<0||x-r>w||y+r<0||y-r>hgt)continue;
    ctx.globalAlpha=1;const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'rgba(188,197,186,'+(.105*m.fog)+')');grad.addColorStop(1,'rgba(188,197,186,0)');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
   }
  }
  if(m.rain>.002){
   ctx.strokeStyle='#c2ccbe';ctx.lineWidth=1;
   for(const p of rainStrokes53(h,w,hgt,s,m.rain,motion)){
    ctx.globalAlpha=p.alpha*m.rain;ctx.beginPath();ctx.moveTo(Math.round(p.x),Math.round(p.y));ctx.lineTo(Math.round(p.x-2),Math.round(p.y+p.len));ctx.stroke()
   }
  }
 }finally{ctx.restore()}
}
/* Two quiet, loopable original noise beds. Existing music/UI/combat gain is untouched. */
function ambienceSample53(kind,rate=24000){
 const n=Math.ceil(rate*3),fade=Math.ceil(rate*.12),base=new Float32Array(n+fade),out=new Float32Array(n);
 let seed=kind==='rain'?83271:17419,lo=0,slow=0;
 for(let i=0;i<base.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=seed/2147483648-1,t=i/rate;
  lo+=.045*(v-lo);slow+=.0015*(v-slow);
  base[i]=kind==='rain'?(.15*(v-lo)+.23*lo)*(.82+.18*Math.sin(t*5)):(.72*lo+.9*slow)*(.70+.30*Math.sin(t*1.9))
 }
 for(let i=0;i<n;i++){
  const k=Math.max(0,(i-(n-fade))/fade);out[i]=base[i+fade]*(1-k)+base[Math.max(0,i-(n-fade))]*k
 }return out
}
function ambientMix53(h=hero,volume=settings.volume){
 if(!beginning40(h)||!Number.isFinite(volume)||volume<=0)return {wind:0,rain:0};
 const m=weatherMix53(weather53(h)),inside=!!room41(h),v=Math.min(100,volume)/100;
 return {wind:v*(inside?.006:.026)*(1+.4*m.fog),rain:v*m.rain*(inside?.012:.052)}
}
const ambient53={ctx:null,nodes:{},buffers:{}};
function stopAmbience53(){
 for(const n of Object.values(ambient53.nodes)){try{n.source.stop()}catch{}try{n.source.disconnect();n.gain.disconnect()}catch{}}
 ambient53.nodes={}
}
function syncAmbience53(){
 if(!playing||!beginning40()||document.hidden===true||!settings.volume||!audio||audio.state!=='running'){
  if(Object.keys(ambient53.nodes).length)stopAmbience53();return
 }
 try{
  if(ambient53.ctx!==audio){stopAmbience53();ambient53.ctx=audio;ambient53.buffers={}}
  const mix=ambientMix53();
  for(const kind of ['wind','rain']){
   const target=mix[kind];let node=ambient53.nodes[kind];
   if(!node&&target<.001)continue;
   if(!node){
    let buffer=ambient53.buffers[kind];
    if(!buffer){const samples=ambienceSample53(kind,audio.sampleRate);buffer=audio.createBuffer(1,samples.length,audio.sampleRate);buffer.copyToChannel(samples,0);ambient53.buffers[kind]=buffer}
    const source=audio.createBufferSource(),gain=audio.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;
    source.connect(gain).connect(audio.destination);source.start();node=ambient53.nodes[kind]={source,gain,target:-1}
   }
   if(Math.abs(node.target-target)>.0005){node.gain.gain.setTargetAtTime(target,audio.currentTime,.25);node.target=target}
  }
 }catch{stopAmbience53()}
}
const startBefore53=start,tickBefore53=battleTick,sceneBefore53=scene,hudBefore53=updateHUD;
start=function(i){stopAmbience53();const ret=startBefore53(i);if(playing&&initWeather53())save();return ret};
battleTick=function(dt){const ret=tickBefore53(dt);if(playing&&beginning40())advanceWeather53(initWeather53(),dt);return ret};
scene=function(){sceneBefore53();if(playing&&beginning40())paintWeather53(g,hero,W,H);syncAmbience53()};
updateHUD=function(){
 hudBefore53();if(!playing||!beginning40()||room41()||!refs22)return;
 const s=weather53(),m=weatherMix53(s);
 if(m.rain+m.fog>.5){
  const where=road36()?'Тракт':'Область '+String(hero.stage).padStart(2,'0');
  text22(refs22.nodes.chapter,where+' · '+clockLabel42(world35().life42)+' · '+(m.rain>m.fog?'Дождь':'Туман'))
 }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAmbience53()});
