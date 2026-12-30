const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:.5}),errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const el=s=>p.locator(s),click=id=>el('#'+id).click()
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1000));console.log(errors.at(-1))}})
 const wait=async pattern=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live19 div')?.textContent||''),pattern.source,{timeout:20000})}
  catch(e){console.log(await el('#live19').textContent({timeout:900}));throw e}
 }
 const act=title=>el('#live19').getByText(title,{exact:true}).click()
 const cases=[
 ['native',async()=>wait(/C\+\+ \/ Wasm · [1-9]\d+ constraints · 0 fallback/)],
 ['workers',async()=>{await wait(/Worker ticks [1-9]\d* \/ [1-9]\d* · prop hits [1-9]/)}],
 ['compute',async()=>{await wait(/GPU bodies 1024 · fall (?!0\.0000)\d/)}],
 ['sleep',async()=>{await wait(/Sleeping 1/);await act('Wake fleet');await wait(/wakes [1-9]/)}],
 ['grid',async()=>{await wait(/Collider grid · [1-9]/)}],
 ['adaptive',async()=>{await wait(/Substeps (4|[7-9]|1\d)/)}],
 ['rates',async()=>{await wait(/240 Hz · \d{2,} ticks/);const m=(await el('#live19 div').textContent()).match(/(\d+) ticks \/ (\d+) draws/);assert.ok(+m[1]>+m[2])},async()=>{await el('[name=hz]').selectOption('240');await el('[name=cap]').selectOption('30')}],
 ['assets',async()=>{await wait(/Async textures 24 · sources 1/)}],
 ['disk',async()=>{await wait(/Sector reads [1-9]|writes [1-9]/);await act('Reload sectors');await wait(/Sector reads [1-9]/)}],
 ['origin',async()=>{await wait(/Origin 0 \/ 16 m/);await wait(/Origin 0 \/ 0 m/)}],
 ['occlude',async()=>{await wait(/Occluded [1-9]/)}],
 ['instances',async()=>{await wait(/Instanced 24 objects in 1 draws/)}],
 ['textures',async()=>{await wait(/Resident [1-9]\d* full · [1-9]\d* preview/)}],
 ['batch',async()=>{await wait(/Batched 24 meshes · 1 draws/)}],
 ['memory',async()=>{await wait(/GPU resources [1-9]/);await act('Reset peak');await wait(/Mesh buffers (?!0\.00)\d/)}],
 ['timing',async()=>{await wait(/Costliest [A-Za-z]+ · ms\/tick/);assert.match(await el('#live19 div').textContent(),/Contacts .*|Integrate /)}],
 ['dumps',async()=>{const file=p.waitForEvent('download');await act('Save dump');await el('#live19 input').setInputFiles(await (await file).path());await wait(/Imported [1-9].*Manual capture/)}],
 ['bench',async()=>{await wait(/Pileup complete · 5 vehicles · [1-9]/);const file=p.waitForEvent('download');await act('Save results');assert.ok(JSON.parse(require('fs').readFileSync(await (await file).path())).ms>0)},async()=>{await el('[name=course]').selectOption('Pileup')}],
 ['repeatRun',async()=>{await wait(/Recorded · 120 ticks/);await p.keyboard.up('w');await act('Replay inputs');await wait(/Replay PASS · 120 ticks/)}],
 ['regression',async()=>{await wait(/Slalom complete/);await act('Set baseline');await wait(/Within budget · tick \/ p95 \/ frame 0.0%/);await act('Run again');await wait(/REGRESSION|Within budget/);await act('Clear baseline');await wait(/No baseline/)},async()=>{await el('[name=course]').selectOption('Slalom')}],
 ]
 for(const [i,[keys,check,setup]] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh');await click('perf19')
  for(const name of keys.split(' '))await el('#runtime19 [name='+name+']').check()
  if(setup)await setup()
  await click('range19');await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})
  await check();await p.keyboard.up('w');await click('play')
  assert.equal(await el('#live19').count(),0);assert.deepEqual(errors,[])
  console.log('Runtime',i+1,keys,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
  await click('fresh');await click('perf19')
  const options=el('#runtime19 [type=checkbox]')
  assert.equal(await options.count(),20)
  for(const box of await options.all())await box.check()
  await click('range19')
  const [dl]=await Promise.all([p.waitForEvent('download'),click('save')])
  const fs=require('fs'),buffer=fs.readFileSync(await dl.path())
  assert.equal(Object.values(JSON.parse(buffer).runtime19).filter(v=>v===true).length,20)
  if(process.env.RELAY_RANGE)fs.writeFileSync(process.env.RELAY_RANGE,buffer)
  await click('fresh')
  await el('#file').setInputFiles({name:'runtime.json',mimeType:'application/json',buffer})
  await p.waitForFunction(()=>document.querySelector('#name')?.value==='Runtime test range')
  await click('play')
  await wait(/Sprint complete/)
  for(const re of [/constraints/,/Worker ticks/,/GPU bodies/,/Recorded/,/Resident/,/Costliest/,/Origin/,/Sector reads/,/Mesh buffers/])await wait(re)
  await click('play')
  assert.deepEqual(errors,[])
  console.log('All 20 options, save, load and drive passed')
 }
 }finally{await browser.close()}
})()
