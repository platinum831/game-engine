const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const click=id=>p.click('#'+id)
 const act=name=>p.locator('#live26').getByText(name,{exact:true}).click()
 const check=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live26 div')?.innerText),re.source)}
  catch(e){console.log(await p.locator('#live26').innerText());throw e}
 }
 const cases=[]
cases.push(async()=>{await act('Load chassis');await check(/peak (?!0\.00)\d/)})
cases.push(async()=>{await act('Compress column');await check(/Buckled [1-9].*loss [1-9]/)})
cases.push(async()=>{await check(/Material Aluminum · stiffness 0\.3/)})
cases.push(async()=>{await check(/Sheet 1\.6 mm · panels [1-9]/)})
cases.push(async()=>{await act('Impulse rail');await check(/Adjacent stressed beams [1-9]/)})
cases.push(async()=>{await act('Toggle rear ballast');await check(/CG shift [1-9]\d{2,} mm/);await act('Toggle rear ballast');await check(/CG shift \d{1,2} mm/)})
cases.push(async()=>{await act('Load crush zone');await check(/absorbed [1-9]/)})
cases.push(async()=>{await act('Mount impact');await check(/Engine [1-9]\d+ mm torn · Gearbox [1-9]\d+ mm torn/)})
cases.push(async()=>{await act('Overload mount');await check(/Mount failures [1-9].*severed [1-9]/)})
cases.push(async()=>{await act('Strike rim');await check(/Rim runout [1-9].*cracks [1-9]/)})
cases.push(async()=>{await act('Contaminate bearing');await check(/Bearing drag 1400 Nm · seized hubs [1-9]/)})
cases.push(async()=>{await act('Bend tie rod');await check(/Tie rod toe error [1-9]/)})
cases.push(async()=>{await act('Heat brakes');await p.keyboard.down('Space');await check(/boiling · braking 1\d%/);await p.keyboard.up('Space')})
cases.push(async()=>{await act('Cut brake line');await p.keyboard.down('Space');await check(/Brake circuits 0% \/ 100%/);await p.keyboard.up('Space')})
cases.push(async()=>{await p.keyboard.down('w');await check(/Ground effect [1-9]/);await p.keyboard.up('w')})
cases.push(async()=>{await check(/Draft pressure reduction [1-9]\d%/);await p.keyboard.press('v');await p.click('#live26 summary');await check(/Draft pressure reduction 0%/)})
cases.push(async()=>{await p.keyboard.down('w');await check(/rear load [1-9]/);await p.keyboard.up('w');await p.keyboard.down('Space');await check(/Wing 58°/);await p.keyboard.up('Space');await check(/Wing [5-9]°/)})
cases.push(async()=>{await act('Dummy sled pulse');await check(/Dummy head [1-9].*neck travel [1-9].*injury score [1-9]/)})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19')
  await click('physics26');await p.check('#setup26 input[type=checkbox]')
  if(i===2)await p.selectOption('#setup26 select[name=metal]','Aluminum')
  if(i===3)await p.fill('#setup26 [name=sheet]','1.6')
  // configure
  await p.locator('#setup26 button').first().click()
  if(i===15){
   const event=p.waitForEvent('download');await click('save')
   const data=JSON.parse(fs.readFileSync(await (await event).path()))
   assert.ok(data.crash26.enabled)
   const [a,b]=data.objects.filter(o=>o.rig)
   a.launch=b.launch=54;b.p=[0,.16,2];data.title='Drafting pair'
   await p.setInputFiles('#file',{name:'pair.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(()=>document.querySelector('#name').value==='Drafting pair')
  }
  // scene
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w');await p.click('#live26 summary')
  await test();await check(/Flex /)
  assert.doesNotMatch(await p.locator('#live26').innerText(),/NaN|Infinity|undefined/)
  assert.deepEqual(errors,[]);await click('play')
  assert.equal(await p.locator('#live26').count(),0)
  if(i===17){
   await click('publishButton24')
   await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
   const event=p.waitForEvent('download');await click('windows24')
   const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
   const bytes=fs.readFileSync(await (await event).path())
   if(process.env.GAME26)fs.writeFileSync(process.env.GAME26,bytes)
   const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay26-')),'Game.html')
   fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
   await p.goto(require('url').pathToFileURL(file).href)
   await p.click('#live26 summary');await p.keyboard.down('w')
   await check(/Ground effect [1-9]/)
   await p.keyboard.up('w');await act('Dummy sled pulse');await check(/injury score [1-9]/)
   assert.deepEqual(errors,[])
  }
  console.log('Crash',i+1,'passed')
 }
 }finally{await browser.close()}
})()
