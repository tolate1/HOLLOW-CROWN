// HOLLOW CROWN 0.26 — persistent district position and natural start validation.
function createScene(B,N){
 const clone=x=>JSON.parse(JSON.stringify(x)),fail=m=>{throw Error(m);};
 function spawn(w){return {settlement:w.hero.location,x:N.start.x,y:N.start.y};}
 function validate(w){if(w?.version!==12)fail("Неподдерживаемая версия хроники");B.validate({...w,version:11});if(w.districtLayout!==undefined&&![3,4,5].includes(w.districtLayout))fail("Неизвестная версия планировки");const p=w.hero.scene;if(!p||p.settlement!==w.hero.location||!N.passable(B.district(w,p.settlement),p.x,p.y))fail("Недопустимая позиция героя");return true;}
 function migrate(old){if(old.version===12){validate(old);return clone(old);}const w=B.decode(JSON.stringify(old));w.version=12;w.hero.scene=spawn(w);validate(w);return w;}
 function generate(seed){return migrate(B.generate(seed));}
 function encode(w){validate(w);return JSON.stringify(w);}
 function decode(s){return migrate(JSON.parse(s));}
 function baseAction(w,fn){validate(w);const n=fn({...w,version:11});n.version=12;if(n.hero.location!==w.hero.location||(!w.justice.custody&&n.justice.custody))n.hero.scene=spawn(n);validate(n);return n;}
 // Called by the map renderer for each adjacent step. Deliberately mutates only scene coordinates;
 // no cloning the entire world or advancing simulation for a visual step.
 function recordStep(w,p){const a=w.hero.scene;if(w.justice.custody||!p||Math.abs(a.x-p.x)+Math.abs(a.y-p.y)!==2||!N.passable(B.district(w,w.hero.location),p.x,p.y))return false;w.hero.scene={settlement:w.hero.location,x:p.x,y:p.y};return true;}
 function nearby(w){return N.near(B.district(w,w.hero.location),w.hero.scene);}
 const api={...B,version:12,generate,encode,decode,validate,recordStep,nearby};
 for(const k of ["advance","travel","trade","buyPlot","sellPlot","join","train","plan","build","accept","deliver","cancel","upgrade","operate","work","talk","gift","petition","study","joinBloc","leaveBloc","campaign","nominate","propose","read","research","permit","settle","rite","cast","eat","autoMeal","rest","borrow","repay","hire","fire","store","expand","collect","dispatch","request","contact","shadowTrade","hearing","surrender"])api[k]=(w,...args)=>baseAction(w,n=>B[k](n,...args));
 return Object.freeze(api);
}
const HCScene=createScene(typeof module!=='undefined'&&module.exports?require('./world25.js'):HCJustice,typeof module!=='undefined'&&module.exports?require('./district18.js'):DistrictNavigation);
if(typeof module!=='undefined'&&module.exports)module.exports=HCScene;
