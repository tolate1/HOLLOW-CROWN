const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync("Unity/Assets/Resources/WorldKernel.txt","utf8"),ctx);
function c(k,a=[]){const r=JSON.parse(ctx.hcCommand(k,JSON.stringify(a)));assert.equal(r.ok,true,k+": "+r.error);return r;}
let w=c("generateOffice",["office-integration"]).world;assert.equal(w.version,18);assert.ok(c("menu").result.groups["Управление"]);const d=c("district",[w.hero.location]).result,b=d.buildings.find(b=>["hall","elder"].includes(b.type));w=c("walk",[{x:b.x+28,y:b.y+52}]).world;assert.equal(w.hero.scene.x,b.x+28);assert.ok(c("officeReason",["appoint"]).result.length);
const invalid=JSON.parse(ctx.hcCommand("appoint","[]"));assert.equal(invalid.ok,false);assert.deepEqual(c("snapshot").world,w);
w=c("advance",[1]).world;assert.equal(w.version,18);assert.equal(w.day,1);
w=c("generate",["legacy-regression"]).world;assert.equal(w.version,17);assert.ok(!c("menu").result.groups["Управление"]);
console.log("Office host schema/menu/walk/rejection/advance/legacy regression passed.");
