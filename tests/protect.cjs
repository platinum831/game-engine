const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1650,height:900}})
 p.setDefaultTimeout(12000)
 p.on('dialog',d=>d.accept())
 p.on('pageerror',e=>console.error(e.message.slice(0,120)))
 await p.goto(pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await p.click('#fresh');await p.fill('#name','PrivateBlueprint42');await p.click('#protectedExport')
 const password='sample-☃-pass-991'
 for(const input of await p.locator('dialog[open] input').all())await input.fill(password)
 const [file]=await Promise.all([p.waitForEvent('download'),p.getByText('Encrypt and download').click()])
 const source=fs.readFileSync(await file.path(),'utf8')
 assert.ok(!source.includes(password)&&!source.includes('PrivateBlueprint42'))
 const open=async (s,pass)=>{
  fs.writeFileSync('../locked-test.html',s)
  await p.goto(pathToFileURL(require('path').resolve('../locked-test.html')).href)
  await p.fill('input[type=password]',pass);await p.click('button')
 }
 await open(source,'incorrect');await p.getByText('Wrong password',{exact:false}).waitFor()
 await open(source.replace(/(const payload=")(.)/,(_,a,b)=>a+(b==='A'?'B':'A')),password)
 await p.getByText('Wrong password',{exact:false}).waitFor()
 await open(source,password);await p.waitForFunction(()=>document.title==='PrivateBlueprint42'&&document.querySelector('canvas'))
 console.log('Protected export, rejection, tampering and game launch passed')
 }finally{await browser.close()}
})()
