/* 0.30 — Guilds & Gables: authored roof silhouettes and facade hierarchy. */
const shapes30={inn:'longridge',cottage:'saltbox',townhouse:'stepped',guild:'mansard',granary:'barn',hall:'lantern',market:'aisle'};
let role30=null;
const buildingBefore30=building,facadeBefore30=facade13,planeBefore30=roofPlane14;
building=function(h){const old=role30;role30=tier20()>=2&&!h.precinct17&&!h.connector18?h.variant:null;try{return buildingBefore30(h)}finally{role30=old}};
function ridge30(x,y,w,r,p,kind){
 const l=x-2,b=x+w+2,d=kind==='saltbox'?5:8,F=[l,y],R=[b,y],A=[b+d,y-5],L=[l+d,y-5],mid=Math.round(x+w*.5);
 const s=(pts,lit)=>roofSurface15(pts,p,lit),edge=(a,b)=>pixelLine08(...a,...b,p[3]);
 if(kind==='stepped'){
  const peak=y-r;poly([F,[mid,peak],R],p[0]);s([[mid,peak],[mid+d,peak-5],A,R],false);
  const pts=[[l,y],[l,y-6],[l+5,y-6],[l+5,y-12],[l+10,y-12],[l+10,y-18],[mid-5,y-18],[mid-5,peak+2],[mid+5,peak+2],[mid+5,y-18],[b-10,y-18],[b-10,y-12],[b-5,y-12],[b-5,y-6],[b,y-6],[b,y]];
  poly(pts,'#897663');for(let i=1;i<pts.length;i++)pixelLine08(...pts[i-1],...pts[i],'#b5a183');rect(mid-4,y-13,8,9,'#413e35');rect(mid-3,y-12,6,7,'#65726a');rect(mid,y-12,1,7,'#b3a384');
 }else if(kind==='mansard'){
  const a=[l+5,y-9],z=[b-5,y-9],u=[l+12,y-r],v=[b-8,y-r];s([F,R,z,a],true);s([a,z,v,u],false);s([R,A,[v[0]+d,v[1]-5],v,z],false);s([u,v,[v[0]+d,v[1]-5],[u[0]+d,u[1]-5]],true);edge(u,v);
  for(const q of [x+8,x+w-15]){rect(q,y-9,7,8,'#8f9686');rect(q+1,y-8,5,5,'#3b4c49');rect(q+3,y-8,1,5,'#c0b69a');rect(q-1,y-10,9,2,p[0])}
 }else if(kind==='barn'){
  const a=[l+5,y-12],z=[b-5,y-12],peak=[mid,y-r];poly([F,a,peak,z,R],'#8e7f60');s([peak,[peak[0]+d,peak[1]-5],[z[0]+d,z[1]-5],z],true);s([z,[z[0]+d,z[1]-5],A,R],false);
  for(const [u,v] of [[F,a],[a,peak],[peak,z],[z,R]])pixelLine08(...u,...v,p[0],2);rect(mid-5,y-15,10,10,'#554b37');rect(mid-4,y-14,8,8,'#746247');rect(mid-1,y-15,2,10,'#c0a981');
 }else if(kind==='saltbox'){
  const m=[Math.round(x+w*.34),y-r],mr=[m[0]+d,m[1]-5];s([m,R,A,mr],true);s([F,m,mr,L],false);poly([F,m,R],'#8b7960');edge(m,mr);rect(m[0]-2,y-9,5,5,'#3f4b42');rect(m[0]-1,y-8,3,3,'#899182');
 }else{
  const a=[l+7,y-r],z=[b-8,y-r];s([F,R,z,a],true);s([R,A,[z[0]+d,z[1]-5],z],false);s([a,z,[z[0]+d,z[1]-5],[a[0]+d,a[1]-5]],false);edge(a,z);
  if(kind==='lantern'){rect(mid-7,y-r-8,14,9,'#798278');rect(mid-5,y-r-7,10,5,'#455650');rect(mid-1,y-r-7,2,5,'#b2b69d');poly([[mid-9,y-r-8],[mid,y-r-14],[mid+9,y-r-8]],p[0]);pixelLine08(mid-9,y-r-8,mid,y-r-14,p[2])}
  if(kind==='aisle'){rect(l+1,y-3,w+3,2,p[0]);for(let xx=l+4;xx<b-3;xx+=8){rect(xx,y-4,4,3,p[2]);rect(xx,y-4,4,1,p[3])}}
 }
 rect(l,y,w+5,2,p[0]);rect(l+1,y,w+3,1,p[2]);
}
function wall30(h,p){
 const {x,y,w,h:z,variant:v}=h,B=y+z,stone=v==='guild'||v==='granary';
 const base=stone?'#a09f89':v==='inn'?'#b09a76':'#bba483',dark=stone?'#636b60':'#624a37',trim=stone?'#c0beaa':'#ab8c63';
 rect(x-2,B-1,w+10,3,'#656758');poly([[x+w,y],[x+w+7,y-5],[x+w+7,B-5],[x+w,B]],stone?'#6c766c':'#85745b');rect(x,y,w,z,base);rect(x,B-4,w,4,stone?'#777d70':'#8f795d');
 for(let yy=y+4;yy<B-5;yy+=5)for(let xx=x+3+(Math.floor(yy/5)%2)*4;xx<x+w-3;xx+=8){const n=pixelNoise(xx,yy,301);if(stone||n>.75){rect(xx,yy,Math.min(6,x+w-xx),1,stone?'#7c8274':'#a68d6c');if(n>.68)rect(xx,yy+1,3,1,trim)}}
 if(!stone){rect(x,y,2,z,dark);rect(x+w-2,y,2,z,dark);rect(x,y+3,w,2,dark);if(v!=='cottage'){const a=y+Math.round(z*.48);rect(x,a,w,3,dark);rect(x,a,w,1,trim);for(let xx=x+5;xx<x+w-3;xx+=12)rect(xx,a+3,2,B-a-7,dark)}}
 const mid=Math.round(x+w*.5),dw=v==='granary'?12:8;rect(mid-dw/2-2,B-14,dw+4,14,dark);rect(mid-dw/2,B-12,dw,12,'#51483b');rect(mid-dw/2+1,B-11,dw-2,11,'#786348');rect(mid-1,B-11,1,10,'#aa8f64');rect(mid+2,B-5,1,2,'#d0b87d');rect(mid-dw/2-2,B,dw+4,1,trim);
 if(v==='granary'){for(let xx=x+5;xx<x+w-9;xx+=13){rect(xx,y+7,8,10,dark);rect(xx+1,y+8,6,8,'#8f7d57');for(let j=1;j<7;j+=3)rect(xx+1,y+8+j,6,1,'#645843')}}
 else{for(let xx=x+5;xx<x+w-7;xx+=13)window13(xx,y+7,5,7,stone);if(z>=32&&v!=='cottage'){window13(x+4,B-13,5,7,stone);window13(x+w-10,B-13,5,7,stone)}}
 if(v==='guild'){rect(x+2,y+3,3,z-7,trim);rect(x+w-5,y+3,3,z-7,trim);rect(mid-6,y+19,12,7,dark);rect(mid-5,y+20,10,5,'#67746b');rect(mid-1,y+21,2,3,'#c4b27e')}
 if(v==='inn'){rect(x-3,B-18,3,10,dark);rect(x-6,B-17,10,7,dark);rect(x-5,B-16,8,5,'#a28b60');rect(x-2,B-15,2,3,'#d5c49b')}
 const rise=v==='townhouse'?25:v==='granary'?21:v==='guild'?20:v==='cottage'?14:17;ridge30(x,y,w,rise,p,shapes30[v]);
 if(v==='inn'||v==='cottage'){const xx=x+w-9,yy=y-rise-3;rect(xx,yy,5,13,'#82715f');rect(xx-1,yy,7,2,'#b5a48c');rect(xx+4,yy+3,1,9,'#584e42')}
}
facade13=function(h){if(!role30||!['inn','cottage','townhouse','guild','granary'].includes(h.variant))return facadeBefore30(h);return wall30(h,roofPalette29(roofColors13[h.variant]))};
roofPlane14=function(x,y,w,d,r,p){
 if(role30==='hall'&&w>=22&&r>=15)return ridge30(x,y,w,16,roofPalette29(p),'lantern');
 if(role30==='market'&&w>=24)return ridge30(x,y,w,9,roofPalette29(p),'aisle');return planeBefore30(x,y,w,d,r,p);
};

const trimBefore30=facade18;
facade18=function(h){
 if(role30==='inn'&&h.facade18==='timber'){const {x,y,w,h:z}=h;rect(x+2,y+Math.round(z*.48),w-4,1,'#a58a61');return}
 if(role30==='guild'&&h.facade18==='guild'){const {x,y,w,h:z}=h;const m=Math.round(x+w*.5);rect(m-5,y+z-18,10,3,'#65746a');rect(m-4,y+z-18,8,1,'#b6ac8e');return}
 return trimBefore30(h);
};
