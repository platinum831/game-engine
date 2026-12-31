const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 const click=id=>p.click('#'+id)
 const act=name=>p.locator('#dynamics25').getByText(name,{exact:true}).click()
 const check=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#dynamics25 div')?.innerText),re.source)}
  catch(e){console.log(await p.locator('#dynamics25').innerText());throw e}
 }
 const cases=[]
cases.push(async()=>{await act('Crush beam');await check(/Peak set [1-9].*plastic work [1-9]/)})
cases.push(async()=>{await act('Twist frame');await check(/Peak twist (?!0\.000)\d/)})
cases.push(async()=>{await act('Sidewall strike');await check(/ruptures 1/)})
cases.push(async()=>{await act('Curb strike');await check(/Failed suspension links [1-9]/)})
cases.push(async()=>{await act('Shock driveline');await p.keyboard.down('w');await check(/Shaft broken · 0 Nm/);await p.keyboard.up('w')})
cases.push(async()=>{await act('Rupture lines');await check(/Oil 0\.0 L · coolant 0\.0 L .*seized/)})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19')
  await click('physics25');await p.locator('dialog[open] input').check()
  await p.locator('dialog[open] button').first().click()
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w');await p.click('#dynamics25 summary')
  await test();assert.deepEqual(errors,[]);await click('play')
  assert.equal(await p.locator('#dynamics25').count(),0)
  console.log('Dynamics',i+1,'passed')
 }
 }finally{await browser.close()}
})()
