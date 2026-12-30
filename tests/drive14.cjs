const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const click=id=>p.locator('#'+id).click()
 const observe=async pattern=>{
  try{await p.waitForFunction(re=>new RegExp(re).test(document.querySelector('#drive14 pre')?.textContent||''),pattern.source)}
  catch(e){console.log(await p.locator('#drive14').textContent({timeout:500}));throw e}
 }
 async function drive(values,check,rig=false){
  await click('fresh')
  if(rig){await click('openLab');await click('applyRig')}
  else await click('truck')
  await p.getByText('Mechanical setup',{exact:true}).click()
  for(const [k,v] of Object.entries(values)){
   const node=p.locator('[data-machine='+k+']')
   if(await node.evaluate(e=>e.tagName==='SELECT'))await node.selectOption(String(v))
   else await node.fill(String(v))
  }
  await p.getByText('Apply mechanics',{exact:true}).click()
  await click('play')
  await p.locator('#drive14 summary').click()
  await p.keyboard.down('w')
  try{await check()}finally{await p.keyboard.up('w')}
  await click('play')
  assert.equal(await p.locator('#drive14').count(),0)
  assert.deepEqual(errors,[])
 }
 const cases=[
 async()=>{for(const rig of [false,true])await drive({cylinders:6},async()=>{await observe(/6 (power|return)/);await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary').textContent))},rig)},
 async()=>{await drive({rod:0},()=>observe(/Combustion 75.0%[\s\S]*Rods intact 3\/4/))},
 async()=>{await drive({temperature:139,piston:85},()=>observe(/Piston 1 (8[0-4]|7\d)%/))},
 async()=>{await drive({temperature:158},()=>observe(/Combustion [0-6]\d\.\d%[\s\S]*Head gasket blown/))},
 async()=>{for(const timing of ['Belt','Chain'])await drive({timing,timingLife:0},()=>observe(new RegExp('Combustion 0.0%[\\s\\S]*'+timing+' snapped')))},
 async()=>{await drive({rings:50},()=>observe(/Combustion 50.0%[\s\S]*Compression bar · 6.0 \/ 6.0/),true)},
 async()=>{await drive({radiator:100,litres:2},()=>observe(/Coolant 1\.\d+ L.*radiator leak/))},
 async()=>{await drive({tankDent:100},()=>observe(/Fuel 29\.\d+ \/ 30.0 L · leaking/))},
 async()=>{await drive({filter:50},()=>observe(/Combustion 50.0%[\s\S]*Fuel rail 1.50 bar/))},
 async()=>{await drive({alternator:'Failed'},()=>observe(/Battery 44\.\d+ Ah · 12.6 V · discharging/));await drive({},()=>observe(/14.0 V · charging/))},
 async()=>{await drive({wirepump:'Open'},()=>observe(/Combustion 0.0%[\s\S]*Fuel rail 0.00 bar[\s\S]*Open circuits · pump/))},
 async()=>{await drive({fusepump:4},async()=>{await observe(/pump BLOWN/);await p.getByText('Replace fuses',{exact:true}).click();await observe(/pump 10 A/)})},
 async()=>{await drive({ignition:'Off'},async()=>{await observe(/Ignition · stopped/);await p.getByText('Start engine',{exact:true}).click();await observe(/Ignition · running/);await p.getByText('Stop engine',{exact:true}).click();await observe(/Combustion 0.0%[\s\S]*Ignition · stopped/)})},
 async()=>{await drive({low:60,mid:60,high:60},()=>observe(/Combustion 60.0%[\s\S]*ECU 60%/));await drive({limit:800},()=>observe(/Combustion 0.0%[\s\S]*ECU 0%/))},
 async()=>{await drive({hydraulic:0},async()=>{await observe(/Auto 1 · clutch pack 0%/);await p.waitForTimeout(600);assert.match(await p.locator('#drive14 summary').innerText(),/· 0 km\/h/)})},
 async()=>{await drive({stall:2},()=>observe(/Converter slip [6-9]?\d+% · ×[12]\./))},
 async()=>{await drive({transfer:'4L'},()=>observe(/Transfer 4L · reduction ×2.50/));await drive({transfer:'2H'},()=>observe(/Transfer 2H · reduction ×1.00/),true)},
 async()=>{for(const rig of [false,true])await drive({portalType:'Portal'},async()=>{await observe(/Hub ×1.6 · lift 100 mm/);await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary').textContent))},rig)},
 async()=>{for(const mode of ['EV','Hybrid'])await drive({mode},async()=>{await observe(/motor 250 Nm · 19\./);await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary').textContent))},mode==='Hybrid')},
 async()=>{await drive({mode:'EV'},async()=>{await p.waitForFunction(()=>parseInt(document.querySelector('#drive14 summary').textContent.split(' · ').at(-1))>=10);await p.keyboard.up('w');await p.keyboard.down('Space');await observe(/recovered (?!0\.000)\d+\.\d+ Wh/);await p.keyboard.up('Space')})},
 async()=>{await drive({odometer:5000,interval:500,since:500,filter:40},async()=>{await observe(/SERVICE DUE/);await p.keyboard.up('w');await p.keyboard.down('Space');await p.waitForFunction(()=>/[ ·]0 km\/h/.test(document.querySelector('#drive14 summary').textContent));await p.getByText('Service vehicle',{exact:true}).click();await observe(/Fuel rail 3.00 bar[\s\S]*service in 500.0 km/);await p.keyboard.up('Space')})},
 // cases
 ]
 for(let i=0;i<cases.length;i++)if(!process.argv[2]||Number(process.argv[2])===i+1){await cases[i]();console.log('Drive check',i+1,'passed')}
 }finally{await browser.close()}
})()
