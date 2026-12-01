const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const cfg=require('../data/balance.json'),{validate}=require('../KernelTools/generate-balance.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
let checks=0,days=0,shifts=0;
function eq(a,b,label){assert.deepEqual(clone(a),clone(b),label);checks++}
function reject(change){const v=clone(cfg);change(v);assert.throws(()=>validate(v));checks++}
reject(v=>v.livelihood.dailyHunger=101);
reject(v=>v.livelihood.rest.home.fee=1);
reject(v=>v.livelihood.autoMealHunger=1);
reject(v=>v.activeWork.careful.quality=4);
reject(v=>v.activeWork.excellentQuality=2);
reject(v=>v.activeWork.startFatigueMax=90);
const before=vm.createContext({}),after=vm.createContext({});
const baseline='5c863b0472f9c60c8f82559dbdb119ee304b455d';
const paths=['world15.js','world16.js','world17.js','world18.js','district18.js',...Array.from({length:11},(_,i)=>'world'+(19+i)+'.js')];
vm.runInContext(fs.readFileSync('balance.generated.js','utf8'),after);
for(const p of paths){
 vm.runInContext(cp.execFileSync('git',['show',baseline+':'+p],{encoding:'utf8'}),before);
 vm.runInContext(fs.readFileSync(p,'utf8'),after);
}
const A=vm.runInContext('HCLivelihood',before),B=vm.runInContext('HCLivelihood',after);
for(let i=0;i<6;i++){
 let a=A.generate('life-parity-'+i),b=B.generate('life-parity-'+i);eq(a,b,'initial');
 for(const auto of [true,false]){
  let x=A.autoMeal(a,auto),y=B.autoMeal(b,auto);eq(x,y,'auto meal');
  for(let day=0;day<14;day++){
   x=A.advance(x,1);y=B.advance(y,1);eq(x,y,'daily state');days++;
   if(day%2===0){x=A.rest(x,'street');y=B.rest(y,'street');eq(x,y,'street recovery');}
  }
 }
 for(const hunger of [5,29,30,39,40,59,60,79,80,100]){
  let x=clone(a),y=clone(b);x.hero.vitals.hunger=y.hero.vitals.hunger=hunger;
  x.hero.vitals.fatigue=y.hero.vitals.fatigue=90;
  eq(A.rest(x,'street'),B.rest(y,'street'),'rest boundary');
  eq(A.advance(x,1),B.advance(y,1),'daily boundary');
 }
}
const X=vm.runInContext('HCActiveWork',before),Y=vm.runInContext('HCActiveWork',after);
const N=vm.runInContext('DistrictNavigation',before);
function walk(api,w,p){
 const route=N.route(api.district(w,w.hero.location),w.hero.scene,p);assert(route);
 for(const q of route)assert(api.recordStep(w,q));return w;
}
for(let i=0;i<8;i++){
 let a=X.generate('shift-parity-'+i),b=Y.generate('shift-parity-'+i);
 for(const w of [a,b]){w.hero.legalStatus='free';for(const c of w.hero.knowledge.cases)c.paid=true;w.hero.vitals.fatigue=0;w.hero.vitals.health=100;}
 const site=X.site(a,'cleaner');a=walk(X,a,N.entrance(site));b=walk(Y,b,N.entrance(Y.site(b,'cleaner')));
 eq(a,b,'work site');
 if(X.eligible(a,'cleaner'))continue;
 a=X.startShift(a,'cleaner');b=Y.startShift(b,'cleaner');eq(a,b,'start shift');
 for(let k=0;k<3;k++){
  a=walk(X,a,X.currentTask(a));b=walk(Y,b,Y.currentTask(b));const mode=i%2?'careful':'quick';
  a=X.perform(a,mode);b=Y.perform(b,mode);eq(a,b,'task');eq(X.decode(X.encode(a)),Y.decode(Y.encode(b)),'midshift save');
 }
 a=walk(X,a,N.entrance(site));b=walk(Y,b,N.entrance(Y.site(b,'cleaner')));
 a=X.finishShift(a);b=Y.finishShift(b);eq(a,b,'pay and quality');shifts++;
}
assert(shifts>0,'completed shifts');
console.log(JSON.stringify({status:'passed',checks,days,shifts,scope:'baseline complete livelihood and active shift states; prepared shifts, not natural play'}));
