const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k)
 const act=name=>el('#live23').getByText(name,{exact:true}).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live23')?.textContent),re.source,{timeout:18000})}catch(e){console.log(await el('#live23').textContent({timeout:800}));throw e}}
 async function drive(id,setup){
  await click('fresh');await click('labsButton23');await el('#labs23 [name='+id+']').check()
  if(setup)await setup()
  await click('range23');await click('play');await down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
 }
 const cases=[]
cases.push(async()=>{await drive('failure');await act('Drop cylinder');await wait(/output [78]\d%/);await act('Oil leak');await wait(/Seized · output 0%/);await act('Repair');await wait(/Healthy · output 100%/)})
cases.push(async()=>{await drive('brakes');await act('Heat rotors');await wait(/fade [1-9]/);await p.waitForFunction(()=>/\d{2} km\/h/.test(document.querySelector('#drive14 summary').textContent));await up('w');await down('Space');await wait(/Stopped (?!0\.00)/)})
cases.push(async()=>{await drive('electric');await act('Short circuit');await wait(/Fuse blown · short · ignition off/);await act('Short circuit');await act('Replace fuse');await wait(/ignition on/);await act('Flat battery');await wait(/ignition off/)})
cases.push(async()=>{await drive('material');await act('Pull');await wait(/Tension · Fractured/);await act('Compress');await wait(/Compression · Fractured/)})
cases.push(async()=>{await drive('weld');await act('Next joint');await act('Proof load');await wait(/Lab weld rupture/)})
cases.push(async()=>{for(const kind of ['Frame','Building','Bridge']){
 await drive('structural',()=>el('[name=structure]').selectOption(kind));await act('Add 50 kN');await wait(new RegExp(kind+' · applied 50 kN'));await wait(/Peak member (?!0\.00)/);await act('Unload');await wait(/applied 0 kN/)
 if(kind!=='Bridge'){await up('w');await click('play')}
}})
cases.push(async()=>{await drive('air');await act('Crosswind');await wait(/wind 16 m\/s/);await wait(/Dynamic [1-9]\d\d\./)})
cases.push(async()=>{await drive('fluid');await wait(/Slosh -?[1-9]/);await act('Baffles');await wait(/baffles on/);const m=(await el('#live23').textContent()).match(/pressures ([\d.]+) \/ ([\d.]+)/);assert.notEqual(m[1],m[2])})
cases.push(async()=>{await drive('soils');await act('Toggle blade');await wait(/Loam · (?!0\.000)\d/);await wait(/Blade [1-9]/)})
cases.push(async()=>{await drive('weather');await act('Rain');await wait(/Surface wet/);await act('Snow');await wait(/Surface snow/);await act('Fog');await wait(/Fog · peak/);await act('Clear');await wait(/Clear · peak/)})
cases.push(async()=>{await drive('wear');await wait(/tires (?!0\.00)/);await act('Service');await wait(/services 1/)})
cases.push(async()=>{await drive('fuel');await wait(/empty \d/);await act('Toggle payload');await wait(/Payload 750/);await wait(/loaded \d/)})
cases.push(async()=>{await drive('dummy');await act('Toggle belt');await wait(/Unbelted/);await wait(/Head excursion [1-9]\d\d mm/);await wait(/contacts [1-9]/)})
cases.push(async()=>{await drive('noise');await wait(/Peak [1-9].* Hz · vibration/);await act('Mount isolation');await wait(/Mount isolated/)})
// cases
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await test();for(const k of ['w','a','d','Space'])await up(k)
  await click('play');assert.equal(await el('#live23').count(),0);assert.deepEqual(errors,[])
  console.log('Lab',i+1,'passed')
 }
 }finally{await browser.close()}
})()
