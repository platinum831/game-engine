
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
await click('scaleRig')
assert.match(await p.innerText('#massReport'),/Total +[1-9].* kg/)
await click('tareRig')
await p.selectOption('#unitMass','lb')
assert.match(await p.innerText('#massReport'),/Change +0.00 lb/)
await p.selectOption('#unitMass','kg')
await p.keyboard.press('Escape')

const W=await import('../src/workshop.mjs')
const simple={nodes:[{x:-1,y:1,z:0,r:1,m:1},{x:1,y:3,z:4,r:1,m:3}]}
assert.deepEqual(W.centerOfGravity(simple),{x:.5,y:2.5,z:3,height:2.5})
await click('scaleRig')
assert.match(await p.innerText('#massReport'),/Height above lowest contact/)
await p.keyboard.press('Escape')
const square={nodes:[-1,1].flatMap(x=>[-1,1].map(z=>({x,z,m:10,y:1,r:1,hub:true})))}
assert.deepEqual(W.wheelBalance(square).wheels.map(n=>n.share),[.25,.25,.25,.25])
square.nodes.push({x:0,z:-1,y:1,r:.1,m:40})
assert.equal(W.wheelBalance(square).axles[0].share,.75)
await click('scaleRig');assert.match(await p.innerText('#massReport'),/Axle 2/);await p.keyboard.press('Escape')
await click('shopRig')
await p.fill('#shopName','Phase 3 rig');await click('renameVehicle')
assert.match(await p.innerText('#shopStats'),/Phase 3 rig/)
await click('workUndo');assert.doesNotMatch(await p.innerText('#shopStats'),/Phase 3 rig/)
await click('workRedo');await click('shopTop');await click('shopOrbit')
const tab=name=>p.locator('#shopTabs').getByText(name,{exact:true}).click()
await p.selectOption('#shopPreset','-1');await click('replaceDraft')
await tab('Chassis');await click('addBay')
assert.match(await p.innerText('#shopStats'),/8 nodes.*24 beams/)
await click('addBay');assert.match(await p.innerText('#shopStats'),/12 nodes.*42 beams/)
await click('workUndo');await click('workUndo');await click('workUndo')
assert.match(await p.innerText('#shopStats'),/Phase 3 rig/)
const half={nodes:[{x:0,y:0,z:0},{x:-1,y:1,z:1},{x:-1,y:0,z:0}],beams:[{a:0,b:1}],faces:[{a:0,b:1,c:2}]}
W.symmetrize(half,-1);W.symmetrize(half,-1)
assert.equal(half.nodes.length,5);assert.equal(half.beams.length,2)
assert.deepEqual(half.faces[1],{a:0,b:4,c:3})
await tab('Symmetry');await click('mirrorAll');await click('workUndo')
assert.deepEqual(errors,[])
console.log('Editor checks passed')
}finally{await browser.close()}
})()
