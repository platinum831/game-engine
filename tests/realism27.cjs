const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const click=id=>p.click('#'+id)
 const act=name=>p.locator('#live27').getByText(name,{exact:true}).click()
 const check=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live27 div')?.innerText),re.source)}
  catch(e){console.log(await p.locator('#live27').innerText());throw e}
 }
 const cases=[]
cases.push(async()=>{await act('Detach panel');await check(/Panels 1 free · 2 faces removed/)})
cases.push(async()=>{await act('Strike glass');await check(/Glass 1 cracked/);await act('Strike glass');await check(/1 shattered/)})
cases.push(async()=>{await act('Pull seam');await check(/Torn seams 1 · stressed neighbors [1-9]/);await act('Pull seam');await check(/Torn seams [2-9]/)})
cases.push(async()=>{for(const name of ['Door','Hood','Trunk']){await act(name);await check(new RegExp(name+' [4-7][0-9]°'))}})
cases.push(async()=>{await act('Break mounts');await check(/Engine detached · Gearbox detached/)})
cases.push(async()=>{await act('Strike glass');await act('Strike glass');await check(/1 shattered/);await act('Replace glass');await check(/Glass 0 cracked · 0 shattered/);await act('Detach panel');await act('Full repair & restart');await p.click('#live27 summary');await check(/Panels 0 free/)})
cases.push(async()=>{await act('Detach panel');await act('Strike glass');await check(/1 cracked/)
 const event=p.waitForEvent('download');await act('Save damage')
 const data=JSON.parse(fs.readFileSync(await (await event).path()))
 data.title='Damaged rig';await click('play')
 await p.setInputFiles('#file',{name:'damage.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.waitForFunction(()=>document.querySelector('#name').value==='Damaged rig')
 await click('play');await p.click('#live27 summary');await check(/Damage restored/);await check(/Panels 1 free/);await check(/1 cracked/)})
cases.push(async()=>{await act('Door');await act('Wind tunnel');await check(/Crosswind 20 .*lateral -?\d{2,}/);await check(/hinge yaw -?[1-9]/)})
cases.push(async()=>{await act('Nail puncture');await check(/Slow leaks 1 · air 9\d%/);await act('Service wheels');await check(/Slow leaks 0 · air 100%/)})
cases.push(async()=>{await act('Adjust toe');await check(/Dynamic toe [3-6]\./);await act('Adjust toe');await check(/Dynamic toe [0-2]\./)})
cases.push(async()=>{await act('Bottom suspension');await check(/Bump stop peak [1-9]/)})
cases.push(async()=>{await act('Lock differential');await check(/Differential locked/);await act('Shock axle');await check(/Differential broken · torque 0/)})
cases.push(async()=>{await act('Slip clutch');await check(/Clutch 4\d\d °C · grip [1-5]\d% · wear [1-9]/);await act('Replace clutch');await check(/grip 100% · wear 0%/)})
cases.push(async()=>{await act('Sustained corner');await check(/% starved/);await check(/Oil pickup [89]\d% supplied/)})
cases.push(async()=>{await p.keyboard.down('w');await check(/Mud carried [1-9]/);await p.keyboard.up('w');await act('Wash body');await check(/Mud carried 0\.0/)})
cases.push(async()=>{await p.keyboard.down('w');await check(/Track stamps [1-9].*depth [1-9]/);await p.keyboard.up('w')})
cases.push(async()=>{await check(/Water resistance peak [1-9].*intake flooded/)})
cases.push(async()=>{await act('Ignite engine bay');await check(/Burning zones [23]/);await act('Extinguish');await check(/Burning zones 0/)})
cases.push(async()=>{await act('Debris strike');await check(/Debris contacts [1-9].*peak impulse [1-9]/)})
cases.push(async()=>{await act('Attach / release');await check(/Tow attached/);await act('Winch');await check(/Tow attached · [1-9]/);await act('Attach / release');await check(/Tow released/);await act('Recover upright');await check(/Tow recovered/)})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19')
  await click('physics27');await p.check('#setup27 input[type=checkbox]')
  // configure
  await p.locator('#setup27 button').first().click()
  if(i===14||i===15){
   const dl=p.waitForEvent('download');await click('save')
   const data=JSON.parse(fs.readFileSync(await (await dl).path()))
   data.title='Mud course';data.soil='Mud'
   await p.setInputFiles('#file',{name:'mud.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(()=>document.querySelector('#name').value==='Mud course')
  }
  if(i===16){
   const dl=p.waitForEvent('download');await click('save')
   const data=JSON.parse(fs.readFileSync(await (await dl).path()))
   data.title='Flooded range';data.water='Lake';data.sea=2.8
   data.objects.find(o=>o.role==='Player').launch=30
   await p.setInputFiles('#file',{name:'water.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(()=>document.querySelector('#name').value==='Flooded range')
  }
  // scene
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w');await p.click('#live27 summary')
  await test();await check(/Panels /)
  assert.doesNotMatch(await p.locator('#live27').innerText(),/NaN|Infinity|undefined/)
  assert.deepEqual(errors,[]);await click('play')
  if(i===19){
   await click('publishButton24')
   await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
   const event=p.waitForEvent('download');await click('windows24')
   const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
   const bytes=fs.readFileSync(await (await event).path())
   if(process.env.GAME27)fs.writeFileSync(process.env.GAME27,bytes)
   const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay27-')),'Game.html')
   fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
   await p.goto(require('url').pathToFileURL(file).href)
   await p.click('#live27 summary');await p.keyboard.down('w')
   await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
   await p.keyboard.up('w');await act('Attach / release');await check(/Tow attached/);await act('Winch');await check(/Tow attached · [1-9]/)
   assert.deepEqual(errors,[])
  }
  console.log('Realism',i+1,'passed')
 }
 }finally{await browser.close()}
})()
