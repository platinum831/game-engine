const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const click=id=>p.click('#'+id),act=name=>p.locator('#live28').getByText(name,{exact:true}).click()
 const check=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live28 div')?.textContent),re.source)}
  catch(e){console.log(await p.locator('#live28').innerText({timeout:800}));throw e}
 }
 const cases=[]
cases.push(async()=>{await check(/Car 1 .* [1-9]\d* km\/h · [1-9]/);await check(/Race waypoint 2/)})
cases.push(async()=>{await check(/Expert · pace 122%/);await act('Cycle difficulty');await check(/Rookie · pace 62%/)})
cases.push(async()=>{await check(/Driver 2 · Cautious · gap 2 s/);await act('Change lead style');await check(/Driver 1 · Bold · gap 1 s/)})
cases.push(async()=>{await check(/Car 1 · Passing/);await check(/Overtake initiated/)})
cases.push(async()=>{await check(/Car 1 · Defending/);await check(/Car 1 · Racing/)})
cases.push(async()=>{await check(/Car 1 .* [2-9]\.\d m/);await act('Recover AI');await check(/Recovered car 1/)})
cases.push(async()=>{await act('Puncture AI tire');await check(/Car 1 · Limp mode/);await act('Puncture AI tire');await check(/Car 1 · Disabled/)})
cases.push(async()=>{await check(/Junction · reserved [12]/);await check(/Car [12] · Yielding/)})
cases.push(async()=>{await check(/N\/S green/);await check(/Car 2 · Red light/);await act('Switch lights');await check(/E\/W green/);await check(/Car 1 · Red light/)})
cases.push(async()=>{await check(/Stop sign/);await check(/Full stop served/)})
cases.push(async()=>{await act('Merge lane');await check(/Lane target -2\.8/);await act('Merge lane');await check(/Lane target 0\.0/)})
cases.push(async()=>{await check(/Limit 20 km/);await check(/Lead target 20/);await act('Change limit');await check(/Limit 35 km/)})
cases.push(async()=>{await act('Dispatch emergency');await check(/Emergency car 1/);await check(/Car 2 · Giving way/);await act('Dispatch emergency')})
cases.push(async()=>{await act('Report crash');await check(/road closed/);await check(/Car 1 · (Closure|Detouring)/);await act('Clear road');await check(/Road open/)})
cases.push(async()=>{await check(/Normal · moving fleet 2/);await act('Traffic density');await check(/Light · moving fleet 1/);await check(/Car 2 · Parked/);await act('Traffic density');await check(/Adaptive · moving fleet 2/)})
cases.push(async()=>{await act('Navigation mesh');await check(/Nav triangles [1-9]\d{2,} visible/);await act('Navigation mesh');await check(/triangles \d+ hidden/)})
cases.push(async()=>{await act('GPS north');await check(/GPS · \w+ · [1-9]\d+ m/);await act('GPS east');await check(/GPS · \w+ · [1-9]/)})
cases.push(async()=>{await act('GPS north');await check(/GPS · \w+ · [1-5]\d m/);await act('Report crash');await check(/Detour active/);await check(/GPS · \w+ · [6-9]\d m/);await act('Clear road');await check(/Normal routing/)})
cases.push(async()=>{await act('Road hazard');await check(/Car 1 · Avoiding/);await check(/Hazard detected/);await act('Road hazard')})
cases.push(async()=>{await act('Convoy');await check(/Convoy gap [1-9]/);await check(/Car 1 · Following/);await act('Convoy');await check(/Car 1 · Racing/)})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('drivers28')
  if(i===1)await p.selectOption('#traffic28 [name=skill]','Expert')
  if(i>=7)await p.selectOption('#traffic28 [name=mode]','City')
  if(i===8)await p.selectOption('#traffic28 [name=junction]','Signals')
  if(i===9)await p.selectOption('#traffic28 [name=junction]','Stop')
  if(i===11)await p.selectOption('#traffic28 [name=limit]','20')
  // setup
  await click('course28')
  if([3,4,19].includes(i)){
   const event=p.waitForEvent('download');await click('save')
   const data=JSON.parse(fs.readFileSync(await (await event).path()))
   data.title='Passing test'
   const [player,racer]=data.objects.filter(o=>o.rig)
   player.p=[0,.16,i===3||i===19?5:24]
   if(i===19)player.launch=18;else if(i===4)player.launch=22
   else racer.launch=24
   await p.setInputFiles('#file',{name:'passing.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(()=>document.querySelector('#name').value==='Passing test')
  }
  // scene
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w')
  await test()
  assert.doesNotMatch(await p.locator('#live28').innerText(),/NaN|Infinity|undefined/)
  assert.deepEqual(errors,[]);await click('play')
  assert.equal(await p.locator('#live28').count(),0)
  if(i===19){
   await click('publishButton24')
   await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
   const event=p.waitForEvent('download');await click('windows24')
   const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
   const bytes=fs.readFileSync(await (await event).path())
   if(process.env.GAME28)fs.writeFileSync(process.env.GAME28,bytes)
   const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay28-')),'Game.html')
   fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
   await p.goto(require('url').pathToFileURL(file).href)
   await p.keyboard.down('w')
   await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
   await p.keyboard.up('w');await act('Convoy');await check(/Convoy gap/);await act('GPS north');await check(/GPS ·/)
   assert.deepEqual(errors,[])
  }
  console.log('Traffic',i+1,'passed')
 }
 }finally{await browser.close()}
})()
