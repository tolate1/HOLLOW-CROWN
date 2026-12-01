from pathlib import Path
import subprocess
p=Path(__file__).parent
source=(p/'quests58.js').read_text()
a=source.index('const quests58=')
b=source.index('function validQuests58')
c=source.index('function questBlock581')
d=source.index('function questReady58')
js=source[a:b]+source[c:d]+"""
const assert=require('node:assert/strict');
const journal58=h=>h.q, world35=h=>h.w;
const hero={q:{states:{letter:0,survey:0,food:0}},w:{life42:{people:{}},law55:{people:{}}}};
assert.equal(questBlock581('letter'),null);
hero.w.life42.people.carpenter={hp44:0};
assert.equal(questBlock581('letter'),'carpenter');
hero.q.states.letter=1;
assert.equal(questBlock581('letter'),null);
hero.w.law55.people.scribe54={hp:0};
assert.equal(questBlock581('letter'),'scribe54');
assert.equal(questBlock581('survey'),'scribe54');
hero.q.states.letter=2;
assert.equal(questBlock581('letter'),null);
assert.equal(questBlock581('food'),null);
hero.w.life42.people.keeper={hp44:0};
assert.equal(questBlock581('food'),'keeper');
assert.equal(questBlock581('unknown'),null);
console.log('9 quest death policy checks passed');
"""
subprocess.run(['node','-e',js],check=True)
