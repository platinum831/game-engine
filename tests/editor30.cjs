const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(16000)
 const el=id=>p.locator('#'+id),click=id=>el(id).click(),fill=(id,s)=>el(id).fill(s)
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const cases=[]
 cases.push(async()=>{await click('wide30');assert(!await el('props').isVisible());await click('wide30');assert(await el('props').isVisible())})
// scenarios
 for(let [i,test] of cases.entries()){
 if(process.argv[2]&&i+1!==Number(process.argv[2]))continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 await test()
 if(!await el('play').innerText().then(x=>x.includes('Stop')))await click('play')
 await drive()
 assert.deepEqual(errors,[])
 console.log('Editor',i+1,'passed')
 }
 }finally{await browser.close()}
})()
