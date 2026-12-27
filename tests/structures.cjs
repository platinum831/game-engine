const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.log(e.message)||errors.push(e.message))
p.on('dialog',d=>d.accept(d.type()==='prompt'?'Test assembly':undefined))
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
const click=id=>p.locator('#'+id).click()

await click('play')
await p.waitForTimeout(450)
await click('frameMode')
await click('heatMap')
await click('openTape')
await p.check('#compareTape')
assert.match(await p.innerText('#tapeTime'),/displacement/)
await click('tapeBack')
await click('closeTape')
await click('play')
await click('openLab')
await click('openBench')
await p.fill('#sampleK','9000')
assert.match(await p.innerText('#sampleResult'),/kN/)
await click('acceptK')
await p.keyboard.press('Escape')
await p.reload()
for(const mode of ['Barrier','Drop test','Rollover','Tire friction tester','Four-post shaker','Articulation ramp','Crash sled','Wind tunnel','Rigidity bench']){
 await click('range')
 await p.selectOption('#layoutD',mode)
 assert.ok(await p.isVisible('#fixture'))
 await click('rangeApply')
 await click('play')
 await p.waitForTimeout(300)
 assert.deepEqual(errors,[])
 if(mode==='Tire friction tester'){
  await p.waitForFunction(()=>/([2-9]|[1-9]\d+) bins/.test(document.getElementById('carsNow').textContent))
  const [report]=await Promise.all([p.waitForEvent('download'),click('reportTest')])
  const result=JSON.parse(require('fs').readFileSync(await report.path(),'utf8'))
  assert.ok(result.vehicles[0].tireFriction.some(row=>row.mu>0))
 }
 if(mode==='Four-post shaker'){
  await p.waitForFunction(()=>/Four posts .*Hz/.test(document.getElementById('carsNow').textContent))
  assert.match(await p.innerText('#carsNow'),/Wheel height spread/)
 }
 if(mode==='Articulation ramp'){
  await p.waitForFunction(()=>/peak [1-9]\d+ mm/.test(document.getElementById('carsNow').textContent))
  assert.match(await p.innerText('#carsNow'),/steer .*toe Δ .*camber .*caster set/)
 }
 if(mode==='Wind tunnel')await p.waitForFunction(()=>document.getElementById('carsNow').textContent.includes('Drag'))
 if(mode==='Rigidity bench')await p.waitForFunction(()=>document.getElementById('carsNow').textContent.includes('Twist'))
 if(mode==='Barrier'){
  const [download]=await Promise.all([p.waitForEvent('download'),click('reportTest')])
  const data=JSON.parse(require('fs').readFileSync(await download.path(),'utf8'))
  assert.equal(data.scenario,'Barrier')
 }
 await click('play')
 console.log(mode,'passed')
}

assert.deepEqual(errors,[])
console.log('Editor checks passed')
}finally{await browser.close()}
})()
