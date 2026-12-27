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
await click('studioBtn')
await p.getByRole('button',{name:'World',exact:true}).click()
await p.getByText('Create flat editable terrain',{exact:true}).click()
await p.selectOption('[data-field=water]','River')
await p.fill('[data-field=flow]','4')
// options
await click('accept')
await click('play')
await p.waitForTimeout(1100)
await click('play')
assert.deepEqual(errors,[])
console.log('World editor and play mode passed')
}finally{await browser.close()}
})()
