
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

await click('openLab')
await click('hydraulicLab')
const set=async(k,v)=>p.fill('[data-hyd='+k+']',String(v))
await set('stroke',.12);await set('flow',45);await set('relief',160)
await set('load',150)
assert.match(await p.innerText('#pressureResult'),/Stalled/)
await set('load',10)
assert.match(await p.innerText('#pressureResult'),/Moving/)
await p.selectOption('[data-hyd=machine]','Excavator')
// inputs
await p.getByText('Apply equipment',{exact:true}).click()
const [file]=await Promise.all([p.waitForEvent('download'),click('saveRig')])
const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
assert.equal(data.beams[0].stroke,.12);assert.equal(data.flow,45)
await click('applyRig')
await click('play')
await p.keyboard.down('i')
await p.waitForFunction(()=>document.getElementById('telemetry').textContent.includes('L/min'))
await p.keyboard.up('i')
assert.match(await p.innerText('#telemetry'),/Excavator/)
// runtime
await click('play')
assert.deepEqual(errors,[])
console.log('Hydraulic Lab, rig export and runtime passed')
}finally{await browser.close()}
})()
