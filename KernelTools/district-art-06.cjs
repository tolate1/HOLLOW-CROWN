'use strict';
const fs=require('node:fs'),path=require('node:path');
function architecture(){
 const assets={};
 function build(name,paint){
  let s=[],seed=2166136261;for(const c of name)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
  const r=(x,y,w,h,c)=>{if(w>0&&h>0)s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${c}"/>`)};
  const p=(pts,c)=>s.push(`<polygon points="${pts}" fill="#${c}"/>`);
  const line=(x,y,x2,y2,c,w=1)=>s.push(`<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="#${c}" stroke-width="${w}"/>`);
  const noise=(x,y,w,h,palette,count)=>{for(let i=0;i<count;i++)r(x+rand(w-2),y+rand(h-1),1+rand(2),1,palette[rand(palette.length)])};
  const base=(x=8,y=47,w=85,h=34,side=12)=>{p(`${x-3},${y+h-2} ${x+w+side+3},${y+h-8} ${x+w+side+3},${y+h+5} ${x+2},${y+h+8}`,"3b4335");r(x-2,y+h-4,w+4,7,"666153");p(`${x+w},${y+h-4} ${x+w+side},${y+h-12} ${x+w+side},${y+h-4} ${x+w},${y+h+3}`,"49483e")};
  const wall=(x,y,w,h,c,side="77766a",mortar="858477",brick=true)=>{
   r(x,y,w,h,c);p(`${x+w},${y} ${x+w+12},${y-8} ${x+w+12},${y+h-8} ${x+w},${y+h}`,side);
   if(brick)for(let yy=y+5;yy<y+h-2;yy+=6){r(x,yy,w,1,mortar);for(let xx=x+5+((yy-y)%12===5?0:6);xx<x+w-2;xx+=13)r(xx,yy+1,1,5,mortar)}
   noise(x+2,y+2,w-4,h-4,[c,mortar,side],Math.floor(w*h/25));
   r(x,y,2,h,"c0b49a");r(x+w-2,y,2,h,side);r(x,y+h-3,w,2,mortar);
  };
  const hip=(x,y,w,h,colors)=>{
   const [mid,lit,dark,edge]=colors,rx=x+13,ry=y+10,ex=x+w-18,ey=y+h;
   p(`${x},${ry} ${rx},${y} ${ex},${y} ${x+w},${ry-2} ${x+w-11},${ey} ${x},${ey}`,edge);
   p(`${x},${ry} ${rx},${y} ${ex},${y} ${ex-4},${ry} ${x+2},${ry+3}`,lit);
   p(`${x+2},${ry+3} ${ex-4},${ry} ${x+w-11},${ey-3} ${x},${ey-3}`,mid);
   p(`${ex},${y} ${x+w},${ry-2} ${x+w-11},${ey-3} ${ex-4},${ry}`,dark);
   line(rx,y+1,ex,y+1,lit,2);line(x+2,ry+3,ex-4,ry,edge,2);
   for(let yy=ry+6;yy<ey-3;yy+=4){const right=ex-5+Math.floor((yy-ry)*.18);for(let xx=x+3+((yy%8===0)?3:0);xx<right-4;xx+=7){r(xx,yy,5,1,dark);r(xx+1,yy-2,3,1,lit);if(rand(4)===0)r(xx+4,yy-1,1,1,edge)}}
   for(let yy=ry+2;yy<ey-4;yy+=5)line(ex-2,yy-2,x+w-9,yy-5,edge);
   r(x,ey-3,w-11,3,edge);r(x+2,ey,w-13,1,dark);
  };
  const window=(x,y,w=10,h=14,arch=false)=>{
   r(x-2,y-2,w+4,h+4,"6c6858");r(x,y,w,h,"2d3634");
   if(arch){p(`${x},${y+2} ${x+w/2},${y-4} ${x+w},${y+2}`,"2d3634");line(x-1,y+1,x+w/2,y-5,"c5b99d");line(x+w/2,y-5,x+w+1,y+1,"a49c87")}
   r(x+1,y+2,w-2,4,"a99773");r(x+1,y+7,w-2,Math.max(1,h-8),"4b5350");r(x+Math.floor(w/2),y,1,h,"736d5b");r(x,y+6,w,1,"736d5b");r(x-3,y+h,w+6,2,"c0b396");r(x-2,y+h+2,w+4,1,"58574a");
  };
  const door=(x,y,w=13,h=20,arch=false)=>{
   r(x-2,y-2,w+4,h+2,"81745e");r(x,y,w,h,"382f26");
   if(arch)p(`${x},${y+2} ${x+3},${y-4} ${x+w-3},${y-4} ${x+w},${y+2}`,"382f26");
   for(let xx=x+2;xx<x+w-1;xx+=3){r(xx,y+2,2,h-2,"594a37");r(xx,y+3,1,h-4,"776048")}
   r(x,y+5,w,2,"3b3e37");r(x,y+h-7,w,2,"3b3e37");r(x+w-4,y+11,2,2,"c2a16a");r(x-4,y+h,w+8,2,"b8aa8e");r(x-5,y+h+2,w+10,2,"8b836c");
  };
  const timber=(x,y,w,h)=>{r(x,y,w,h,"b6a17f");noise(x+2,y+2,w-4,h-4,["a99675","c8b18e","958567"],Math.floor(w*h/26));for(let xx=x;xx<x+w;xx+=18){r(xx,y,3,h,"564535");r(xx+1,y,1,h,"876b4d")}r(x,y+2,w,3,"564535");r(x,y+h-3,w,3,"564535");for(let xx=x+3;xx<x+w-13;xx+=18)line(xx,y+5,xx+13,y+h-4,"786049",2);p(`${x+w},${y} ${x+w+12},${y-8} ${x+w+12},${y+h-8} ${x+w},${y+h}`,"82735e")};
  const chimney=(x,y)=>{r(x,y,10,26,"7b7767");r(x,y,3,24,"a29a83");r(x+7,y,3,25,"54594f");for(let yy=y+4;yy<y+23;yy+=5)r(x,yy,10,1,"53574c");r(x-1,y-2,12,4,"a29e8b");r(x+2,y-2,6,2,"383b34")};
  const slate=["596970","77888a","3e4f54","35444a"],clay=["875a45","b17d58","654333","50382f"],wood=["76624e","9f855f","554636","43382c"];
  paint({r,p,line,noise,base,wall,hip,window,door,timber,chimney,slate,clay,wood});
  assets[name]=`<svg xmlns="http://www.w3.org/2000/svg" width="116" height="92" viewBox="0 0 116 92" shape-rendering="crispEdges">\n${s.join("\n")}\n</svg>\n`;
 }
 build("treasury",({r,p,line,base,wall,hip,window,door,slate})=>{base();wall(8,42,85,39,"a9a38e");hip(3,10,108,38,slate);r(8,48,85,4,"c8c0a7");r(9,53,84,2,"78776b");for(let x of [14,34,72,86]){r(x,53,4,26,"c3b9a2");r(x+3,53,2,26,"8a8573");r(x-2,52,8,2,"d0c3aa")}window(23,60,8,12);window(78,60,8,12);door(47,59,15,22,true);r(47,23,16,10,"4c5550");p("51,26 59,26 60,30 55,33 50,30","c0a16b");r(53,26,2,6,"e1c38a")});
 build("hall",({r,p,line,base,wall,hip,window,door,slate})=>{base();wall(7,40,87,41,"a7a38f");hip(3,14,109,35,slate);wall(43,15,27,40,"989b89","636f67","777e70");p("39,16 56,1 74,16","384b50");p("42,15 56,3 56,15","829493");r(44,17,25,3,"65736d");window(49,25,14,13,true);r(51,29,10,7,"a7976c");r(54,29,3,6,"62573d");r(7,52,87,3,"c1b8a0");window(18,60,12,14);window(76,60,12,14);door(47,57,15,24,true);r(42,49,26,3,"b9b29b")});
 build("church",({r,p,line,base,wall,hip,window,door,slate})=>{base(8,47,85,34);wall(8,45,87,35,"a8aa98","747d74","8d9181");hip(3,15,110,36,slate);wall(42,15,31,66,"a5a798","747b72","828778");p("37,18 56,0 76,18","3a4b51");p("41,17 56,2 56,17","829693");r(55,0,2,9,"b6a37a");r(51,3,10,2,"b6a37a");window(50,27,15,19,true);r(54,30,3,12,"9d7551");r(58,30,3,12,"73847d");for(let x of [17,78])window(x,56,11,17,true);door(49,60,15,21,true);r(43,51,28,2,"c0bcab")});
 build("market",({r,p,line,base,timber,hip,window,door,wood})=>{base();timber(7,46,87,35);hip(3,10,110,39,wood);door(49,61,13,19);for(let x of [13,77]){r(x,60,19,16,"3d372c");r(x,69,19,5,"937651");for(let i=0;i<4;i++){r(x+2+i*4,65,3,3,["b79961","94845c","bc9f68","6e7c4c"][i]);r(x+2+i*4,70,3,2,"d0af72")}}p("5,48 97,48 103,60 2,60","9a8054");for(let x=6;x<94;x+=12)p(`${x},48 ${x+6},48 ${x+9},60 ${x-2},60`,"c1ab7f");r(3,60,100,2,"64533b");r(7,61,2,17,"8c7351");r(94,61,2,17,"5f4c38");r(42,46,31,3,"674d35")});
 build("guild",({r,p,line,base,timber,hip,window,door,slate})=>{base();timber(7,44,87,37);hip(3,12,108,38,slate);p("31,48 31,28 55,11 79,28 79,48","a6977e");p("27,30 55,8 83,30 78,33 55,16 32,33","435359");r(34,31,3,18,"5c4c3a");r(74,31,3,18,"5c4c3a");r(33,47,45,3,"5c4c3a");p("47,28 64,28 64,40 55,46 47,40","465753");p("51,31 60,31 60,38 55,41 51,38","c1a674");window(17,58,12,14);window(75,58,12,14);door(48,58,15,23,true)});
 build("library",({r,p,line,base,wall,hip,window,door,slate})=>{base();wall(7,43,87,38,"a7a58f");hip(3,13,108,36,slate);wall(39,23,33,58,"afaa94","77796d","8d8d79");p("35,24 55,3 77,24","43565b");p("39,23 55,6 55,23","81928e");r(40,25,31,3,"65766e");window(48,32,14,17,true);window(17,55,11,20,true);window(76,55,11,20,true);door(48,60,15,21,true);r(39,53,33,3,"beb7a0")});
 build("house",({r,p,line,base,timber,hip,window,door,chimney,clay})=>{base();timber(7,45,87,36);hip(3,11,108,38,clay);chimney(78,5);window(19,57,13,15);window(72,57,13,15);door(47,60,13,21);r(8,49,86,3,"503f33")});
 build("inn",({r,p,line,base,timber,hip,window,door,chimney,wood})=>{base();timber(6,43,89,38);hip(2,9,111,36,wood);chimney(16,3);r(6,48,89,3,"594635");for(let x of [13,29,72,86])window(x,53,8,12);door(47,57,15,24,true);r(68,45,3,20,"594635");r(71,53,15,11,"654f38");r(73,55,11,7,"bca16b");p("76,56 82,56 83,60 79,61 76,59","6e583d");r(10,73,17,4,"886e4c");r(12,77,2,4,"534533")});
 build("forge",({r,p,line,base,wall,hip,window,door,chimney,slate})=>{base();wall(8,43,85,38,"929083","666d64","777a6d");hip(4,16,107,33,slate);chimney(76,3);r(17,54,24,24,"49483d");r(19,57,20,19,"302f28");r(21,70,16,5,"926340");r(23,71,10,3,"d39758");r(27,65,3,8,"a7673b");r(11,76,33,3,"a69b83");door(48,59,14,22);window(77,59,11,14);r(67,74,19,4,"68645a");r(72,70,9,5,"a39e8f");r(75,68,6,2,"b7b2a1")});
 build("castle",({r,p,line,base,wall,window,door})=>{base();wall(13,32,79,49,"999d8f","666e68","777f75");r(13,31,79,7,"5c6863");for(let x=14;x<90;x+=12){r(x,25,8,10,"a4aa9d");r(x+6,25,2,10,"6c766c")}for(let x of [5,86]){wall(x,15,23,66,"a4a79a","646e68","7e877e");r(x-2,12,27,7,"68746e");for(let i=0;i<3;i++){r(x+i*8,5,6,10,"abb0a2");r(x+i*8+5,5,1,10,"727e75")}r(x+9,26,4,16,"35403b");r(x+9,27,1,14,"7d897d");r(x,51,23,2,"c1c2b1")}window(37,47,9,13,true);window(70,47,9,13,true);door(47,56,18,25,true);p("45,54 56,44 67,54","777e70");r(54,34,4,10,"b49a60")});
 return assets;
}
const out=path.join(__dirname,'../Godot/Art/District');
for(const [name,svg] of Object.entries(architecture())){const file=path.join(out,name+'.svg');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==svg)throw Error('Stale '+name);}else fs.writeFileSync(file,svg);}
console.log('District architecture: 10 deterministic 116x92 sources');
