from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'quests58.js').read_text()
js=s[s.index('const quests58='):s.index('function validQuests58')]+"""
const assert=require('node:assert/strict');
const record45=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const hero={w:{quests58:{states:{letter:0,survey:0,food:0}}}};
const world35=h=>h.w;
assert.equal(personalStanding62('scribe54'),0);
hero.w.quests58.states.letter=2;
assert.equal(personalStanding62('scribe54'),1);
assert.equal(personalStanding62('carpenter'),1);
assert.equal(personalStanding62('keeper'),0);
hero.w.quests58.states.survey=2;
assert.equal(personalStanding62('scribe54'),2);
rememberInjury62('scribe54');
assert.equal(personalStanding62('scribe54'),0);
rememberInjury62('scribe54');
assert.equal(personalStanding62('scribe54'),-2);
for(let i=0;i<20;i++)rememberInjury62('scribe54');
assert.equal(personalStanding62('scribe54'),-3);
assert.equal(hero.w.personal62.scribe54,3);
assert.equal(personalStanding62('carpenter'),1);
assert.ok(personalLine62('scribe54').length>0);
assert.ok(personalLine62('carpenter').length>0);
assert.equal(personalLine62('keeper'),'');
assert.ok(validPersonal62(hero.w.personal62));
for(const bad of [{scribe54:0},{scribe54:4},{scribe54:1.5},{unknown:1},[],null])assert.equal(validPersonal62(bad),false);
rememberInjury62('__proto__');assert.equal(Object.keys(hero.w.personal62).length,1);
assert.equal(personalStanding62('scribe54',structuredClone(hero)),-3);
console.log('22 personal memory assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
