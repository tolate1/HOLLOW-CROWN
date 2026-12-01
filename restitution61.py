from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'quests58.js').read_text()
js=s[s.index('const restitutionCost61='):s.index('function restitutionCard61')]+"""
const assert=require('node:assert/strict');
let dialogueNpc65=null,notice66='';const dialogueNoticeText66=text=>{notice66=text};
let hero={stage:2,gold:100,world35:{law55:{bounty:0,pending:[],notoriety60:2}}},playing=false,inventoryOpen19=true,questOpen58=true,foes=[],drops=[],slot=0,saves=[null],near=true,writable=true;
const cityLaw55=()=>hero.world35.law55,nearQuestNpc58=()=>near,writeChronicles45=()=>writable,sound=()=>{},inventory19=()=>{};
let l=cityLaw55();
assert.equal(restitutionReason61(),'');
near=false;assert.equal(restitute61(),false);near=true;
l.bounty=60;assert.equal(restitute61(),false);l.bounty=0;
l.pending.push({});assert.equal(restitute61(),false);l.pending=[];
writable=false;assert.equal(restitute61(),false);assert.equal(hero.gold,100);assert.equal(l.notoriety60,2);
writable=true;dialogueNpc65='test';assert.equal(restitute61(),true);assert.ok(notice66.length>0);assert.equal(hero.gold,60);assert.equal(l.notoriety60,1);assert.equal(saves[0].world35.law55.notoriety60,1);
assert.equal(restitute61(),true);assert.equal(hero.gold,20);assert.equal(l.notoriety60,0);
assert.equal(restitute61(),false);assert.equal(hero.gold,20);
l.notoriety60=1;assert.equal(restitute61(),false);
hero.gold=100;playing=true;assert.equal(restitute61(),false);
playing=false;hero.stage=1;assert.equal(restitute61(),false);
console.log('19 restitution assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
