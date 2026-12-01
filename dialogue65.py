from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'quests58.js').read_text()
js=s[s.index('const quests58='):s.index('function validQuests58')]+s[s.index('function questBlock581'):s.index('function questReady58')]+s[s.index('function dialogueQuests65'):s.index('function renderDialogue65')]+"""
const assert=require('node:assert/strict');
const hero={w:{quests58:{states:{letter:0,survey:0,food:0}}}};
const world35=(h=hero)=>h.w,journal58=(h=hero)=>h.w.quests58,nearQuestNpc58=()=>true,cityLaw55=()=>null;
assert.deepEqual(dialogueQuests65('carpenter'),['letter']);
assert.deepEqual(dialogueQuests65('scribe54'),['survey']);
assert.deepEqual(dialogueQuests65('keeper'),['food']);
assert.deepEqual(dialogueQuests65('farmer'),[]);
hero.w.quests58.states.letter=1;
assert.deepEqual(dialogueQuests65('carpenter'),[]);
assert.deepEqual(dialogueQuests65('scribe54'),['letter','survey']);
hero.w.quests58.states.letter=2;
assert.deepEqual(dialogueQuests65('scribe54'),['survey']);
hero.w.law55={people:{scribe54:{hp:0}}};
assert.deepEqual(dialogueQuests65('scribe54'),[]);
assert.equal(dialogueAvailable65('farmer'),false);
rememberInjury62('farmer');assert.equal(dialogueAvailable65('farmer'),true);
console.log('10 contextual dialogue assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
