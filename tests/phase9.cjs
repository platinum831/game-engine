const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
p.setDefaultTimeout(6000)
p.on('pageerror',e=>errors.push(e.message))
p.on('dialog',d=>d.accept(d.type()==='prompt'?'Test assembly':undefined))
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
const click=id=>p.locator('#'+id).click()
await click('fresh')
await click('studioBtn')
await p.getByRole('button',{name:'Build',exact:true}).click()
const draw=async(mode,points)=>{
 await p.selectOption('#worldTool',mode)
 for(const [x,y] of points)await p.locator('#siteMap').click({position:{x,y}})
 await click('placeSite')
}
await draw('Road',[[30,30],[120,100],[200,60]])
await draw('Texture brush',[[65,75]])
const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.getContext('2d').fillStyle='#888';c.getContext('2d').fillRect(0,0,300,150);return c.toDataURL().split(',')[1]})
await p.setInputFiles('#map9',{name:'hill.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
await p.waitForFunction(()=>document.querySelector('#siteReport').textContent.startsWith('Imported'))
for(const name of ['Explosive barrel','Brick wall','Concrete','Glass','Guardrail','Timber','Fence','Forest brush','Burning pile'])await draw(name,[[100,100]])
await click('accept')
const [file]=await Promise.all([p.waitForEvent('download'),click('save')])
const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
assert.ok(data.objects.some(o=>o.road))
assert.ok(Object.keys(data.paintTiles).length)
assert.ok(data.land[32]>5)
await click('play')
await p.waitForTimeout(450)
await click('play')
data.title='Damage trial'
data.objects=data.objects.filter(o=>!o.kind||['Brick','Concrete','Explosive','Guardrail'].includes(o.kind))
for(const o of data.objects){
 if(o.kind==='Explosive'){o.p=[17,6,17];o.rules=[{event:'Start',action:'Destroy'}]}
 if(o.kind==='Concrete')o.p=[21,6,17]
 if(o.kind==='Guardrail')o.p=[17,6,20]
 if(o.kind==='Brick')o.p=[16,6,17]
}
const loadProject=async d=>{
 await p.setInputFiles('#file',{name:'world.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))})
 await p.waitForFunction(t=>document.querySelector('#name').value===t,d.title)
}
await loadProject(data)
await click('play')
await p.waitForTimeout(1200)
const [saved]=await Promise.all([p.waitForEvent('download'),click('damageSave')])
const result=JSON.parse(require('fs').readFileSync(await saved.path(),'utf8'))
assert.ok(!result.objects.some(o=>['Explosive','Brick'].includes(o.kind)))
assert.ok(result.objects.find(o=>o.kind==='Concrete').remainingHP>0)
assert.ok(result.objects.find(o=>o.kind==='Guardrail').dent)
result.title='Restored'
await loadProject(result)
await click('play');await p.waitForTimeout(500);await click('play')
assert.deepEqual(errors,[])
console.log('Build, project export and play passed')
}finally{await browser.close()}
})()
