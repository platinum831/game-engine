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
async function materials(){
 await click('studioBtn')
 await p.getByRole('button',{name:'Materials',exact:true}).click()
}
await materials()
await click('sampleShape')
assert.equal(await p.innerText('#sampleShape'),'Show sphere')
await p.fill('#lightAngle','-60')
await p.waitForFunction(()=>document.querySelector('#surfacePreview').parentElement.dataset.state.startsWith('-60,'))
const png=await p.evaluate(()=>document.createElement('canvas').toDataURL())
for(const key of ['normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap']){
 await p.setInputFiles('[data-map='+key+']',{name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png.split(',')[1],'base64')})
 await p.waitForFunction(k=>document.querySelector('[data-map='+k+']').files.length===0,key)
}
await p.fill('[data-field=normalStrength]','1.6')
await p.selectOption('[data-field=reflections]','Live')
await click('accept')
await p.waitForFunction(()=>Number(document.querySelector('[data-reflection-frames]')?.dataset.reflectionFrames)>=2)
await p.waitForTimeout(350)
const [file]=await Promise.all([p.waitForEvent('download'),click('save')])
const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
const o=data.objects.find(o=>o.normalMap)
assert.equal(o.reflections,'Live')
assert.equal(o.normalStrength,1.6)
assert.ok(o.metalnessMap&&o.aoMap&&o.emissiveMap&&o.roughnessMap)
await materials()
await p.getByText('Remove Normal',{exact:true}).click()
await click('accept')
assert.deepEqual(errors,[])
console.log('Material slots, settings, removal and project export passed')
}finally{await browser.close()}
})()
