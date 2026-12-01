const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {spawn}=require('node:child_process');
const root=process.cwd();
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const base='http://127.0.0.1:8765';
const out='review/world29-browser';
const sizes=[{width:1440,height:900},{width:360,height:800},{width:390,height:844},{width:430,height:932}];
const results=[];
async function waitServer(){for(let i=0;i<80;i++){try{if((await fetch(base+'/world.html')).ok)return;}catch{}await new Promise(r=>setTimeout(r,150));}throw Error('Local server unavailable');}
async function run(browser,size){
 const context=await browser.newContext({viewport:size,deviceScaleFactor:1});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const tag=String(size.width),report={viewport:size,errors,status:'failed'};
 const board=()=>page.locator('.work-board');
 const state=()=>page.evaluate(()=>({day:current.day,phase:current.phase,gold:current.hero.gold,scene:{...current.hero.scene},room:current.hero.room,shift:current.hero.shift,completed:current.hero.workRecord.completed,bonus:current.hero.workRecord.bonus,health:current.hero.vitals.health,fatigue:current.hero.vitals.fatigue}));
 async function approach(){await board().getByRole('button',{name:'Подойти',exact:true}).click();await page.waitForFunction(()=>{const t=HCActiveWork.currentTask(current);if(!t)return HCActiveWork.atSite(current,current.hero.shift.job);const p=t.room?current.hero.room:current.hero.scene;return p&&Math.abs(p.x-t.x)+Math.abs(p.y-t.y)<=6;},{},{timeout:20000});}
 try {
  await page.goto(base+'/world.html',{waitUntil:'load'});
  await page.locator('#seed').fill('natural-shift-0');
  await page.locator('#generate').click();
  await board().waitFor();
  const before=await state();
  const wage=await page.evaluate(()=>HCActiveWork.offers(current).find(j=>j.id==='cleaner').wage);
  await page.screenshot({path:out+'/'+tag+'-city.png',fullPage:false});
  const cleaner=board().locator('.econ-line').filter({hasText:'Уборщик'});
  assert.equal(await cleaner.count(),1);
  await cleaner.getByRole('button').click();
  if(!(await state()).shift){await page.waitForFunction(()=>HCActiveWork.atSite(current,'cleaner'),{},{timeout:20000});await cleaner.getByRole('button').click();}
  assert.equal((await state()).shift.job,'cleaner');
  assert.equal((await state()).gold,before.gold);
  await board().getByRole('button',{name:'Аккуратно',exact:true}).click();
  assert.equal((await state()).shift.step,0,'remote work must not progress');
  await approach();await board().getByRole('button',{name:'Аккуратно',exact:true}).click();
  assert.equal((await state()).shift.step,1);
  const saved=await state();
  await page.locator('#save').click();
  await page.reload({waitUntil:'load'});
  await page.locator('#load').click();
  assert.deepEqual(await state(),saved,'actual browser storage round trip');
  await page.screenshot({path:out+'/'+tag+'-shift.png',fullPage:false});
  for(let i=1;i<3;i++){await approach();await board().getByRole('button',{name:'Аккуратно',exact:true}).click();assert.equal((await state()).shift.step,i+1);}
  await approach();await board().getByRole('button',{name:'Получить оплату',exact:true}).click();
  const after=await state();
  assert.equal(after.shift,null);assert.equal(after.completed,1);assert.equal(after.bonus,1);
  assert.equal(after.gold,before.gold+wage+1);assert.equal(after.phase,2);
  assert.equal(await board().getByRole('button',{name:'Получить оплату',exact:true}).count(),0);
  await page.screenshot({path:out+'/'+tag+'-paid.png',fullPage:false});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert.equal(overflow,false,'horizontal overflow');
  assert.deepEqual(errors,[],'browser page errors');
  report.status='passed';report.wage=wage;report.before=before;report.after=after;
 }catch(e){report.error=e.stack||String(e);await page.screenshot({path:out+'/'+tag+'-failure.png',fullPage:false}).catch(()=>{});}
 finally{results.push(report);await context.close();}
}
(async()=>{let browser;try{await fs.mkdir(out,{recursive:true});await waitServer();browser=await chromium.launch({headless:true});for(const size of sizes)await run(browser,size);await fs.writeFile(out+'/report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(results.some(r=>r.status!=='passed'))process.exitCode=1;}finally{if(browser)await browser.close();server.kill();}})().catch(e=>{console.error(e);server.kill();process.exitCode=1;});
