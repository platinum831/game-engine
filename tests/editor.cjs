const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
p.setDefaultTimeout(6000)
p.on('pageerror',e=>errors.push(e.message))
p.on('dialog',d=>d.accept())
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
const click=id=>p.locator('#'+id).click()
await click('fresh')
await p.evaluate(()=>{
const n=document.getElementById('name')
for(let i=0;i<81;i++){n.value='Version '+i;n.dispatchEvent(new Event('change'))}
for(let i=0;i<81;i++)document.getElementById('undo').click()
if(n.value!=='Untitled')throw Error(n.value)
for(let i=0;i<81;i++)document.getElementById('redo').click()
if(n.value!=='Version 80')throw Error(n.value)
})
await click('projects')
assert.equal(await p.locator('#templates button').count(),4)
await click('saveCopy')
await p.locator('#records button').first().waitFor()
await p.reload()
await click('projects')
await p.locator('#records button').first().click()
assert.equal(await p.inputValue('#name'),'Version 80')
await p.fill('#name','Saved automatically')
await p.locator('#name').blur()
await p.waitForFunction(()=>document.getElementById('saveState').textContent.startsWith('Autosaved'))
await click('projects')
await p.locator('#records .row').filter({hasText:'Saved automatically'}).getByText('Open').click()
assert.equal(await p.inputValue('#name'),'Saved automatically')

assert.deepEqual(errors,[])
console.log('Editor checks passed')
}finally{await browser.close()}
})()
