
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
const E=await import('../src/powertrain.mjs')
const base={torque:300}
assert.equal(E.engineTorque(base,3800),300)
assert.ok(Math.abs(E.litres(base)-1.998)<.001)
assert.equal(E.engineTorque({...base,cylinders:8},3800),600)
assert.throws(()=>E.validateEngine({cylinders:3.5}))
assert.throws(()=>E.validateEngine({strokeMM:0}))
async function set(key,value){
 const input=p.locator('[data-rig='+key+']')
 await input.fill(String(value));await input.press('Tab')
}
await p.selectOption('#labList','drive')
await set('cylinders',6);await set('strokeMM',90)
assert.match(await p.innerText('#labProps'),/3.137 L/)
const turbo={...base,induction:'Turbo',boostLimit:1,spoolTime:.5}
const state={rpm:4000,gas:1}
const first=E.inductionStep(turbo,state,.01)
assert.ok(state.boost>0&&state.boost<.03)
const belt={rpm:4000,gas:1}
const instant=E.inductionStep({...turbo,induction:'Supercharger'},belt,.01)
assert.equal(belt.boost,1)
assert.ok(instant>first)
for(let i=0;i<500;i++)E.inductionStep(turbo,state,.01)
assert.ok(state.boost>.99&&state.boost<=1)
assert.ok(E.inductionStep(turbo,state,.01)>instant)
state.gas=0;E.inductionStep(turbo,state,1);assert.ok(state.boost<.001)
await p.selectOption('[data-rig=induction]','Turbo')
await set('boostLimit',1.25);await set('spoolTime',.35)
const [saved]=await Promise.all([p.waitForEvent('download'),click('saveRig')])
const path=await saved.path(),data=JSON.parse(require('fs').readFileSync(path,'utf8'))
assert.equal(data.cylinders,6)
assert.equal(data.induction,'Turbo')
assert.equal(data.boostLimit,1.25)
assert.equal(data.spoolTime,.35)
assert.equal(data.strokeMM,90)
await click('newRig')
await p.setInputFiles('#rigFile',path)
await p.waitForTimeout(250)
await click('applyRig')
await click('play');await p.waitForTimeout(1000)
assert.doesNotMatch(await p.innerText('#hud'),/unstable/i)
await click('play')
assert.deepEqual(errors,[])
console.log('Powertrain, export, reload and simulation passed')
}finally{await browser.close()}
})()
