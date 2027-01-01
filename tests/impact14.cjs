const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:950}}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 await p.click('#fresh');await p.click('#truck')
 await p.getByText('Mechanical setup',{exact:true}).click()
 await p.fill('[data-machine=cylinders]','8')
 await p.getByText('Apply mechanics',{exact:true}).click()
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
 const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
 // Isolate scripted steering from any connected gamepad or wheel.
 data.pad='Keyboard'
 const truck=data.objects.find(o=>o.role==='Player')
 assert.equal(truck.mechanics.cylinders,8)
 truck.p=[0,1.2,0];truck.r=[0,0,0];truck.damageMode='Soft';truck.force=14000
 const ground=data.objects[0]
 ground.s=[90,1,160]
 const wall={...ground,p:[0,2,-26],s:[20,4,1],name:'Wall'}
 data.objects=[ground,truck,wall]
 for(const key of ['w','s']){
  wall.p[2]=key==='w'?-26:26
  data.title='Impact '+key
  await p.setInputFiles('#file',{name:'trial.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await p.waitForFunction(title=>document.querySelector('#name').value===title,data.title)
  await p.click('#play');await p.keyboard.down(key)
  try{
   await p.waitForFunction(k=>{const text=document.querySelector('#drive14 pre')?.textContent||''
    return text.includes('8 ')&&(k==='w'?text.includes('radiator leak'):text.includes(' · leaking'))
   },key)
  }catch(e){console.log(await p.locator('#drive14').textContent(),errors);throw e}
  await p.keyboard.up(key);await p.click('#play')
 }
 assert.deepEqual(errors,[])
 console.log('Saved setup, front radiator crash and rear tank crash passed')
 }finally{await b.close()}
})()
