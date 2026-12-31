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
cases.push(async()=>{await check(/Collision loss [1-9].*peak [1-9].*set (?!0\.0)/);await p.keyboard.press('v');await p.click('#dynamics25 summary');await check(/Collision loss [1-9].*peak [1-9].*set (?!0\.0)/)})
cases.push(async()=>{await act('Release panel');await check(/Released faces [1-9].*debris [1-9]/)})
cases.push(async()=>{await act('Toggle crosswind');await check(/Wind 18 m\/s · side -?\d{2,} N/);await act('Toggle crosswind');await check(/Wind 0 m/)})
cases.push(async()=>{await act('Toggle wheel torque');await p.keyboard.down('w');await p.keyboard.down('a')
 await p.waitForFunction(()=>window.signals.some(x=>Math.abs(x)>.001))
 await p.keyboard.up('a');await p.keyboard.up('w');await act('Toggle wheel torque')
 assert.ok(await p.evaluate(()=>signals.every(x=>Math.abs(x)<=.18)&&signals.at(-1)===0))})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  if(i===9)await p.evaluate(()=>{
   window.signals=[]
   window.chrome.webview={postMessage:data=>{if('wheel25' in data)window.signals.push(data.wheel25)}}
  })
  await click('fresh');await click('perf19');await click('range19')
  await click('physics25');await p.locator('dialog[open] input').check()
  await p.locator('dialog[open] button').first().click()
  if(i===6){
   const event=p.waitForEvent('download');await click('save')
   const data=JSON.parse(require('fs').readFileSync(await (await event).path()))
   assert.equal(data.physics25,true)
   data.title='Dynamics head-on';data.pauseAfter=false
   const [a,b]=data.objects.filter(o=>o.rig)
   a.p=[0,.16,12];b.p=[0,.16,-12];b.r=[0,180,0];a.launch=b.launch=64
   await p.setInputFiles('#file',{name:'head.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(()=>document.querySelector('#name').value==='Dynamics head-on')
  }
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w');await p.click('#dynamics25 summary')
  await test();assert.deepEqual(errors,[]);await click('play')
  assert.equal(await p.locator('#dynamics25').count(),0)
  if(i===9){
   await click('publishButton24')
   await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
   const event=p.waitForEvent('download');await click('windows24')
   const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
   const bytes=require('fs').readFileSync(await (await event).path())
   if(process.env.GAME25)require('fs').writeFileSync(process.env.GAME25,bytes)
   const file=require('path').join(require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'relay25-')),'Game.html')
   require('fs').writeFileSync(file,unzipSync(bytes)['Game.html'])
   await p.goto(require('url').pathToFileURL(file).href)
   await p.click('#dynamics25 summary');await p.keyboard.down('w')
   await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
   await p.keyboard.up('w');await act('Sidewall strike');await check(/ruptures 1/)
   assert.deepEqual(errors,[])
  }
  console.log('Dynamics',i+1,'passed')
 }
 }finally{await browser.close()}
})()
