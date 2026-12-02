'use strict';
const fs=require('node:fs'),path=require('node:path');
function art(){
 const assets={};
 function make(name,w,h,draw){let s=[];const r=(x,y,w,h,c)=>s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${c}"/>`),p=(points,c)=>s.push(`<polygon points="${points}" fill="#${c}"/>`);draw(r,p);assets[name]=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n${s.join("\n")}\n</svg>\n`}
 make("wood",32,32,(r)=>{r(0,0,32,32,"635440");for(let y=0;y<32;y+=8){r(0,y,32,7,["827052","786448","8b7656","76634a"][y/8]);r(0,y,32,1,"9c8663");for(let x=(y%16===0?10:21);x<32;x+=24)r(x,y,1,7,"524739");for(let x=3;x<29;x+=7)r(x,y+3+(x%2),4,1,"6e5d45")}});
 make("stone",32,32,(r)=>{r(0,0,32,32,"56564a");for(let y=0;y<32;y+=8)for(let x=0;x<32;x+=8){r(x+1,y+1,7,7,["77796a","818274","727668","868475"][(x/8+y/8)%4]);r(x+1,y+1,6,1,"969586");r(x+1,y+7,7,1,"626459")}});
 make("earth",32,32,(r)=>{r(0,0,32,32,"695b43");let z=179;for(let i=0;i<110;i++){z=(Math.imul(z,1664525)+1013904223)>>>0;let x=(z>>>8)%30;z=(Math.imul(z,1664525)+1013904223)>>>0;let y=(z>>>8)%31;r(x,y,2,1,["79674b","594d3b","887459","62533e"][(z>>>16)%4])}});
 const wood=(r,x,y,w,h)=>{r(x,y,w,h,"574637");r(x+2,y+2,w-4,h-4,"9b7c54");for(let yy=y+5;yy<y+h-3;yy+=5)r(x+3,yy,w-6,1,"71593f");r(x+2,y+2,w-4,2,"c0a176");r(x+w-4,y+2,2,h-4,"705539")};
 const book=(r,x,y,c)=>{r(x,y,4,9,c);r(x+1,y+1,1,7,"b4a07b");r(x+3,y+1,1,7,"4e4437")};
 const table=(r,p)=>{r(5,39,94,10,"3b392e");r(12,21,6,27,"5b4935");r(84,21,6,27,"4f4030");wood(r,5,7,94,28);p("5,35 99,35 94,40 10,40","6a5139")};
 make("table",104,52,(r,p)=>{table(r,p);r(36,13,22,12,"c3b28e");r(38,15,18,1,"82745b");r(39,18,16,1,"82745b");r(70,13,5,7,"545b54");r(72,10,1,4,"d2b778")});
 make("counter",104,52,(r,p)=>{wood(r,4,12,96,34);wood(r,2,7,100,14);for(let x=11;x<90;x+=22)r(x,24,16,17,"846b4d");r(10,9,15,7,"baab85");r(40,11,12,5,"68634d");r(78,9,11,8,"9c8b62")});
 make("bed",104,52,(r,p)=>{wood(r,4,4,96,46);r(8,10,86,33,"c2b59b");r(9,12,25,29,"d8cbb1");r(34,11,58,32,"84755e");r(37,13,54,29,"9d8771");for(let x=40;x<90;x+=9)r(x,15,1,25,"75644f");r(34,39,58,3,"675a4b");r(5,5,4,44,"b29870");r(95,5,4,44,"5b4935")});
 make("shelf",104,52,(r,p)=>{wood(r,5,2,94,48);for(let y of [6,21,36]){r(10,y,84,11,"433a2c");for(let x=12;x<90;x+=5)book(r,x,y+1,["88714e","796453","686e60","a38d63"][(x+y)%4]);r(9,y+11,87,2,"b18e5d")}});
 make("rack",104,52,(r,p)=>{wood(r,5,4,94,45);r(12,9,80,30,"5e513f");for(let x=17;x<91;x+=15){r(x,10,2,25,"b09b75");r(x-4,9,10,5,"8c948b");r(x-3,9,8,1,"c1c4b5")}r(8,40,88,4,"a0865e")});
 make("chest",104,52,(r,p)=>{wood(r,12,9,80,39);p("12,9 22,3 83,3 92,9","ad8c62");for(let x of [25,75]){r(x,9,6,39,"4e554e");r(x,9,2,38,"899086")}r(47,25,12,10,"545b53");r(51,29,4,4,"d4b87b")});
 make("crate",104,52,(r,p)=>{for(let [x,y,w,h] of [[4,17,42,30],[48,9,50,38]]){wood(r,x,y,w,h);p(`${x+3},${y+3} ${x+7},${y+3} ${x+w-3},${y+h-7} ${x+w-3},${y+h-3}`,"c09b6d")}});
 make("bench",104,52,(r,p)=>{r(12,28,6,20,"584936");r(86,28,6,20,"584936");wood(r,5,18,94,18);wood(r,5,5,94,10)});
 make("altar",104,52,(r,p)=>{r(7,17,90,29,"85877b");r(9,18,86,4,"b8b8a4");r(14,24,76,19,"9b9e8d");r(35,17,34,27,"88705b");r(49,20,6,18,"c4aa77");r(43,26,18,4,"c4aa77");for(let x of [16,84]){r(x,7,4,11,"d9cba5");r(x+1,3,2,5,"dfac58")}});
 make("anvil",104,52,(r,p)=>{wood(r,37,24,29,24);r(22,20,62,7,"414846");p("4,10 34,12 86,9 99,17 78,22 26,22","737d77");r(31,11,48,3,"b3bcb0");r(43,21,20,8,"525b55");r(75,35,20,5,"886b49");r(91,31,5,12,"8e9890")});
 make("oven",104,52,(r,p)=>{r(12,5,80,43,"969082");p("12,5 23,1 81,1 92,5","c0b49d");for(let y=10;y<48;y+=7){r(12,y,80,1,"77746a");for(let x=17+y%3;x<90;x+=12)r(x,y+1,1,6,"77746a")}p("29,42 29,24 37,15 67,15 75,24 75,42","3b342b");r(34,35,36,5,"b57b45");r(41,36,22,2,"e5b16a")});
 make("throne",104,52,(r,p)=>{wood(r,30,1,44,49);r(35,5,34,28,"86664f");r(38,7,28,24,"a28769");r(34,34,36,9,"a28769");wood(r,24,24,10,19);wood(r,70,24,10,19);r(45,9,14,2,"d1b785")});
 return assets;
}
for(const [name,svg] of Object.entries(art())){const file=path.join(__dirname,'../Godot/Art/Interior',name+'.svg');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==svg)throw Error('Stale '+name);}else fs.writeFileSync(file,svg);}
console.log('Interior art: 15 deterministic resources');
