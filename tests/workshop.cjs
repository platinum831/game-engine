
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

assert.deepEqual(errors,[])
console.log('Editor checks passed')
}finally{await browser.close()}
})()
