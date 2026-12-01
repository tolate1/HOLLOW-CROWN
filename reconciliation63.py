from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'quests58.js').read_text()
js=s[s.index('const quests58='):s.index('function validQuests58')]+s[s.index('function merchantRefuses63'):s.index('const shopBefore63')]+s[s.index('const reconciliationCost63'):s.index('function reconciliationCards63')]+"""
const assert=require('node:assert/strict');
let dialogueNpc65=null,notice66='';const dialogueNoticeText66=text=>{notice66=text};
let hero={gold:75,world35:{quests58:{states:{letter:0,survey:0,food:0}}}},playing=false,inventoryOpen19=true,questOpen58=true,foes=[],drops=[],slot=0,saves=[null],near=true,writable=true;
const world35=(h=hero)=>h.world35,nearQuestNpc58=()=>near,writeChronicles45=()=>writable,sound=()=>{},inventory19=()=>{};
assert.equal(merchantRefuses63('armor'),false);
rememberInjury62('smith54');rememberInjury62('smith54');
assert.equal(merchantRefuses63('armor'),true);
assert.equal(merchantRefuses63('food'),false);
near=false;assert.equal(reconcile63('smith54'),false);near=true;
writable=false;assert.equal(reconcile63('smith54'),false);assert.equal(hero.gold,75);assert.equal(hero.world35.personal62.smith54,2);
writable=true;dialogueNpc65='test';assert.equal(reconcile63('smith54'),true);assert.ok(notice66.length>0);
assert.equal(hero.gold,50);assert.equal(merchantRefuses63('armor'),true);
assert.equal(reconcile63('smith54'),true);assert.equal(hero.gold,25);
assert.equal(merchantRefuses63('armor'),false);assert.equal(reconcile63('smith54'),false);
assert.equal(Object.hasOwn(saves[0].world35.personal62,'smith54'),false);
rememberInjury62('baker54');assert.equal(merchantRefuses63('food'),true);assert.equal(merchantRefuses63('armor'),false);
hero.gold=0;assert.equal(reconcile63('baker54'),false);
console.log('18 reconciliation assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
