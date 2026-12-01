function battleSource(root){
 const fs=require("node:fs"),path=require("node:path"),html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const match=html.match(/<script>\n([\s\S]*)<\/script>/);
 if(!match)throw Error("Missing original combat script");
 const marker="if(!installWorldBattle())home();requestAnimationFrame(frame);";
 if(!match[1].includes(marker))throw Error("Original startup marker changed");
 const source=match[1].replace(marker,"");
 return "function createHeadlessBattle(initialJson,id){\n"+fs.readFileSync(path.join(__dirname,"battle-prelude.txt"),"utf8")+"\n"+fs.readFileSync(path.join(root,"battleBridge30.js"),"utf8")+"\n"+source+"\n"+fs.readFileSync(path.join(__dirname,"battle-epilogue.txt"),"utf8")+"\n}";
}

module.exports=battleSource;
