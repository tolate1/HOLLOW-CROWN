from pathlib import Path
import subprocess
p=Path(__file__).parent
s=(p/'market57.js').read_text()
a=s.index('const goods57=')
b=s.index('function validMarket57')
c=s.index('function goodwill59')
d=s.index('function transact57')
js=s[a:b]+s[c:d]+"""
const assert=require('node:assert/strict');
const hero={gold:1000,bag:[],gear46:{owned:[]},w:{}};
const world35=h=>h.w;
const market57=h=>h.market;
const owns57=()=>false;
hero.market={stock:Object.fromEntries(Object.keys(goods57).map(id=>[id,1])),purse:100};
let count=0;
for(let n=0;n<=3;n++){
 hero.w.quests58={states:Object.fromEntries(['letter','survey','food'].map((id,i)=>[id,i<n?2:1]))};
 assert.equal(goodwill59(),n);count++;
 for(const id of Object.keys(goods57)){
  const offer=quote57(id,'buy',hero);
  assert.equal(offer.price,Math.ceil(goods57[id].buy*(100-n*5)/100));
  assert.ok(offer.ok && offer.price>sellPrice57(id));count+=2;
 }
}
delete hero.w.quests58;
assert.equal(goodwill59(),0);count++;
assert.equal(quote57('w0','buy',hero).price,24);count++;
assert.equal(quote57('toString','buy',hero).ok,false);count++;
hero.gold=0;assert.equal(quote57('w0','buy',hero).ok,false);count++;
console.log(count+' market goodwill assertions passed');
"""
subprocess.run(['node','-e',js],check=True)
