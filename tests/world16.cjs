const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const el=s=>p.locator(s),click=id=>el('#'+id).click()
 const wait=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#world16 div')?.textContent||''),re.source,{timeout:16000})}
  catch(e){console.log(await el('#world16').textContent({timeout:600}));throw e}
 }
 const act=title=>el('#world16').getByText(title,{exact:true}).click()
 const cases=[
 ['mesh',async()=>{await p.keyboard.down('j');await wait(/Mesh moved (?!0\.000)\d/);await p.keyboard.up('j');await act('Add rock');await wait(/Rock layer .*1\.125 m³/);await act('Carve');await wait(/Rock layer .*0\.000 m³/)}],
 ['cave',async()=>{await wait(/Rock sections 30/);await act('Cut rock');await wait(/Rock sections 29/);await p.keyboard.down('w');await wait(/underground/)}],
 ['balance mesh',async()=>{await p.keyboard.down('j');await wait(/Cut (?!0\.000)\d.*placed (?!0\.000)\d.*error 0\.000000/);await p.keyboard.up('j');await act('Add rock');await wait(/Rock layer .*1\.125 m³/);await act('Carve');await wait(/Rock layer .*0\.000 m³/)}],
 ['dunes',async()=>{await wait(/Sand drift (?!0\.000)\d/)}],
 ['snow',async()=>{await wait(/Snow drift (?!0\.000)\d/)}],
 ['frost',async()=>{await wait(/Frozen 100% · grip 0\.36/)}],
 ['thermal',async()=>{await wait(/softness 0\.35/);await act('Warm front');await wait(/softness (0\.[6-9]|1)/)}],
 ['seasons',async()=>{await wait(/Spring/);await act('Next season');await wait(/Summer/);await act('Next season');await act('Next season');await wait(/Winter · -12 °C · Snow/)}],
 ['storm',async()=>{await wait(/Hurricane · [1-9]/);await act('Switch storm');await wait(/Tornado · [1-9]/)}],
 ['wind',async()=>{await wait(/panels lost [1-5]/)}],
 ['fire',async()=>{await wait(/burning [5-9] \/ [5-9]/)}],
 ['smoke fire',async()=>{await wait(/Smoke · drift [1-9]/)}],
 ['fire spray',async()=>{await wait(/burning [1-9]/);await act('Toggle hose');await wait(/Hose on · 9/);await wait(/burning 0/)}],
 ['pressure',async()=>{await wait(/Hydrostatic [1-9]/)}],
 ['dam',async()=>{await wait(/Holding/);await act('Breach dam');await wait(/Breached · head [01]\./)}],
 ['river',async()=>{await wait(/Channel [2-9]\.\d m · sediment (?!0\.00)/)}],
 ['ocean',async()=>{await wait(/Swell -0\.[1-9]/);await wait(/Swell 0\.[1-9]/)}],
 ['under',async()=>{await wait(/Submerged .*drag active/)},async()=>{await el('#sea16').fill('1.35');await el('#ballast16').fill('950')}],
 ['debris',async()=>{await wait(/Floating 12 · drift 0\.[1-9]/)}],
 ['spill',async()=>{await act('Spill 2 L');await wait(/Spilled 2\.00 L · traction 0\.32/)}],
 ]
 for(const [i,[keys,test,setup]] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh');await click('worldLab')
  for(const key of keys.split(' '))await el('#env_'+key).check()
  if(setup)await setup()
  await click(i%2?'rig16':'range16');await click('play')
  await test()
  await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:14000})
  await p.keyboard.up('w');await click('play')
  assert.equal(await el('#world16').count(),0);assert.deepEqual(errors,[])
  console.log('World',i+1,keys,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
  await click('fresh');await click('worldLab')
  for(const key of ['mesh','balance','thermal','seasons','wind','fire','smoke','spray','spill'])await el('#env_'+key).check()
  await click('rig16')
  const [dl]=await Promise.all([p.waitForEvent('download'),click('save')])
  const data=JSON.parse(require('fs').readFileSync(await dl.path(),'utf8'))
  assert.ok(data.environment16.env_seasons&&data.environment16.env_fire)
  data.title='World layers round trip'
  await click('fresh')
  await el('#file').setInputFiles({name:'world.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await p.waitForFunction(()=>document.querySelector('#name').value==='World layers round trip')
  await click('play');await wait(/Spring/);await wait(/Wildfire/)
  await act('Toggle hose');await wait(/Hose on/)
  await act('Spill 2 L');await wait(/Spilled 2/)
  await p.keyboard.down('j');await wait(/Cut (?!0\.000)\d/);await p.keyboard.up('j')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:15000})
  await p.keyboard.up('w');await click('play');assert.deepEqual(errors,[])
  console.log('World layers saved, reopened and driven together')
 }
 }finally{await browser.close()}
})()

