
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
const hot={rpm:5000,gas:1,speed:30},normal={...hot}
for(let i=0;i<600;i++){
 E.protectionStep({radiator:0},hot,.1,300)
 E.protectionStep({},normal,.1,300)
}
assert.ok(hot.coolant>120&&normal.coolant<108)
assert.ok(E.protectionStep({radiator:0},hot,.1,300)<250)
const inverted={rpm:3000,gas:1,up:{y:1}}
E.protectionStep({},inverted,.1,250)
assert.ok(inverted.oilBar>4)
inverted.up.y=-1
for(let i=0;i<30;i++)E.protectionStep({},inverted,.1,250)
assert.ok(inverted.oilBar<.1&&inverted.engineDamage>.1)
inverted.up.y=1
E.protectionStep({},inverted,2,250)
assert.ok(inverted.oilBar>4&&inverted.engineDamage>.1)
await set('radiator',120);await set('oilFill',95)
{
const s={rpm:4000},r={capacity:300}
assert.equal(E.clutch(r,s,500,0,true,.1),0)
assert.ok(E.clutch(r,s,500,0,false,.05)<150)
for(let i=0;i<100;i++)E.clutch(r,s,500,0,false,.01)
assert.ok(s.clutchWear>0&&s.engagement>.99)
s.clutchWear=1;assert.equal(E.clutch(r,s,500,0,false,.1),0)
await set('capacity',800)
}
{
const s={}
for(let i=0;i<120;i++)E.shaft({},s,1200,1/120)
assert.ok(Math.abs(s.twist-.05)<1e-5)
assert.equal(E.shaft({shaftLimit:500},s,1200,1/120),0)
assert.ok(s.shaftBroken)
assert.equal(E.shaft({},s,-80,1/120),0)
await set('shaftLimit',5000)
}
{
const s={def:{differential:'Open'},hubs:[10,40,80].map((omega,i)=>({omega,active:true,n:{r:.3,m:i+1,drive:true,axle:i<2?1:2}}))}
E.differential(s,.01);assert.equal(s.hubs[0].omega,10)
s.def.differential='Limited slip';E.differential(s,.01)
assert.ok(s.hubs[0].omega>10&&s.hubs[0].omega<30)
s.def.differential='Locked';E.differential(s,.01)
assert.ok(s.hubs.slice(0,2).every(h=>Math.abs(h.omega-30)<1e-8))
assert.equal(s.hubs[2].omega,80)
await p.selectOption('[data-rig=differential]','Locked')
}
{
const r={...base,idle:1000,redline:7000,customCurve:true,point0:50,point1:80,point2:100,point3:90,point4:70}
assert.equal(E.engineTorque(r,4000),300)
assert.equal(E.engineTorque(r,1750),195)
assert.throws(()=>E.validateEngine({...r,point1:NaN}))
await set('redline',7200)
await p.check('[data-rig=customCurve]')
await set('point2',112)
}
{
await click('engineLabBtn')
await p.fill('[data-engine=torque]','460')
await p.locator('#engineLab').getByText('Cancel',{exact:true}).click()
await click('engineLabBtn')
assert.notEqual(await p.inputValue('[data-engine=torque]'),'460')
await p.fill('[data-engine=torque]','460')
await p.locator('#engineLab').getByText('Apply engine',{exact:true}).click()
assert.equal(await p.inputValue('[data-rig=torque]'),'460')
}
{
const rows=E.engineSweep(base)
assert.equal(rows.length,61);assert.equal(rows.at(-1).rpm,6900)
assert.ok(rows.every(row=>row.powerKW>0&&row.oilBar>0))
await click('engineLabBtn')
await p.getByText('Run engine dyno',{exact:true}).click()
assert.equal(await p.locator('#dynoResults tr').count(),62)
const [csv]=await Promise.all([p.waitForEvent('download'),p.getByText('Export CSV',{exact:true}).click()])
assert.match(require('fs').readFileSync(await csv.path(),'utf8'),/^rpm,torqueNm,powerKW/)
await p.keyboard.press('Escape')
}
{
const rig={...base,final:3,ratios:'3,1',mu:1,psi:32,nodes:[{m:1000},{m:30,hub:true,drive:true,r:.3}]}
const run=E.chassisSweep(rig,2)
assert.equal(run.length,61)
assert.ok(run[20].powerKW>0&&run[20].powerKW<E.engineSweep(base)[20].powerKW)
assert.equal(E.chassisSweep({...rig,shaftLimit:100})[30].shaftBroken,1)
assert.throws(()=>E.chassisSweep({...rig,nodes:[]}))
await click('engineLabBtn')
await p.selectOption('#rollerGear','2')
await p.getByText('Run chassis dyno',{exact:true}).click()
assert.match(await p.innerText('#dynoResults'),/rollerKmh/)
await p.keyboard.press('Escape')
}
{
await click('engineLabBtn')
const preview=p.locator('#tuneChart canvas')
const before=await preview.evaluate(c=>c.toDataURL())
await p.fill('[data-engine=point2]','65')
assert.notEqual(await preview.evaluate(c=>c.toDataURL()),before)
await p.getByText('Run engine dyno',{exact:true}).click()
assert.equal(await p.locator('#dynoResults canvas').count(),1)
await p.keyboard.press('Escape')
}
const [saved]=await Promise.all([p.waitForEvent('download'),click('saveRig')])
const path=await saved.path(),data=JSON.parse(require('fs').readFileSync(path,'utf8'))
assert.equal(data.radiator,120);assert.equal(data.oilFill,95)
assert.equal(data.shaftLimit,5000)
assert.equal(data.differential,'Locked')
assert.equal(data.redline,7200);assert.equal(data.point2,112);assert.equal(data.customCurve,true)
assert.equal(data.torque,460)
assert.equal(data.capacity,800)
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
