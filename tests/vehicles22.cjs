const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k)
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#drive22')?.textContent),re.source)}catch(e){console.log(await el('#drive22').textContent({timeout:800}));throw e}}
 async function drive(id,setup){
  await click('fresh');await click('garage22');await el('#type22').selectOption(id)
  if(setup)await setup()
  await click('range22');await click('play');if(['heli','drone'].includes(id))await down('e');await down('w')
  await p.waitForFunction(()=>+document.querySelector('#drive22')?.dataset.travel>.45)
 }
 const cases=[]
cases.push(async()=>{await drive('crawler');await down('a');await wait(/Belts/);await p.waitForFunction(()=>+document.querySelector('#drive22').dataset.heading>.25)})
cases.push(async()=>{await drive('crawler');await wait(/84 links · right contacts [1-9]/)})
cases.push(async()=>{await drive('dozer');await down('q');await wait(/pushed (?!0\.00)/)})
cases.push(async()=>{await drive('skid');await wait(/Bucket (?!0\.00)/);await down('x');await wait(/Bucket 0\.00/)})
cases.push(async()=>{await drive('combine');await wait(/Harvest [1-9]\d+ /)})
cases.push(async()=>{await drive('tractor');await wait(/tilled (?!0\.00)/);await down('f');await wait(/Detached/)})
cases.push(async()=>{await drive('motorbike');await down('a');await wait(/Lean [1-9]\d°/)})
cases.push(async()=>{await drive('cycle');await wait(/cadence [1-9]/);await up('w');await wait(/cadence 0 rpm/)})
cases.push(async()=>{await drive('atv');await wait(/Sport · suspension [1-9]/);await up('w');await click('play');await drive('utv');await wait(/Utility · suspension [1-9]/)})
cases.push(async()=>{await drive('kart');await down('a');await wait(/Ackermann [1-9]/);const a=(await el('#drive22').textContent()).match(/Ackermann (\d+) \/ (\d+)/);assert.ok(+a[1]>+a[2])})
cases.push(async()=>{await drive('fork');await wait(/Pallet loaded/);await down('e');await wait(/forks 1\./);await up('e');await down('q');await wait(/forks 0\.08/);await down('f');await wait(/Pallet free/)})
cases.push(async()=>{await drive('dump');await down('a');await down('e');await wait(/Joint -[1-9]\d° · Unloaded/)})
cases.push(async()=>{await drive('trainroad');await down('d');await wait(/3 trailers · peak bend [1-9]/)})
cases.push(async()=>{await drive('rail');await wait(/Red · rail 10\.0/);await down('f');await wait(/Green · rail 1[1-9]/)})
cases.push(async()=>{await drive('boat');await wait(/Afloat · depth 3\.0/);await down('a');await p.waitForFunction(()=>+document.querySelector('#drive22').dataset.heading>.18)})
cases.push(async()=>{await drive('plane');await down('e');await wait(/Flight · AGL [1-9]/)})
cases.push(async()=>{await drive('heli',()=>{});await wait(/AGL [1-9]/);await down('a');await p.waitForFunction(()=>+document.querySelector('#drive22').dataset.heading>.2)})
cases.push(async()=>{await drive('drone');await up('e');await down('x');await wait(/lateral [1-9]/);await down('q');await wait(/AGL 0\.0/)})
cases.push(async()=>{await drive('amphib');await wait(/Land · six-wheel/);await wait(/Marine · Afloat/)})
cases.push(async()=>{await drive('custom',async()=>{
 const src=el('#sdk22 textarea'),spec=JSON.parse(await src.inputValue())
 await src.fill('{}');await click('verify22');await el('#sdk22 output').filter({hasText:'Check version'}).waitFor()
 spec.name='Canyon';spec.controller='skid'
 await src.fill(JSON.stringify(spec))
 const event=p.waitForEvent('download');await click('save22')
 await el('#import22').setInputFiles(await (await event).path());await el('#sdk22 output').filter({hasText:'Imported'}).waitFor()
 })
 await wait(/Canyon · skid · 3 parts/);await up('w');await click('play')
 const saved=p.waitForEvent('download');await click('save')
 const buffer=fs.readFileSync(await (await saved).path())
 if(process.env.GARAGE22)fs.writeFileSync(process.env.GARAGE22,buffer)
 await click('fresh');await el('#file').setInputFiles({name:'custom.json',mimeType:'application/json',buffer})
 await p.waitForFunction(()=>document.querySelector('#name').value==='Canyon course')
 await click('play');await down('w');await wait(/Canyon · skid/);await p.keyboard.press('r');await wait(/Canyon · skid/)
 })
// cases
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await test();for(const k of ['w','a','d','i','k','j','l','u','o','e','q'])await up(k)
  await click('play');assert.equal(await el('#drive22').count(),0);assert.deepEqual(errors,[])
  console.log('Vehicles',i+1,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='export'){
  await click('fresh');await click('garage22');await el('#type22').selectOption('custom')
  const src=el('#sdk22 textarea'),spec=JSON.parse(await src.inputValue())
  spec.name='Timber';spec.top=4
  await src.fill(JSON.stringify(spec));await click('range22')
  const event=p.waitForEvent('download');await click('export')
  const file=await event,dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay-vehicle-')),target=require('path').join(dir,'vehicle.html')
  await file.saveAs(target);await p.goto(require('url').pathToFileURL(target).href)
  await down('w');await wait(/Timber · land/);await p.waitForFunction(()=>+document.querySelector('#drive22')?.dataset.travel>2)
  assert.deepEqual(errors,[])
  console.log('Custom vehicle exported and driven')
 }
 }finally{await browser.close()}
})()
