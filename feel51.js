/* 0.51 — Material resonance: impact transients and distance-driven footsteps. */
const cue51={cloth:801,leather:802,metal:803,grass:804,dirt:805,stone:806,wood:807};
const soundSpec51={
 801:[.10,84,.34,.02],802:[.13,112,.40,.04],803:[.21,196,.23,.32],
 804:[.09,64,.25,.005],805:[.10,79,.30,.008],806:[.12,154,.25,.12],807:[.13,118,.21,.08]
};
const sampleBefore51=sample09,soundBefore51=sound,impactBefore51=impact09;
sample09=function(cue,rate=24000){
 const spec=soundSpec51[cue];if(!spec)return sampleBefore51(cue,rate);
 const [len,f,noiseGain,ring]=spec,N=Math.ceil(rate*len),data=new Float32Array(N);
 let seed=(cue*7919)>>>0,lp=0,prev=0;
 for(let i=0;i<N;i++){
  const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;
  lp+=.10*(n-lp);const click=n-prev;prev=n;
  const envelope=Math.min(1,t/.002)*Math.min(1,(len-t)/.018);
  const low=.24*Math.sin(2*Math.PI*f*t)*Math.exp(-t*48);
  const grit=noiseGain*(cue===803||cue===806?click*.45:lp*.8+(n-lp)*.25)*Math.exp(-t*40);
  const overtone=ring*(Math.sin(2*Math.PI*1381*t)+.45*Math.sin(2*Math.PI*2237*t))*Math.exp(-t*(cue===803?17:36));
  data[i]=Math.max(-.8,Math.min(.8,(low+grit+overtone)*envelope))
 }return data
};
let activeVoices51=0;
sound=function(cue=240){
 if(!soundSpec51[cue])return soundBefore51(cue);
 if(!settings.volume||activeVoices51>=6||!audio||audio.state!=='running')return;
 try{
  const key=cue+':'+audio.sampleRate;let buffer=audioCache09.get(key);
  if(!buffer){const v=sample09(cue,audio.sampleRate);buffer=audio.createBuffer(1,v.length,audio.sampleRate);buffer.copyToChannel(v,0);audioCache09.set(key,buffer)}
  const source=audio.createBufferSource(),gain=audio.createGain();source.buffer=buffer;
  gain.gain.value=settings.volume/100*(cue>=804?.13:.22);
  source.connect(gain).connect(audio.destination);activeVoices51++;
  let ended=false;const finish=()=>{if(ended)return;ended=true;activeVoices51=Math.max(0,activeVoices51-1);source.disconnect();gain.disconnect()};
  source.onended=finish;try{source.start()}catch{finish()}
 }catch{}
};
function impactMaterial51(f){
 return f?.elite23==='sentinel'||f?.elite23==='marshal'||f?.type==='knight'?'metal':f?.type==='guard'||f?.elite23==='raider'?'leather':'cloth'
}
function heroMaterial51(){return gear46()?.body==='mail'?'metal':gear46()?.body==='leather'?'leather':'cloth'}
function materialEvent51(e,mat){
 if(beginning40()){e.material51=mat;sound(cue51[mat])}return e
}
feel09.step51=.24;
const colors51={cloth:['#8e8067','#b2a183','#605747'],leather:['#9e7c56','#c3a378','#624934'],metal:['#a6aa98','#e7d8ab','#7b8b83'],grass:['#687c48','#9ba16c','#414f38'],dirt:['#98805d','#c2ad83','#756447'],stone:['#898a7f','#c3c0aa','#666b62'],wood:['#8e7555','#bba17b','#66513a']};
impact09=function(ctx,e){
 const mat=e.material51,pal=colors51[mat];
 if(!pal||!['hit','hurt','step51'].includes(e.kind))return impactBefore51(ctx,e);
 const foot=e.kind==='step51',life=foot?.24:e.kind==='hurt'?.30:.38,p=clamp21(1-e.t/life),motion=motion21();
 if(foot&&!motion)return;
 const metal=mat==='metal',n=motion?(foot?4:metal?9:5):2,a=e.angle||0;
 ctx.save();try{
  const at=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  ctx.globalAlpha=clamp21((1-p)*(foot?.65:1.25));
  for(let i=0;i<n;i++){
   const h=pixelNoise(i,Math.round(e.x),Math.round(e.y)),ang=a+(i/(n-1)-.5)*(metal?1.7:2.4);
   const v=(foot?4:metal?22:9)*(0.55+h*.45)*p;
   const xx=e.x+Math.cos(ang)*v,yy=e.y+Math.sin(ang)*v-(foot?0:10)-(motion?Math.sin(p*Math.PI)*(metal?7:3):0);
   at(xx,yy,metal?2:1,foot?1:2,pal[i%3]);
   if(metal&&motion&&p<.65&&i%2===0)at(xx-Math.cos(ang)*3,yy-Math.sin(ang)*3,2,1,pal[0])
  }
  if(metal&&p<.18){ctx.globalAlpha=(1-p/.18)*.85;at(e.x-2,e.y-11,4,2,pal[1]);at(e.x,e.y-13,1,6,pal[1])}
 }finally{ctx.restore()}
};
function surface51(h=hero){
 if(room41(h))return 'wood';
 const road=road36(h);
 if(road)return Math.abs(h.y-roadY36(road,h.x))<=15?'dirt':'grass';
 if(h.stage>=2)return roadDistance10(h.x,h.y,Math.min(4,h.stage))<=0?'stone':'grass';
 return Math.min(Math.abs(h.y-140),Math.abs(h.x-214))<=15?'dirt':'grass'
}
const foot51={place:null,distance:0,side:1};
function resetFoot51(){Object.assign(foot51,{place:null,distance:0,side:1})}
function stepSound51(n,place){
 if(place!==foot51.place){resetFoot51();foot51.place=place;return}
 if(!Number.isFinite(n)||n<=.01||n>=12||!playing||dodgeTime>0)return;
 foot51.distance+=n;
 if(foot51.distance<12)return;
 foot51.distance-=12;foot51.side=-foot51.side;
 const mat=surface51(),a=gait47.angle;
 sound(cue51[mat]);
 if(motion21()){
  const x=hero.x-Math.cos(a)*3+Math.sin(a)*foot51.side*2,y=hero.y-Math.sin(a)*3-Math.cos(a)*foot51.side*2;
  fx.push({kind:'step51',material51:mat,x,y,t:.24,angle:a+Math.PI})
 }
}
const stepBefore51=stepGait47,startBefore51=start,artBefore51=combatArt;
stepGait47=function(x,y,place){const ret=stepBefore51(x,y,place);stepSound51(gait47.moving?Math.hypot(hero.x-x,hero.y-y):0,place);return ret};
start=function(i){resetFoot51();const ret=startBefore51(i);if(playing)foot51.place=place37();return ret};
combatArt=function(){
 artBefore51();if(!playing||!beginning40()||!room41()&&!road36())return;
 // Interior and road scenes suppress the original impact layer.
 g.save();try{g.translate(Math.round(W/2-hero.x),Math.round(H/2-hero.y));
 for(const e of fx)if(e.kind==='step51'||e.material51&&['hit','hurt'].includes(e.kind))impact09(g,e)
 }finally{g.restore()}
};
