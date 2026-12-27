const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:.5}),errors=[]
p.setDefaultTimeout(6000)
p.on('pageerror',e=>errors.push(e.message))
p.on('dialog',d=>d.accept(d.type()==='prompt'?'Test assembly':undefined))
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
const click=id=>p.locator('#'+id).click()
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
await click('studioBtn')
await p.getByRole('button',{name:'Graphics',exact:true}).click()
const set=async(key,value)=>p.locator('[data-field='+key+']').selectOption(value)
await set('ssao','On')
await set('shafts','On')
await set('clouds','On')
await set('lens','On')
await set('lamps','On')
// settings
await click('accept')
await click('play')
await p.waitForFunction(()=>document.querySelector('[data-pass]')?.dataset.pass.includes('ssao'),null,{timeout:15000})
assert.ok((await p.locator('[data-pass]').getAttribute('data-pass')).includes('shafts'))
assert.ok((await p.locator('[data-pass]').getAttribute('data-pass')).includes('clouds'))
assert.ok((await p.locator('[data-pass]').getAttribute('data-pass')).includes('lens'))
await p.waitForFunction(()=>document.querySelector('[data-lamps="2"]'))
// verify
await click('play')
assert.deepEqual(errors,[])
console.log('Phase 7 runtime passed')
}finally{await browser.close()}
})()
