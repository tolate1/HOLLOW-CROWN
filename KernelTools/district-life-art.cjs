'use strict';
const fs=require('node:fs'),path=require('node:path');
function generateWalk(){
 const palettes={citizen:["736857","9b8767","54483a"],laborer:["6e7854","919b6c","4b553d"],artisan:["77604d","aa8963","58483d"],cleric:["595f66","858b92","414951"],merchant:["756052","a88d66","4f4036"],child:["726c4e","a8996b","514a36"]};
 const out={};
 for(const [role,pal] of Object.entries(palettes)){
  const [mid,light,shade]=pal;let s=[];
  for(let dir=0;dir<4;dir++)for(let frame=0;frame<5;frame++){
   const r=(x,y,w,h,c)=>s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${c}"/>`);
   s.push(`<g transform="translate(${frame*24} ${dir*32})">`);
   const stride=[0,-2,0,2,0][frame],bob=frame===2||frame===4?1:0,side=dir<2,back=dir===2;
   r(6,28,12,2,"34392c");r(8,30,8,1,"30352b");
   if(side){
    const sign=dir===0?1:-1;const l=10+stride*sign,k=10-stride*sign;
    r(l,22,3,6,"53483b");r(l-1,27,5,2,"302c26");r(k,22,3,6,"40392e");r(k-1,27,5,2,"302c26");
    r(7,11+bob,10,12,shade);r(8,12+bob,7,10,mid);r(8,12+bob,2,9,light);
    const arm=10-stride*sign;r(arm,13+bob,4,8,mid);r(arm,20+bob,4,2,"b18a69");
    r(8,4+bob,8,8,"896c50");r(dir===0?11:8,6+bob,6,5,"c6a37c");r(7,3+bob,10,3,"55493a");r(dir===0?15:8,8+bob,1,1,"514235");
   }else{
    r(7,22,4,6+Math.min(0,stride),"51483b");r(6,27+Math.min(0,stride),5,2,"302c26");
    r(13,22,4,6+Math.min(0,-stride),"40392e");r(13,27+Math.min(0,-stride),5,2,"302c26");
    r(6,11+bob,12,12,shade);r(7,11+bob,10,11,mid);r(8,12+bob,2,9,light);
    r(4,13+bob+stride,3,8,mid);r(17,13+bob-stride,3,8,shade);r(4,20+bob+stride,3,2,"b18a69");r(17,20+bob-stride,3,2,"b18a69");
    r(8,3+bob,8,9,back?"5c4d39":"896c50");r(8,3+bob,8,3,"55493a");
    if(!back){r(9,6+bob,6,5,"c6a37c");r(10,8+bob,1,1,"514235");r(13,8+bob,1,1,"514235");}
   }
   r(8,19+bob,8,2,"534437");
   if(role==="artisan"){r(10,14+bob,6,9,"a7977b");r(9,13+bob,1,10,"5c4d3e");}
   if(role==="cleric"){r(7,3+bob,10,4,"545d64");if(!back){r(12,13+bob,1,6,"c1ad77");r(10,15+bob,5,1,"c1ad77");}}
   if(role==="merchant"){r(5,3+bob,14,2,"80674d");r(8,1+bob,8,3,"9c815b");r(15,18+bob,4,5,"b59b6c");}
   if(role==="laborer"){r(6,3+bob,12,3,"7b7151");r(4,5+bob,16,1,"9b8a60");}
   s.push("</g>");
  }
  out[role]=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="128" viewBox="0 0 120 128" shape-rendering="crispEdges">\n${s.join("\n")}\n</svg>\n`;
 }return out;
}
for(const [name,svg] of Object.entries(generateWalk())){const file=path.join(__dirname,'../Godot/Art/District',name+'_walk.svg');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==svg)throw Error('Stale '+name);}else fs.writeFileSync(file,svg);}
console.log('Six role sheets, 120 direction/pose cells');
