const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const {balance}=await import('../src/physics31.mjs')
 const {Vector3}=await import('../src/package/build/three.module.js')
 for(const [mass,rate] of [[1,0],[2,2000],[10,50000]]){
 const a={old:new Vector3(),p:new Vector3(-.3,0,0),v:new Vector3(1,0,0),w:1}
 const b={old:new Vector3(1,0,0),p:new Vector3(1.4,0,0),v:new Vector3(-1,0,0),w:1/mass}
 const beam={a,b,rest:1,lambda:1}
 const result=balance({nodes:[a,b],beams:[beam]},.01,()=>rate)
 assert(result.scale<1&&result.after<=result.before)
 const va=a.p.x/.01,vb=(b.p.x-1)/.01
 assert(Math.abs(va+mass*vb-(1-mass))<1e-9)
 const measured=.5*(va*va+mass*vb*vb+rate*(a.p.distanceTo(b.p)-1)**2)
 assert(Math.abs(measured-.5*(1+mass))<.003)
 }
 console.log('Passive energy and momentum checks passed')
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1500,height:950},deviceScaleFactor:.5}),errors=[]
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 const el=id=>p.locator('#'+id),click=id=>el(id).click(),act=t=>el('live19').getByText(t,{exact:true}).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live19 div')?.textContent),re.source)}catch(e){console.log(await el('live19').innerText({timeout:700}));throw e}}
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const parked=async()=>{
 await wait(/constraints/)
 await p.waitForTimeout(1200)
 const rows=(await el('carsNow').textContent()).trim().split('\n')
 assert.equal(rows.length,2)
 for(const line of rows)assert.match(line,/\s0 broken/)
 }
 const cases=[]
 cases.push(async()=>{await wait(/Native node steps [1-9]/);await wait(/constraints/)})
cases.push(async()=>{await wait(/Impact workers 2 · batches [1-9]/)})
cases.push(async()=>{await wait(/Contact resolution [1-9]/)})
cases.push(async()=>{const stamp=async()=>{await wait(/Fixed tick 24/);return (await el('live19').innerText()).match(/Fixed tick 24 · (\w+)/)[1]}
 const a=await stamp();await click('play');await click('play');assert.equal(await stamp(),a);await drive()})
cases.push(async()=>{await wait(/Stability checks [1-9]\d* · recovered 0/)})
cases.push(async()=>{await wait(/GPU kinetic [1-9][\d.]* J · verified/)})
cases.push(async()=>{await wait(/Swept pair checks [1-9]/)})
cases.push(async()=>{await wait(/Surface tests culled [1-9]/)})
cases.push(async()=>{await wait(/Tire dissipation [1-9][\d.]* J · limited [1-9]/);await wait(/Chassis checks [1-9]\d* · peak gain 0.00000 J/)})
cases.push(async()=>{await wait(/Corner loads N · [1-9]\d* \/ [1-9]/)})
cases.push(async()=>{await wait(/Cargo 80 kg · rear/);await act('Shift cargo');await wait(/Cargo 80 kg · front/)})
cases.push(async()=>{await wait(/Vehicle integration 1440 Hz · controls 240 Hz/)})
cases.push(async()=>{await wait(/Idle skips [1-9]/);await act('Wake fleet');await wait(/wakes [1-9]/)})
cases.push(async()=>{await wait(/Recorded ticks [1-9]\d/);await act('Replay from reset');await wait(/Replay .*verified/)})
cases.push(async()=>{await act('Run three tests');await wait(/Suite complete/);for(const label of ['Acceleration','Slalom','Stopping'])await wait(new RegExp(label+' .*p95'))})
cases.push(async()=>{await wait(/Calibrated 1537 kg · effective μ 0.787/)})
cases.push(async()=>{await wait(/Fleet sweep 8 vehicles · culled [1-9]/)})
cases.push(async()=>{await wait(/Budget 8 ms · deferred \d+/)})
cases.push(async()=>{await wait(/Worker fleet batches [1-9]/);await wait(/Worker chassis · [1-9]/)})
cases.push(async()=>{await wait(/C\+\+ batches [1-9]/)
 const event=p.waitForEvent('download');await act('Dump solver')
 const dump=JSON.parse(fs.readFileSync(await(await event).path(),'utf8'));assert(dump.batches>0&&dump.peak>0);assert.equal(dump.nodes.length,dump.last.nodes);assert.equal(dump.constraints.length,dump.last.beams)
 await act('Reset peaks')})
// scenarios
 for(const [i,test] of cases.entries()){
 if(process.argv[2]&&+process.argv[2]!==i+1)continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 if(i===16){
 const ev=p.waitForEvent('download');await click('save')
 const scene=JSON.parse(fs.readFileSync(await(await ev).path(),'utf8'))
 for(let j=0;j<6;j++){const obj=structuredClone(scene.objects[1]);delete obj.nodeId;obj.p=[10+j*6,.16,3];scene.objects.push(obj)}
 scene.title='Fleet stress'
 await el('file').setInputFiles({name:'fleet.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(scene))})
 await p.waitForFunction(()=>document.querySelector('#name').value==='Fleet stress')
 }
 await click('physicsBtn31')
 await p.locator('#physics31 input[type=checkbox]').nth(i).check()
 if(i===15)await p.locator('#physics31 [name=measuredMass]').fill('1537')
 await click('apply31');await click('play');if(i===0||i===18||i===19)await parked()
 if(i!==3)await drive();await test()
 await click('play');assert.deepEqual(errors,[]);console.log('Physics',i+1,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19');await click('physicsBtn31')
 const all=p.locator('#physics31 input[type=checkbox]');assert.equal(await all.count(),20)
 for(const b of await all.all())await b.check()
 await p.screenshot({path:'../Physics31.png'})
 await click('apply31')
 const save=p.waitForEvent('download');await click('save')
 const scene=JSON.parse(fs.readFileSync(await(await save).path(),'utf8'))
 assert.equal(Object.values(scene.physics31).filter(v=>v===true).length,20)
 await click('play');await parked();await drive()
 await wait(/Worker fleet batches [1-9]/);await wait(/Worker chassis · [1-9]/);await wait(/C\+\+ batches [1-9]/);await wait(/GPU kinetic .*verified/)
 await wait(/Fixed tick 24/);assert(!/NaN|Infinity/.test(await el('live19').innerText()))
 await p.screenshot({path:'../Drive31.png'})
 await click('play');await click('publishButton24')
 await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
 const event=p.waitForEvent('download');await click('windows24')
 const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
 const bytes=fs.readFileSync(await(await event).path());fs.writeFileSync('../Game31.zip',bytes)
 const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay31-')),'Game.html')
 fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
 await p.goto(require('url').pathToFileURL(file).href);await drive();await wait(/Native node steps [1-9]/)
 assert.deepEqual(errors,[]);console.log('Combined drive and exported game passed')
 }
 }finally{await browser.close()}
})()
