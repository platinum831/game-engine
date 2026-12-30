const {chromium}=require('playwright'),assert=require('node:assert/strict')
async function checkImports(p,select){
 const plate={stl:"solid plate\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid plate",fbx:"; FBX 7.4.0 project file\nFBXHeaderExtension:  {\n\tFBXHeaderVersion: 1003\n\tFBXVersion: 7400\n}\nObjects:  {\n\tGeometry: 100, \"Geometry::Plate\", \"Mesh\" {\n\t\tVertices: *9 {\n\t\t\ta: 0,0,0,1,0,0,0,1,0\n\t\t}\n\t\tPolygonVertexIndex: *3 {\n\t\t\ta: 0,1,-3\n\t\t}\n\t}\n\tModel: 200, \"Model::Plate\", \"Mesh\" {\n\t\tVersion: 232\n\t}\n}\nConnections:  {\n\tC: \"OO\",100,200\n\tC: \"OO\",200,0\n}\n",obj:'v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3'}
 for(const [ext,src] of Object.entries(plate)){
  await select({name:'plate.'+ext,mimeType:'application/octet-stream',buffer:Buffer.from(src)},ext)
 }
 if(process.env.RELAY_STEP){
  if(process.env.RELAY_OCCT)await p.locator('#fWasm').setInputFiles(process.env.RELAY_OCCT)
  await select(process.env.RELAY_STEP,'step')
 }
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),mode=s=>el('#fMode').selectOption(s),fill=(k,v)=>el('#forge [name='+k+']').fill(String(v)),read=()=>el('#forge output').textContent()
 const cases=[
 async()=>{await el('#forge [name=shape]').selectOption('Cylinder');await fill('yaw',30);assert.match(await read(),/nodes/)},
 async()=>{await mode('Sketch');for(const [x,y] of [[20,100],[210,100],[100,20]])await el('#sketch15').click({position:{x,y}});assert.match(await read(),/nodes/)},
 async()=>{await mode('Tube frame');await fill('radius',.05);assert.match(await read(),/panels/)},
 async()=>{await mode('Tube frame');await fill('bend',0);const raw=await read();await fill('bend',.28);assert.notEqual(await read(),raw)},
 async()=>{await mode('Folded sheet');await fill('fold',90);await fill('gaugeMM',3);assert.match(await read(),/panels/)},
 async()=>{await mode('Extrude');await fill('bevel',0);const flat=await read();await fill('bevel',.05);assert.notEqual(await read(),flat)},
 async()=>{await mode('Boolean');const cut=await read();assert.match(cut,/nodes/);await el('#forge [name=operation]').selectOption('Weld');assert.notEqual(await read(),cut)},
 async()=>{await click('forgeAdd');await click('fabricate');await el('#fEdit').selectOption('1');await fill('width',1.5);assert.equal(await el('#fEdit').inputValue(),'1')},
 async()=>{await mode('Bolt circle');await fill('bolts',6);await fill('pcdMM',140);assert.match(await read(),/6 × 140/)},
 async()=>{await mode('Wheel');await fill('spokes',10);assert.match(await read(),/4 wheels \/ 10 spokes/)},
 async()=>{await mode('Suspension');await fill('track',2.2);await fill('wheelbase',2.9);assert.match(await read(),/2 independent axles/)},
 async()=>{await mode('Mesh');await el('#fObj').setInputFiles({name:'plate.obj',mimeType:'text/plain',buffer:Buffer.from('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3')});await p.waitForFunction(()=>!document.querySelector('#forgeAdd').disabled);assert.match(await read(),/35 nodes/)},
 async()=>{await el('#forge [name=collision]').selectOption('Convex');assert.match(await read(),/12 collision triangles/)},
 async()=>{const png=await el('#forge main canvas').screenshot();await el('#fPrint').setInputFiles({name:'front.png',mimeType:'image/png',buffer:png});await el('#fAxis').selectOption('Front');await p.waitForFunction(()=>document.querySelector('#forge main img').naturalWidth>0)},
 async()=>{await el('#fExplode').fill('65');assert.match(await read(),/exploded preview/)},
 async()=>{await fill('x',5);assert.match(await read(),/Incompatible/);await fill('x',0);assert.match(await read(),/fit check passed/)},
 async()=>{const before=await read();await fill('loadKN',25);assert.match(await read(),/axial safety factor/);assert.notEqual(await read(),before)},
 async()=>{const before=await read();await fill('hourlyUSD',100);assert.match(await read(),/material \$.*fabrication \$.*total \$/);assert.notEqual(await read(),before)},
 async()=>{await fill('width',1.45);await click('storePart');await fill('width',.55);await click('fetchPart');assert.equal(await el('#forge [name=width]').inputValue(),'1.45')},
 async()=>{await checkImports(p,async(file,type)=>{
   await el('#fObj').setInputFiles(file)
   await p.waitForFunction(type=>document.querySelector('#importNote').textContent.includes('.'+type+' · ')||document.querySelector('#forgeAdd').disabled&&document.querySelector('#forge output').textContent.includes('Error'),type)
   assert.match(await read(),/nodes/)
   await click('forgeAdd');await click('applyRig');await click('play');await p.keyboard.down('w')
   await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
   await p.keyboard.up('w');await click('play');console.log(type,'driven')
   await click('fresh');await click('openLab');await click('fabricate')
  })},
 ]
 for(const [i,test] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh');await click('openLab');const before=await el('#counts').textContent()
  await click('fabricate');await test()
  if(await el('#forgeAdd').isDisabled())throw Error(await read())
  await click('forgeAdd')
  if([9,10].includes(i)){
   const download=p.waitForEvent('download');await click('saveRig')
   const rig=JSON.parse(require('fs').readFileSync(await (await download).path()))
   assert.ok(rig.nodes.filter(n=>n.hub).every(n=>i===9?n.spokes15===10:Math.abs(n.x)===1.1))
  }else assert.notEqual(await el('#counts').textContent(),before)
  await click('applyRig');await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
  await p.keyboard.up('w');await click('play');assert.deepEqual(errors,[])
  console.log('Construction',i+1,'passed')
 }
 }finally{await browser.close()}
})()

