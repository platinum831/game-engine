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
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('drivers28')
  if(i===1)await p.selectOption('#traffic28 [name=skill]','Expert')
  // setup
  await click('course28')
  // scene
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w')
  await test()
  assert.doesNotMatch(await p.locator('#live28').innerText(),/NaN|Infinity|undefined/)
  assert.deepEqual(errors,[]);await click('play')
  assert.equal(await p.locator('#live28').count(),0)
  console.log('Traffic',i+1,'passed')
 }
 }finally{await browser.close()}
})()
