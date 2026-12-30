const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.5}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),act=name=>el('#district21').getByText(name,{exact:true}).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#district21 div')?.textContent),re.source,{timeout:18000})}catch(e){console.log(await el('#district21 div').textContent({timeout:500}));throw e}}
 async function drive(key,setup){
  await click('fresh');await click('world21')
  await el('#living21 [name='+key+']').check()
  if(setup)await setup()
  await click('town21');await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})
 }
 const cases=[]
cases.push(async()=>{await drive('tree');await wait(/travel [1-9]/);await act('Stop traffic');await wait(/Hold/)})
cases.push(async()=>{await drive('sense');await wait(/Sensor visual|Sensor engine/)})
cases.push(async()=>{await drive('ped');await wait(/waiting · X [56]\./)})
cases.push(async()=>{await drive('rescue');await wait(/Emergency response · 1[0-6]/);await act('Recall / dispatch');await wait(/Returning|On site/)})
cases.push(async()=>{await drive('police');await wait(/Pursuit · gap/)})
cases.push(async()=>{await drive('laws');await wait(/Red · limit/);await act('Switch signal');await wait(/Green · limit/)})
cases.push(async()=>{await drive('park');await wait(/Bay 1 · Parked/);await act('Leave bay');await wait(/Departing/)})
cases.push(async()=>{await drive('path');await wait(/Road waypoint [3-9]\//)})
cases.push(async()=>{await drive('trail');await wait(/Trail waypoint [3-9]\//);await wait(/Route peak (?!0\.00)/)})
cases.push(async()=>{await drive('operator');await wait(/delivered [1-9]/)})
cases.push(async()=>{await drive('crew');await wait(/built [1-6]\/6/)})
cases.push(async()=>{await drive('wild');await wait(/Deer fleeing [12]/)})
cases.push(async()=>{await drive('day');await wait(/work · walking/);await act('Skip 8 hours');await act('Skip 8 hours');await wait(/home/)})
cases.push(async()=>{await drive('market');await act('Load at blue ($5)');await wait(/Cargo 1/);await p.waitForFunction(()=>/sale [01]\./.test(document.querySelector('#district21 div').textContent));await act('Sell at green');await wait(/Cargo 0 · wallet \$[6-9]/)})
cases.push(async()=>{await drive('routes');await wait(/Route 1 · gates [1-9]/);await act('New route');await wait(/Route 2/)})
cases.push(async()=>{await drive('accidents');await act('Report incident');await wait(/Incident · Securing scene/)})
cases.push(async()=>{await drive('aware');await wait(/Condition Healthy/);await wait(/Condition (Avoid wreck|Limp|Disabled)/)})
cases.push(async()=>{await drive('auto');await p.keyboard.up('w');await wait(/Autonomy PASS/);const ev=p.waitForEvent('download');await act('Test report');assert.ok(JSON.parse(fs.readFileSync(await (await ev).path())).trace.length>5)})
cases.push(async()=>{await drive('skillAI',()=>el('[name=skill]').selectOption('Expert'));await wait(/Expert · 40 ms · target 7.0/);await act('Cycle skill');await wait(/Casual · 350 ms · target 4.2/)})
cases.push(async()=>{await drive('scenario',()=>el('[name=seed]').fill('223'));await wait(/#223 · gates 3\/3 · Complete/)})
// cases
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await test();await p.keyboard.up('w');await click('play');assert.equal(await el('#district21').count(),0);assert.deepEqual(errors,[])
  console.log('Living world',i+1,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
  await click('fresh');await click('world21');await click('all21')
  assert.equal(await el('#living21 input[type=checkbox]:checked').count(),20)
  await click('town21')
  const event=p.waitForEvent('download');await click('save')
  const buffer=fs.readFileSync(await (await event).path())
  if(process.env.DISTRICT21)fs.writeFileSync(process.env.DISTRICT21,buffer)
  await click('fresh')
  await el('#file').setInputFiles({name:'district.json',mimeType:'application/json',buffer})
  await p.waitForFunction(()=>document.querySelector('#name').value==='Riverbend 37')
  await click('play')
  await wait(/Autonomy (PASS|FAIL)/)
  for(const pattern of [/Sensor/,/Crosswalk/,/Incident/,/Crane/,/Crew/,/Condition/,/Route peak/,/Deer/,/Hour/,/wallet/,/#37/,/gates/,/limit/,/Standard/])await wait(pattern)
  await act('Report incident');await wait(/Incident · (Dispatch|Securing)/)
  await click('play');assert.equal(await el('#district21').count(),0);assert.deepEqual(errors,[])
  console.log('All 20 enabled, project save, reload, drive and stop passed')
 }
 }finally{await browser.close()}
})()
