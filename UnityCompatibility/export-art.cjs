// Render original browser art into Unity-native textures and WAVs.
// This is offline asset generation. It does not claim that Unity was launched.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto"),{spawn}=require("node:child_process");
const root=path.resolve(__dirname,".."),out=path.join(root,"Unity/Assets/Resources/LegacyArt");
const {chromium}=require(path.join(root,".unity-art-tools/node_modules/playwright"));
const base="http://127.0.0.1:8765";
const server=spawn(process.platform==="win32"?"python":"python3",["-m","http.server","8765","--bind","127.0.0.1"],{cwd:root,stdio:"ignore"});
const http=require("node:http");
async function ready(){for(let i=0;i<80;i++){
 const ok=await new Promise(resolve=>{const req=http.request(base+"/index.html",{method:"HEAD",timeout:1000,agent:false},res=>{res.resume();resolve(res.statusCode===200);});req.on("error",()=>resolve(false));req.on("timeout",()=>req.destroy());req.end();});
 if(ok)return;await new Promise(r=>setTimeout(r,150));
}throw Error("Server unavailable");}
function wav(values,rate){
 const b=Buffer.alloc(44+values.length*2);b.write("RIFF",0);b.writeUInt32LE(b.length-8,4);b.write("WAVEfmt ",8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write("data",36);b.writeUInt32LE(values.length*2,40);
 for(let i=0;i<values.length;i++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,values[i]))*32767),44+i*2);return b;
}
async function pngMeta(name){
 const guid=crypto.createHash("md5").update("hc-legacy-art:"+name).digest("hex");
 await fs.writeFile(path.join(out,name+".meta"),`fileFormatVersion: 2
guid: ${guid}
TextureImporter:
  serializedVersion: 13
  mipmaps:
    enableMipMap: 0
  isReadable: 0
  streamingMipmaps: 0
  textureFormat: 1
  maxTextureSize: 2048
  textureSettings:
    serializedVersion: 2
    filterMode: 0
    aniso: 1
    mipBias: 0
    wrapU: 1
    wrapV: 1
    wrapW: 1
  npotScale: 0
  textureType: 0
  alphaIsTransparency: 1
  sRGBTexture: 1
  platformSettings:
  - serializedVersion: 3
    buildTarget: DefaultTexturePlatform
    maxTextureSize: 2048
    textureCompression: 0
    overridden: 0
  userData:
  assetBundleName:
  assetBundleVariant:
`);
}
(async()=>{let browser;
 try{
  await fs.mkdir(out,{recursive:true});await ready();browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base+"/index.html",{waitUntil:"load"});
  const exported=await page.evaluate(()=>{
   const assets=[],encode=name=>assets.push({name,data:c.toDataURL("image/png").split(",")[1],width:c.width,height:c.height});
   settings.volume=0;settings.motion=true;
   const oldActor=actor;actor=()=>{};
   for(let stage=1;stage<=4;stage++){
    W=900;H=800;c.width=W;c.height=H;g.imageSmoothingEnabled=false;
    playing=true;hero={x:150,y:100,stage,hp:100,weapon:0,level:1,gold:0,bag:[]};foes=[];fx=[];drops=[];keys={};clock=0;
    scene();encode("stage"+stage+".png");
   }
   actor=oldActor;playing=false;
   // Same special weapon geometry as battleBridge30.js.
   const oldWeapon=weapon08;
   weapon08=function(x,y,a,i=0){
    if(i===6)return;
    if(i===7){const dx=Math.cos(a),dy=Math.sin(a),ex=x+dx*16,ey=y+dy*16;pixelLine08(x-dx*4,y-dy*4,ex,ey,"#71563b",3);pixelLine08(ex-dy*5,ey+dx*5,ex+dy*5,ey-dx*5,"#aab3ae",5);pixelLine08(ex-dy*5,ey+dx*5,ex+dy*5,ey-dx*5,"#d1d2c2",2);return;}
    if(i===5){pixelLine08(x-Math.cos(a)*5,y-Math.sin(a)*5,x+Math.cos(a)*20,y+Math.sin(a)*20,"#4d3727",3);pixelLine08(x,y,x+Math.cos(a)*20,y+Math.sin(a)*20,"#a18456",1);return;}
    oldWeapon(x,y,a,i);
   };
   W=18*64;H=16*64;c.width=W;c.height=H;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
   const types=[...([0,1,3,5,6,7].map(weapon=>({type:"hero",weapon}))),{type:"guard",weapon:0},{type:"scout",weapon:3},{type:"knight",weapon:1}];
   const directions=[0,Math.PI,-Math.PI/2,Math.PI/2];
   let n=0;for(const t of types)for(const dir of directions)for(let phase=0;phase<8;phase++){
    const x=(n%18)*64+32,y=Math.floor(n/18)*64+40,walking=phase>=1&&phase<=4;
    character08(x,y,t.type,dir,walking,phase===5?"wind":phase===6?"swing":phase===7?"dodge":"idle",phase===6?.5:0,t.weapon,walking?(phase-1)*100:0);n++;
   }
   if(n!==288)throw Error("Atlas frame count");
   encode("actors.png");
   const cues=[90,125,126,127,190,310,390,540,660].map(cue=>({cue,samples:Array.from(sample09(cue,24000))}));
   weapon08=oldWeapon;
   return {assets,cues,frames:n};
  });
  if(errors.length)throw Error("Browser page errors: "+errors.join("; "));
  const report={source:"original index.html Canvas renderer",frames:exported.frames,textures:[],audio:[]};
  for(const a of exported.assets){const data=Buffer.from(a.data,"base64");if(data.length<100)throw Error("Empty texture "+a.name);await fs.writeFile(path.join(out,a.name),data);await pngMeta(a.name);report.textures.push({name:a.name,width:a.width,height:a.height,bytes:data.length,sha256:crypto.createHash("sha256").update(data).digest("hex")});}
  for(const cue of exported.cues){if(!cue.samples.some(x=>Math.abs(x)>.01))throw Error("Silent cue "+cue.cue);const b=wav(cue.samples,24000);await fs.writeFile(path.join(out,"cue"+cue.cue+".wav"),b);report.audio.push({cue:cue.cue,samples:cue.samples.length,rate:24000,bytes:b.length});}
  await fs.writeFile(path.join(out,"export-report.json"),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exitCode=1;});
