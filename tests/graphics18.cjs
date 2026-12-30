const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:.5}),errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const el=s=>p.locator(s),click=id=>el('#'+id).click()
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1000));console.log(errors.at(-1))}})
 const wait=async re=>p.waitForFunction(s=>new RegExp(s).test(document.querySelector('#fx18')?.textContent||''),re.source,{timeout:18000})
 const act=name=>el('#fx18').getByText(name,{exact:true}).click()
 const cases=[
 ['gi',async()=>wait(/Global illumination/)],
 ['ssr',async()=>{await wait(/Screen-space reflections/)}],
 ['rays',async()=>{await wait(/WebGL rays · [1-9]/)}],
 ['taa',async()=>{await wait(/TAA · sample [2-8]/)}],
 ['dynamic',async()=>{await wait(/Render scale [5-9]\d%/)}],
 ['gpu',async()=>{await wait(/2048 particles/)}],
 ['pages',async()=>{await wait(/Resident pages [1-9]/)},async()=>{await p.getByText('+ Sphere',{exact:true}).click()}],
 ['lod',async()=>{await wait(/LOD · [1-9].* · [1-9]\d* triangles saved/)},async()=>{await p.getByText('+ Sphere',{exact:true}).click()}],
 ['pom',async()=>{await wait(/Parallax occlusion/)}],
 ['terrain',async()=>{await wait(/18432 near triangles/)},async()=>{await click('terrain');await click('terrain')}],
 ['paint',async()=>{await wait(/Physical paint · [1-9]/)}],
 ['flake paint',async()=>{await wait(/Clear coat 90% · flakes on [1-9]/)}],
 ['glass',async()=>{await wait(/IOR 1.52/);await act('Toggle cockpit');await wait(/Glass · exterior/)}],
 ['drops',async()=>{await act('Washer spray');await wait(/Glass drops [1-9]/)}],
 ['wipers drops glass',async()=>{await act('Washer spray');await wait(/Glass drops [1-9]/);await wait(/Wipers sweeping/);await act('Toggle wipers');await wait(/Wipers parking/)}],
 ['wet',async()=>{await act('Soak road');await wait(/Road film (100|9\d)%/)}],
 ['smoke',async()=>{await p.waitForFunction(()=>/\d{2,} km\/h/.test(document.querySelector('#drive14 summary').textContent));await p.keyboard.down('Space');await wait(/Tire smoke [1-9]/);await p.keyboard.up('Space')}],
 ['heat',async()=>{await wait(/Exhaust shimmer [1-9]/)}],
 ['director',async()=>{await wait(/Shot 1 \/ 4/);await act('Pause shot');await act('Next shot');await wait(/Shot 2 \/ 4/);await act('Driving camera');await wait(/Driving camera/)}],
 ]
 for(const [i,[names,check,prepare]] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh')
  if(i%2){await click('openLab');await click('applyRig')}else await click('truck')
  if(prepare)await prepare()
  await click('visual18')
  for(const key of names.split(' '))await el('#graphics18 [name='+key+']').check()
  await click('apply18');await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:20000})
  await p.waitForFunction(()=>+document.querySelector('canvas[data-fx18]')?.dataset.frames18>=4,null,{timeout:20000})
  await check()
  const colors=await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
   const canvas=document.querySelector('canvas[data-fx18]'),gl=canvas.getContext('webgl2')
   const rgba=new Uint8Array(4*canvas.width*canvas.height)
   gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
   resolve(new Set(new Uint32Array(rgba.buffer)).size)
  })))
  assert.ok(colors>10,'Empty image '+colors)
  await p.keyboard.up('w');await click('play');assert.deepEqual(errors,[])
  assert.equal(await el('#fx18').count(),0)
  console.log('Graphics',i+1,names,'passed',colors,'colors')
 }
 }finally{await browser.close()}
})()

