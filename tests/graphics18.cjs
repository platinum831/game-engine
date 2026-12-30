const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:[...(process.env.RELAY_SOFTWARE?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--enable-gpu'])]})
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
 ['rays',async()=>{await wait(/WebGL rays · [1-9]/);console.log(await el('canvas[data-fx18]').evaluate(c=>{const gl=c.getContext('webgl2'),ex=gl.getExtension('WEBGL_debug_renderer_info');return ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'WebGL'}))}],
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
 ['capture',async()=>{await act('Photo mode');await wait(/Photo paused/);await act('Orbit right')
   const [photo]=await Promise.all([p.waitForEvent('download'),act('Save PNG')])
   const fs=require('fs')
   const png=fs.readFileSync(await photo.path())
   assert.equal(png.toString('ascii',1,4),'PNG')
   await p.keyboard.up('w');await p.keyboard.down('Space');await act('Resume driving');await act('Record video');await wait(/Recording/)
   const baseline=await el('canvas[data-fx18]').getAttribute('data-frames18')
   await p.waitForFunction(n=>+document.querySelector('canvas[data-fx18]').dataset.frames18>+n+6,baseline,{timeout:30000})
   await p.waitForTimeout(1400)
   const [video]=await Promise.all([p.waitForEvent('download'),act('Stop video')])
   await p.keyboard.up('Space');const bytes=fs.readFileSync(await video.path())
   console.log('Capture bytes',bytes.length);assert.ok(bytes.length>1000)
   for(const [kind,file] of [['img',png],['video',bytes]]){
    const size=await p.evaluate(([tag,data])=>new Promise((done,fail)=>{
     const m=document.createElement(tag);m.onerror=()=>fail('decode error')
     m[tag==='img'?'onload':'onloadeddata']=()=>done(m.videoWidth||m.naturalWidth)
     m.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]))
    }),[kind,file.toString('base64')])
    assert.ok(size>100)
   }
   console.log('Decoded',png.length,'PNG and',bytes.length,'video bytes')}],
 ]
 for(const [i,[names,check,prepare]] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh')
  if(i%2){await click('openLab');await click('applyRig')}else await click('truck')
  if(prepare)await prepare()
  await click('visual18')
  if(i===4)await el('#graphics18 [name=fps]').fill('144')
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
 if(!process.argv[2]||process.argv[2]==='combined'){
  await click('fresh');await click('truck');await click('terrain');await click('terrain')
  await p.getByText('+ Sphere',{exact:true}).click();await click('visual18')
  for(const e of await el('#graphics18 input[type=checkbox]').all())await e.check()
  await el('#track18 summary').click()
  await el('#track18').getByText('Add keyframe',{exact:true}).click()
  await el('#track18 input').last().fill('61')
  await click('apply18')
  const [dl]=await Promise.all([p.waitForEvent('download'),click('save')])
  const scene=JSON.parse(require('fs').readFileSync(await dl.path()))
  assert.equal(scene.graphics18.shots[4][4],61)
  scene.title='Driving graphics verification'
  scene.weather='Rain'
  await click('fresh');await el('#file').setInputFiles({name:'fx.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(scene))})
  await p.waitForFunction(()=>document.querySelector('#name').value==='Driving graphics verification')
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>document.querySelector('canvas[data-fx18]')?.dataset.fx18.split(',').length===20)
  await wait(/Shot [1-5] \/ 5/);await wait(/Glass drops [1-9]/)
  await act('Driving camera');await wait(/IOR 1.52/)
  await p.keyboard.up('w')
  const [png]=await Promise.all([p.waitForEvent('download'),act('Save PNG')])
  assert.ok(require('fs').statSync(await png.path()).size>1000)
  await click('play');assert.deepEqual(errors,[])
  console.log('All 20 effects, project save, load and wet cockpit capture passed')
 }
 }finally{await browser.close()}
})()

