const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1550,height:950},deviceScaleFactor:.55}),errors=[]
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 const el=id=>p.locator('#'+id),click=id=>el(id).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live33 div')?.textContent),re.source)}catch(e){console.log(await el('live33').innerText({timeout:750}));throw e}}
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const download=async id=>{const ev=p.waitForEvent('download');await click(id);return fs.readFileSync(await(await ev).path())}
 const cases=[]
 cases.push(async()=>{await wait(/Piston travel mm · .* \/ .* \/ .* \//)})
cases.push(async()=>{await wait(/rod peak [1-9]/)})
cases.push(async()=>{await wait(/Order 1-2-4-3 · fires [1-9]/)})
cases.push(async()=>{await wait(/Cam lift [1-9].*250°/)})
cases.push(async()=>{await wait(/Intake center 456\.0° · overlap 28\.0°/)})
cases.push(async()=>{await wait(/Compression 10\.08:1/)})
cases.push(async()=>{await wait(/Displacement 2290\.2 cc/)})
cases.push(async()=>{await wait(/Injector pulse [1-9]/)})
cases.push(async()=>{await wait(/Venturi \d+% · fuel [\d.]+ g\/s/)})
cases.push(async()=>{await p.keyboard.down('w');await wait(/AFR 12\.80 · lambda 0\.871/);await p.keyboard.up('w')})
cases.push(async()=>{await p.keyboard.down('w');await wait(/Turbo .*PR 1\.(?:0[1-9]|[1-9])/);await p.keyboard.up('w')})
cases.push(async()=>{await wait(/Blower .*peak drag [1-9]/)})
cases.push(async()=>{await p.keyboard.down('w');await wait(/ECU 1(?:0[5-9]|1[0-3])\.\d% · spark/);await p.keyboard.up('w')})
cases.push(async()=>{await click('nos33');await p.keyboard.down('w');await wait(/N₂O flowing · 2\./);await p.keyboard.up('w')})
cases.push(async()=>{await wait(/Fuel 3[45]\.\d+ L · [1-9]\d*\.\d+ mL used/)})
cases.push(async()=>{await click('oil33');await wait(/Oil starvation · bearing [1-9]/);await wait(/Seized · bearing 100%/)})
cases.push(async()=>{await click('chip33');await wait(/chipped 1\/23/)})
cases.push(async()=>{await wait(/Converter [12]\.\d+× · fluid · ATF/)})
cases.push(async()=>{await wait(/Torque split 40 \/ 60 · driven 4/)})
// cases
 for(const [i,test] of cases.entries()){
 if(process.argv[2]&&+process.argv[2]!==i+1)continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19');await click('motorBtn33')
 await p.locator('#motor33 input[type=checkbox]').nth(i).check()
 if(i===2)await p.locator('[name=order]').fill('1-2-4-3')
 // settings
 await click('apply33');await click('play')
 await drive();await wait(/peak [1-9]/);await test()
 const readout=await el('live33').innerText();assert(!/NaN|Infinity/.test(readout),readout)
 await click('play');assert.deepEqual(errors,[]);console.log('Motor',i+1,'passed')
 }
 // combined
 }finally{await browser.close()}
})()
