'use strict';
const fs=require('node:fs'),path=require('node:path');
function generateCharacters(){
 const roles={
 farm:["687456","8c956c","45503b","cap","basket"],farm_alt:["847459","a69670","584c39","cap","basket"],
 smith:["62594d","827464","403b33","apron","hammer"],bake:["998570","b3a68e","665c4d","apron","bread"],
 cleaner:["6d7060","969982","484d41","hood","broom"],guard:["666e69","a1aaa0","424a45","helmet","spear"],
 scribe:["6b6572","978a99","49434e","hood","book"],merchant:["78604b","a58a68","514338","hat","purse"],merchant_alt:["65766e","8ea095","414e49","hat","purse"],
 healer:["848678","adad96","54594c","hood","book"],wood:["6b755c","929a75","48523d","cap","axe"],
 mason:["82766a","aa9b85","574f46","apron","hammer"],priest:["515b60","798689","363f44","robe","book"],
 unemployed:["746b58","9b8b6c","4b4639","plain","none"],unemployed_alt:["686c71","8a9197","46494b","plain","none"],
 child:["9b8261","b5a078","65563f","plain","none"],retired:["77766a","999889","505047","hood","cane"],
 hero:["625e55","a69a7f","373e39","cloak","none"]
 };
 const out={};const outline="#37362e";
 for(const [role,palette] of Object.entries(roles)){
  const [mid,light,shade,style,baseTool]=palette;
  const tool=role==="wood"||role==="mason"?"basket":baseTool;
  const cells=[];const poseSignatures=new Set();
  for(let dir=0;dir<4;dir++)for(let frame=0;frame<13;frame++){
   let shapes=[];
   const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
   const point=(p,pad=1)=>[clamp(p[0],pad,40-pad),clamp(p[1],pad,56-pad)];
   const R=(x,y,w,h,c)=>{const a=point([x,y]),b=point([x+w,y+h]);if(b[0]>a[0]&&b[1]>a[1])shapes.push(`<rect x="${a[0]}" y="${a[1]}" width="${b[0]-a[0]}" height="${b[1]-a[1]}" fill="#${c}"/>`);};
   const P=(points,c,stroke=false)=>shapes.push(`<polygon points="${points.map(p=>point(p).join(",")).join(" ")}" fill="#${c}"${stroke?` stroke="${outline}" stroke-width="1" stroke-linejoin="round"`:""}/>`);
   const L=(points,c,w)=>shapes.push(`<polyline points="${points.map(p=>point(p,w/2+1).join(",")).join(" ")}" fill="none" stroke="#${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
   const side=dir<2,back=dir===2,walk=frame>=1&&frame<=8,work=frame>=9;
   const a=walk?(frame-1)*Math.PI/4:0;
   const stride=walk?Math.round(Math.sin(a)*5):0, lift=walk?Math.round(Math.cos(a)*2):0;
   const bob=walk?Math.abs(lift):0, gesture=work?[0,2,4,1][frame-9]:0;
   const headY=7+bob+(role==="retired"?2:0),shoulderY=21+bob,hips=36+bob;
   shapes.push(`<ellipse cx="20" cy="50" rx="11" ry="3" fill="#292c25" opacity=".48"/>`);
   if(dir===1)shapes.push('<g transform="translate(40 0) scale(-1 1)">');
   const skin="bd9676",skinHi="d2ae88",hair=role==="retired"?"a7a597":"56483b";
   function leg(x,dx,raise,dark){
    const c=dark?"4c463b":"625849",boot=dark?"37382e":"484337";
    const k=x+Math.round(dx*.45),end=x+dx,y=48-Math.max(0,raise);
    L([[x,hips-2],[k,42-Math.max(0,raise)],[end,y-2]],c,5);
    P([[end-3,y-3],[end+2,y-3],[end+(side?5:3),y+1],[end-3,y+1]],boot,true);
   }
   function arm(x,y,dx,dy,dark){const k=[x+Math.round(dx*.5),y+6],e=[x+dx,y+dy];L([[x,y],k,e],dark?shade:mid,5);L([k,e],dark?mid:light,2);R(e[0]-1,e[1]-1,3,3,skin);return e;}
   function held(end,kind){
    const [x,y]=end;
    if(kind==="none")return;
    if(kind==="hammer"){L([[x,y],[x+5,y-7]],"806341",2);P([[x+2,y-9],[x+8,y-7],[x+7,y-4],[x+1,y-6]],"949c94",true);}
    else if(kind==="axe"){L([[x,y+3],[x+6,y-9]],"8b6a48",2);P([[x+4,y-10],[x+11,y-11],[x+12,y-5],[x+6,y-5]],"9fa59a",true);}
    else if(kind==="spear"||kind==="cane"||kind==="broom"){L([[x-1,48],[x+3,kind==="spear"?8:22]],"96764e",2);if(kind==="spear")P([[x+3,3],[x+6,10],[x+1,10]],"aab5ac",true);if(kind==="broom")P([[x-4,44],[x+2,43],[x+5,50],[x-5,50]],"ad9665",true);}
    else if(kind==="book"){P([[x-3,y-4],[x+5,y-4],[x+6,y+3],[x-3,y+3]],"776047",true);L([[x,y-3],[x,y+2]],"d1c2a0",1);}
    else if(kind==="bread"){P([[x-3,y-1],[x-1,y-5],[x+5,y-5],[x+7,y-1],[x+5,y+2],[x-2,y+2]],"b99561",true);L([[x,y-4],[x+2,y-1]],"dbc08b",1);}
    else {P([[x-3,y-2],[x+5,y-2],[x+6,y+4],[x-3,y+4]],"8f7651",true);L([[x-1,y-2],[x+1,y-5],[x+4,y-2]],"b69e73",1);}
   }
   if(side){
    leg(19,-stride,-lift,true);arm(20,shoulderY,-stride*.7,11,true);
    leg(20,stride,lift,false);
    P([[14,shoulderY-2],[24,shoulderY-2],[27,shoulderY+5],[24,hips-4],[26,hips+1],[13,hips+1],[15,hips-5],[12,shoulderY+3]],mid,true);
    P([[14,shoulderY],[18,shoulderY],[17,hips-3],[13,hips]],shade);L([[18,shoulderY],[23,shoulderY],[24,shoulderY+5]],light,2);
    if(style==="apron")P([[20,shoulderY+4],[25,shoulderY+4],[26,hips+2],[18,hips+2]],"ae9b7c",true);
    if(style==="robe"||style==="cloak")P([[13,shoulderY],[18,shoulderY],[17,hips+6],[10,hips+5]],shade,true);
    if(style==="helmet")P([[14,shoulderY],[23,shoulderY],[25,shoulderY+11],[15,shoulderY+12]],"858d83",true);
    R(14,hips-5,12,2,"51483b");R(22,hips-5,2,2,"c0a376");
    const hand=arm(21,shoulderY+3,work?5+gesture*.75:-stride*.7,work?7-gesture:12,false);
    if(work||["guard","retired"].includes(role))held(hand,tool);
    P([[15,headY+1],[23,headY],[26,headY+3],[25,headY+7],[27,headY+8],[24,headY+10],[22,headY+12],[16,headY+11],[14,headY+7]],skin,true);
    P([[15,headY+1],[23,headY],[25,headY+3],[18,headY+4],[17,headY+9],[14,headY+7]],hair);R(22,headY+5,2,3,skinHi);R(24,headY+5,1,1,"484137");
   }else{
    leg(15,Math.round(stride*.25),lift,true);leg(25,-Math.round(stride*.25),-lift,false);
    arm(12,shoulderY+2,-2,11+Math.round(stride*.45),true);
    P([[12,shoulderY],[17,shoulderY-2],[23,shoulderY-2],[28,shoulderY],[30,shoulderY+5],[26,hips-3],[28,hips+1],[12,hips+1],[14,hips-3],[10,shoulderY+5]],mid,true);
    P([[12,shoulderY+1],[16,shoulderY],[16,hips-3],[12,hips]],shade);
    L([[17,shoulderY],[22,shoulderY],[27,shoulderY+2]],light,2);
    if(style==="apron")P([[16,shoulderY+4],[24,shoulderY+4],[26,hips+2],[14,hips+2]],"ae9b7c",true);
    if(style==="robe"||style==="cloak")P([[13,shoulderY],[27,shoulderY],[30,hips+5],[10,hips+5]],back?shade:mid,true);
    if(style==="helmet"){P([[14,shoulderY],[26,shoulderY],[27,hips-4],[13,hips-4]],"858d83",true);for(let y=shoulderY+4;y<hips-5;y+=3)L([[16,y],[24,y]],"a6aca0",1);}
    R(13,hips-5,14,2,"51483b");R(19,hips-5,3,2,"b8a074");
    if(style==="robe"&&!back){R(19,shoulderY+3,2,10,"c1ad77");R(16,shoulderY+6,8,2,"c1ad77");}
    const hand=arm(28,shoulderY+2,work?-4-gesture*.5:2,work?8-gesture:11-Math.round(stride*.45),false);
    if(work||["guard","retired"].includes(role))held(hand,tool);
    P([[15,headY+1],[25,headY+1],[27,headY+5],[25,headY+11],[22,headY+13],[18,headY+13],[15,headY+10],[13,headY+5]],back?hair:skin,true);
    if(!back){R(16,headY+4,8,2,skinHi);R(16,headY+6,2,1,"484137");R(22,headY+6,2,1,"484137");R(19,headY+7,2,2,"a78164");R(18,headY+10,4,1,"8a6550");}
    P([[14,headY+2],[17,headY],[23,headY],[26,headY+2],[25,headY+5],[15,headY+5]],hair);
   }
   if(style==="cap"||style==="hat"){P([[13,headY+2],[15,headY-3],[24,headY-3],[27,headY+2],[29,headY+4],[11,headY+4]],light,true);L([[12,headY+3],[28,headY+3]],shade,2);}
   if(style==="hood"||style==="robe"){P([[12,headY+5],[12,headY+1],[16,headY-4],[23,headY-4],[28,headY+1],[28,headY+6],[25,headY+3],[23,headY],[17,headY],[15,headY+4]],mid,true);}
   if(style==="helmet"){P([[13,headY+7],[13,headY+1],[16,headY-3],[24,headY-3],[27,headY+1],[27,headY+7],[24,headY+4],[16,headY+4]],"8d968d",true);L([[16,headY],[24,headY]],"c1c6b8",1);R(19,headY+3,2,5,"a6ada2");}
   if(style==="hat"){R(25,hips-8,5,6,"9b825a");R(26,hips-7,3,1,"d0b886");}
   if(dir===1)shapes.push("</g>");
   if(walk||work){
    const signature=dir+":"+(walk?"walk":"work")+":"+shapes.join("");
    if(poseSignatures.has(signature))throw Error("Duplicate pose "+role+" "+dir+" "+frame);
    poseSignatures.add(signature);
   }
   cells.push(`<g transform="translate(${frame*40} ${dir*56})">${shapes.join("")}</g>`);
  }
  if(cells.length!==52||poseSignatures.size!==48)throw Error("Incomplete cells "+role);
  out[role]=`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="224" viewBox="0 0 520 224" shape-rendering="geometricPrecision">\n${cells.join("\n")}\n</svg>\n`;
 }
 return out;
}
const sheets=generateCharacters();for(const [name,svg] of Object.entries(sheets)){const file=path.join(__dirname,'../Godot/Art/District/char_'+name+'.svg');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==svg)throw Error('Stale '+name);}else fs.writeFileSync(file,svg);}
console.log('18 character sheets, 936 direction/pose cells; 864 distinct within-role direction/animation poses');
