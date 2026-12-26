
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
await click('newRig')
for(const layout of ['Independent','Solid axle']){
 await click('axleRig')
 await p.selectOption('#axleLayout',layout)
 await p.fill('[data-axle=bar]','12000')
 await p.getByText('Insert axle',{exact:true}).click()
}
const [saved]=await Promise.all([p.waitForEvent('download'),click('saveRig')])
const path=await saved.path(),data=JSON.parse(require('fs').readFileSync(path,'utf8'))
const hubs=data.nodes.map((n,i)=>({...n,i})).filter(n=>n.hub)
assert.equal(hubs.length,4)
assert.equal(hubs.filter(n=>n.bar===12000).length,2)
const {barsFor,rollStep}=await import('../src/suspension.mjs')
const {Vector3}=await import('../src/package/build/three.module.js')
const nodes=data.nodes.map(n=>({n,w:1/n.m,p:new Vector3(n.x,n.y,n.z),v:new Vector3()}))
const beams=data.beams.map(e=>({e,a:nodes[e.a],b:nodes[e.b],initial:nodes[e.a].p.distanceTo(nodes[e.b].p)}))
const bars=barsFor(beams)
assert.equal(bars.length,2)
for(const [left,right] of bars){
 const a=left[0].a,b=right[0].a
 a.p.y+=.05;b.p.y+=.05
 rollStep([[left,right]],1/720)
 assert.ok(a.v.length()<1e-9)
 b.p.y-=.05
 rollStep([[left,right]],1/720)
 assert.ok(a.v.y<0&&b.v.y>0)
 assert.ok(nodes.reduce((v,u)=>v.addScaledVector(u.v,u.n.m),new Vector3()).length()<1e-9)
 const before=a.v.clone()
 left[0].broken=true
 rollStep([[left,right]],1/720)
 assert.ok(a.v.equals(before))
}
for(const [i,h] of hubs.entries()){
 const links=data.beams.filter(b=>b.a===h.i||b.b===h.i)
 assert.equal(links.filter(b=>b.type==='Spring').length,2)
 assert.equal(links.filter(b=>b.type==='Frame').length,i<2?0:4)
}
await click('newRig')
await p.setInputFiles('#rigFile',path)
await p.waitForTimeout(250)
await click('applyRig')
await click('play');await p.waitForTimeout(1000)
assert.doesNotMatch(await p.innerText('#hud'),/unstable/i)
await click('play')
assert.deepEqual(errors,[])
console.log('Mixed axle assembly, export, reload and simulation passed')
}finally{await browser.close()}
})()
