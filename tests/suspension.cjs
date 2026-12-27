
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
for(const layout of ['Independent','Solid axle','Double wishbone','MacPherson strut','Four-link']){
 await click('axleRig')
 await p.selectOption('#axleLayout',layout)
 if(layout==='Four-link')await p.selectOption('#springKind','Air')
 if(layout==='Solid axle')await p.selectOption('#springKind','Leaf')
 await p.fill('[data-axle=bar]','12000')
 await p.getByText('Insert axle',{exact:true}).click()
}
const {tireRate,tireAir}=await import('../src/suspension.mjs')
const leak={heat:24,wear:0,punctured:true}
tireAir(leak,32,1)
assert.ok(leak.pressure<32&&leak.pressure>20&&!leak.flat)
const fine={heat:24,wear:0,punctured:true}
for(let i=0;i<720;i++)tireAir(fine,32,1/720)
assert.ok(Math.abs(fine.pressure-leak.pressure)<1e-8)
tireAir(leak,32,15)
assert.equal(leak.failure,'Flat')
for(const tire of [{heat:176,wear:0},{heat:24,wear:1}]){
 tireAir(tire,32,.001)
 assert.ok(tire.flat&&tire.pressure===0&&tire.failure==='Blowout')
}
assert.equal(tireRate({},1,1),175000)
assert.ok(tireRate({sidewall:90000},1,1)>tireRate({sidewall:30000},1,1))
await p.selectOption('#labList','nodes:8')
await p.fill('[data-rig=bump]','0.12');await p.keyboard.press('Tab')
await p.fill('[data-rig=sidewall]','90000')
await p.keyboard.press('Tab')
await p.getByText('Design tread',{exact:true}).click()
await p.getByLabel('Block 0 0',{exact:true}).click()
await p.getByText('Apply tread',{exact:true}).click()
await click('suspLab')
await p.locator('[data-tune=caster]').first().fill('6')
await p.getByText('Apply settings',{exact:true}).click()
await click('tireLab')
await p.locator('[data-tune=psi]').first().fill('38')
await p.getByText('Apply settings',{exact:true}).click()
const [saved]=await Promise.all([p.waitForEvent('download'),click('saveRig')])
const path=await saved.path(),data=JSON.parse(require('fs').readFileSync(path,'utf8'))
const hubs=data.nodes.map((n,i)=>({...n,i})).filter(n=>n.hub)
assert.equal(hubs[0].sidewall,90000)
assert.equal(data.beams.filter(b=>b.springKind==='Leaf').length,4)
assert.equal(data.beams.filter(b=>b.springKind==='Air').length,4)
assert.equal(hubs[0].bump,.12);assert.equal(hubs[1].bump,.2)
assert.equal(hubs[0].pattern,'657575757575')
assert.equal(hubs[0].caster,6)
assert.equal(hubs[0].psi,38)
assert.equal(hubs.length,10)
assert.equal(hubs.filter(n=>n.bar===12000).length,5)
const {barsFor,rollStep}=await import('../src/suspension.mjs')
const {Vector3}=await import('../src/package/build/three.module.js')
const nodes=data.nodes.map(n=>({n,w:1/n.m,p:new Vector3(n.x,n.y,n.z),v:new Vector3()}))
const beams=data.beams.map(e=>({e,a:nodes[e.a],b:nodes[e.b],initial:nodes[e.a].p.distanceTo(nodes[e.b].p)}))
const bars=barsFor(beams)
assert.equal(bars.length,5)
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
 assert.equal(links.filter(b=>b.type==='Spring').length,i>=6&&i<8?1:2)
 assert.equal(links.filter(b=>b.type==='Frame').length,i<2?0:i<4?4:i<6?1:i<8?0:6)
}
const {wheelTilt}=await import('../src/suspension.mjs')
const body={up:new Vector3(0,1,0),side:new Vector3(1,0,0)}
for(const h of hubs.slice(4,6)){
 const upright=beams.find(b=>b.e.upright&&b.a===nodes[h.i])
 assert.equal(beams.filter(b=>b.a===upright.b&&b.e.type==='Arm').length,2)
 assert.equal(beams.filter(b=>b.a===upright.a&&b.e.type==='Arm').length,2)
 const axis=upright.b.p.clone().sub(upright.a.p)
 assert.ok(Math.abs(wheelTilt(axis,body))<1e-9)
 axis.x+=.02
 assert.ok(wheelTilt(axis,body)<0)
}
for(const h of hubs.slice(6,8)){
 const strut=beams.find(b=>b.e.upright&&b.a===nodes[h.i])
 assert.equal(strut.e.k,33000)
 assert.equal(strut.e.c,2950)
 assert.equal(beams.filter(b=>b.a===strut.b).length,4)
 const axis=new Vector3().subVectors(strut.b.n,strut.a.n)
 assert.ok(Math.abs(wheelTilt(axis,body)-strut.e.staticTilt)<1e-8)
 axis.y-=.1
 assert.ok(Math.abs(wheelTilt(axis,body)-strut.e.staticTilt)>.01)
}
const four=beams.filter(b=>b.e.type==='Arm'&&b.a.n.axle===hubs[8].axle)
assert.equal(four.length,4)
assert.equal(new Set(four.map(b=>b.a)).size,4)
assert.equal(new Set(four.map(b=>b.b)).size,4)
assert.equal(four.filter(b=>b.a.n.hub).length,2)
for(const link of four)assert.ok(link.b.n.z<link.a.n.z)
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
