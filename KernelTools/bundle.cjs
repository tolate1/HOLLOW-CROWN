const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,".."),paths=[...Array.from({length:16},(_,i)=>"world"+(15+i)+".js"),"world32.js"];
paths.splice(4,0,"district18.js");paths.push("world33.js","world34.js","world35.js","world36.js","world37.js","world38.js","KernelTools/menu.js","KernelTools/host.js");
const core=paths.map(p=>"\n// SOURCE: "+p+"\n"+fs.readFileSync(path.join(root,p),"utf8")).join("\n");
const source=core+"\n"+require("./battle-source.cjs")(root);
new Function(source);
const dest=path.join(root,"Godot/Content/WorldKernel.txt");
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,source);
console.log("Bundled "+paths.length+" source modules, sha256 "+crypto.createHash("sha256").update(source).digest("hex"));
