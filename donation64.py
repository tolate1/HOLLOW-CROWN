from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'quests58.js').read_text()
js=s[s.index('const quests58='):s.index('function journal58')]+s[s.index('const supplyDonation64'):s.index('function donationButton64')]+"""
const assert=require('node:assert/strict');
let dialogueNpc65=null,notice66='';const dialogueNoticeText66=text=>{notice66=text};
const record45=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
let hero={gold:30,world35:{quests58:{v:1,states:{letter:0,survey:0,food:1},surveyed:false},rations40:2}},playing=false,inventoryOpen19=true,questOpen58=true,foes=[],drops=[],saves=[null],slot=0,near=true,writable=true,blocked=false;
const world35=(h=hero)=>h.world35,journal58=(h=hero)=>h.world35.quests58,questBlock581=()=>blocked,nearQuestNpc58=()=>near,writeChronicles45=()=>writable,sound=()=>{},inventory19=()=>{};
assert.ok(validQuests58(journal58()));
near=false;assert.equal(donateSupply64(),false);near=true;
blocked=true;assert.equal(donateSupply64(),false);blocked=false;
writable=false;assert.equal(donateSupply64(),false);assert.equal(hero.gold,30);assert.equal(journal58().states.food,1);
writable=true;dialogueNpc65='test';assert.equal(donateSupply64(),true);assert.ok(notice66.length>0);assert.equal(hero.gold,20);assert.equal(hero.world35.rations40,2);assert.equal(journal58().states.food,2);assert.equal(journal58().foodResolution64,'donation');assert.equal(donateSupply64(),false);
assert.ok(validQuests58(saves[0].world35.quests58));assert.equal(personalStanding62('keeper'),1);
const bad=structuredClone(journal58());bad.states.food=1;assert.equal(validQuests58(bad),false);
bad.states.food=2;bad.foodResolution64='unknown';assert.equal(validQuests58(bad),false);
console.log('16 donation assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
