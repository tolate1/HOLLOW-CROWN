'use strict';
const fs=require('node:fs'),path=require('node:path');
function art(){
 const assets={};
 function make(name,w,h,draw){let s=[];const r=(x,y,w,h,c)=>s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${c}"/>`),p=(points,c)=>s.push(`<polygon points="${points}" fill="#${c}"/>`);draw(r,p);assets[name]=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n${s.join("\n")}\n</svg>\n`}
 // Larger low-contrast textures. Variation is generated once and tiled in world units.
 function rng(seed){let z=seed>>>0;return n=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return (z>>>8)%n;};}
 for(let variant=0;variant<3;variant++){
 const rand=rng(881+variant*771);
 make(variant===0?"wood":"wood"+variant,64,64,(r,p)=>{
 r(0,0,64,64,"6c5a43");
 for(let y=0;y<64;y+=8){
 const palette=["79664d","806c50","75634b","7b684e","78664b"];
 r(0,y,64,8,palette[rand(palette.length)]);
 r(0,y,64,1,"887459");r(0,y+7,64,1,"63543e");
 let joint=8+rand(40);r(joint,y,1,7,"63543e");
 for(let k=0;k<14;k++){const x=rand(61),len=2+rand(9);r(x,y+2+rand(5),Math.min(64-x,len),1,["746149","857154","6e5d45"][rand(3)]);}
 }
 });
 make(variant===0?"stone":"stone"+variant,64,64,(r,p)=>{
 r(0,0,64,64,"67685c");
 for(let y=0;y<64;y+=8){let x=-((y/8%2)*8);
 while(x<64){const len=12+rand(9),l=Math.max(0,x),right=Math.min(64,x+len);if(right>l){
 const c=["797a6d","74766a","7d7e71","77786b","808073"][rand(5)];
 r(l,y,right-l,7,c);r(l,y,right-l,1,"88897b");
 for(let i=0;i<5;i++){const xx=l+rand(Math.max(1,right-l));r(xx,y+2+rand(4),Math.min(2,right-xx),1,["717367","858578","77796d"][rand(3)]);}
 }x+=len+1;}
 }
 });
 make(variant===0?"earth":"earth"+variant,64,64,(r)=>{
 r(0,0,64,64,"695c47");
 for(let i=0;i<440;i++){const x=rand(64),y=rand(64);r(x,y,Math.min(1+rand(4),64-x),1,["6d604b","72634c","625641","79694f","655944"][rand(5)]);}
 });
 }
 make("window",48,32,(r,p)=>{
 r(1,1,46,30,"46483e");p("4,30 4,12 12,4 36,4 44,12 44,30","a6a18a");
 p("8,28 8,14 15,8 33,8 40,14 40,28","424d49");
 r(23,8,2,20,"a89e80");r(8,18,32,2,"a89e80");r(2,29,44,3,"777660");
 r(11,14,10,3,"7e8d80");r(27,21,10,3,"6e8076");
 });
 make("rug",48,80,(r,p)=>{
 r(0,0,48,80,"5c4938");r(2,3,44,74,"876a4d");r(5,6,38,68,"785d47");
 r(7,8,34,64,"947451");r(9,10,30,60,"78614c");
 for(let y=15;y<70;y+=12){p(`24,${y-4} 31,${y} 24,${y+4} 17,${y}`,"b19868");p(`24,${y-2} 28,${y} 24,${y+2} 20,${y}`,"67513c");}
 for(let x=3;x<46;x+=4){r(x,0,2,3,"ad9670");r(x,77,2,3,"ad9670");}
 });
 make("sconce",16,24,(r,p)=>{r(5,9,6,13,"555044");r(3,10,10,3,"927a54");r(6,5,4,8,"c4aa7c");r(7,1,2,5,"e0ac62");r(7,2,1,2,"f3d9a1");});

 const wood=(r,x,y,w,h)=>{r(x,y,w,h,"574637");r(x+2,y+2,w-4,h-4,"9b7c54");for(let yy=y+5;yy<y+h-3;yy+=7){r(x+3,yy,w-6,1,"856a49");for(let xx=x+5;xx<x+w-8;xx+=11){r(xx,yy+2,Math.min(6,x+w-xx-3),1,"a58960");r(xx+2,yy+3,2,1,"786045");}}r(x+2,y+2,w-4,2,"c0a176");r(x+w-4,y+2,2,h-4,"705539")};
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
console.log('Interior art: 24 deterministic resources');
