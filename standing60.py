from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'index.html').read_text()
def section(a,b):
 return s[s.index(a):s.index(b,s.index(a))]
js=section('const goods57=','function validMarket57')+section('function goodwill59','function quote57')+section('function recordNotoriety60','function cityHit55')+"""
const assert=require('node:assert/strict');
const hero={x:1,y:2,w:{quests58:{states:{letter:2,survey:2,food:2}}}};
const world35=h=>h.w;
const l={bounty:0,assaults:0,fatal:0,pending:[],guard:{}};
hero.w.law55=l;
assert.equal(cityStanding60(),3);
reportCity55(l,{kind:'resident'},{},false);
assert.equal(cityStanding60(),3);
reportCity55(l,{kind:'resident'},{witness:'smith'},false);
assert.equal(cityStanding60(),3);
assert.equal(l.pending.length,1);
reportCity55(l,{kind:'watch'},{},false);
assert.equal(l.bounty,60);
assert.equal(cityStanding60(),2);
l.bounty=0;
assert.equal(cityStanding60(),2);
reportCity55(l,{kind:'resident'},{guard:true},true);
assert.equal(cityStanding60(),0);
for(let i=0;i<20;i++)recordNotoriety60(l,100);
assert.equal(l.notoriety60,6);
assert.equal(cityStanding60(),-3);
for(const id of Object.keys(goods57)){
 assert.equal(purchasePrice59(id),Math.ceil(goods57[id].buy*1.15));
 assert.ok(purchasePrice59(id)>sellPrice57(id));
}
delete l.notoriety60;l.bounty=60;
assert.equal(cityStanding60(),2);
l.bounty=0;assert.equal(cityStanding60(),3);
console.log('26 city standing assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
