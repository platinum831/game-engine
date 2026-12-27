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
// tools
await click('accept')
const [file]=await Promise.all([p.waitForEvent('download'),click('save')])
const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
assert.ok(data.objects.some(o=>o.road))
assert.ok(Object.keys(data.paintTiles).length)
assert.ok(data.land[32]>5)
await click('play')
await p.waitForTimeout(450)
await click('play')
assert.deepEqual(errors,[])
console.log('Build, project export and play passed')
}finally{await browser.close()}
})()
