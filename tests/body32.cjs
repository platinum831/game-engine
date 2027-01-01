const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1550,height:950},deviceScaleFactor:.55}),errors=[]
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 const el=id=>p.locator('#'+id),click=id=>el(id).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live32 div')?.textContent),re.source)}catch(e){console.log(await el('live32').innerText({timeout:750}));throw e}}
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const download=async id=>{const ev=p.waitForEvent('download');await click(id);return fs.readFileSync(await(await ev).path())}
 const cases=[]
 cases.push(async()=>{await wait(/Volume cells [1-9]\d* · peak strain (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Spine nodes [1-9]\d* · internal beams [1-9]/)})
cases.push(async()=>{await wait(/Spot seams [1-9]\d* · peak load [1-9]/)})
cases.push(async()=>{await wait(/Weld damage (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Minimum gauge 0\./)})
cases.push(async()=>{await wait(/Steel · grain adjusted [1-9]/)})
cases.push(async()=>{await wait(/Sheet hinges [1-9]\d* · set [1-9]/)})
cases.push(async()=>{await wait(/Weak zone · [1-9]/)})
cases.push(async()=>{await wait(/Torsion spans [1-9]\d* · peak (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Ladder frame · [1-9]/)})
cases.push(async()=>{await wait(/Unibody load paths [1-9]/)})
// cases
 for(const [i,test] of cases.entries()){
 if(process.argv[2]&&+process.argv[2]!==i+1)continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 // import fixture
 await click('bodyBtn32');await p.locator('#body32 input[type=checkbox]').nth(i).check()
 await click('apply32');await click('play')
 await wait(/Steps \d{3,} · broken 0/);await drive();await click('pulse32')
 await test()
 await click('play');assert.deepEqual(errors,[]);console.log('Body',i+1,'passed')
 }
 // combined
 }finally{await browser.close()}
})()
