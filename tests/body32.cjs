const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1550,height:950},deviceScaleFactor:.55}),errors=[]
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 const el=id=>p.locator('#'+id),click=id=>el(id).click()
 const wait=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live32 div')?.textContent),re.source)}catch(e){console.log(await el('live32').innerText({timeout:750}));throw e}}
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const download=async id=>{const ev=p.waitForEvent('download');await click(id);return fs.readFileSync(await(await ev).path())}
 const cases=[]
 cases.push(async()=>{await wait(/Volume cells [1-9]\d* · peak strain (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Spine nodes [1-9]\d* · internal beams [1-9]/)})
cases.push(async()=>{await wait(/Spot seams [1-9]\d* · peak load [1-9]/)})
cases.push(async()=>{await wait(/Weld damage (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Minimum gauge 0\./)})
cases.push(async()=>{await wait(/Steel · grain adjusted [1-9]/)})
cases.push(async()=>{await wait(/Sheet hinges [1-9]\d* · set [1-9]/)})
cases.push(async()=>{await wait(/Weak zone · [1-9]/)})
cases.push(async()=>{await wait(/Torsion spans [1-9]\d* · peak (?:[1-9]|0\.\d*[1-9])/)})
cases.push(async()=>{await wait(/Ladder frame · [1-9]/)})
cases.push(async()=>{await wait(/Unibody load paths [1-9]/)})
cases.push(async()=>{await wait(/Surface anchors 3 · displacement [1-9]/)})
cases.push(async()=>{await wait(/Deforming GLB parts 1/);await wait(/Surface anchors 3 · displacement [1-9]/)})
cases.push(async()=>{await wait(/Panel checks [1-9]/)})
cases.push(async()=>{await wait(/Scarred nodes [1-9]/);await click('saveBody32');await wait(/Damage saved/);await click('play');const project=JSON.parse(await download('save'));assert(project.objects[0].damage32.marks.some(x=>x>0));await click('play');await wait(/Damage restored/)})
cases.push(async()=>{await click('play');await click('play');await wait(/Steps \d{4,}/);await click('pull32');await wait(/Straightened halfway/);await p.waitForTimeout(1100);await click('restore32');await wait(/Structure repaired/);await wait(/broken 0/)})
cases.push(async()=>{await wait(/Maximum section loss [1-9]/)})
cases.push(async()=>{await wait(/Component pairs [1-9]/)})
cases.push(async()=>{await click('press32');await wait(/Press travel [1-9]\d{2,} mm · peak [1-9]/);await click('press32')})
cases.push(async()=>{await wait(/Peak elastic energy [1-9]/)})
// cases
 for(const [i,test] of cases.entries()){
 if(process.argv[2]&&+process.argv[2]!==i+1)continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 if(i===11||i===12){
 const tri=new Float32Array([0,0,0,1,0,0,0,1,0])
 const meta=JSON.stringify({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',max:[1,1,0],min:[0,0,0]}],buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}]})
const json=Buffer.from(meta.padEnd(Math.ceil(meta.length/4)*4))
const words=(...n)=>Buffer.from(new Uint32Array(n).buffer)
const buffer=Buffer.concat([words(0x46546c67,2,64+json.length,json.length,0x4e4f534a),json,words(36,0x004e4942),Buffer.from(tri.buffer)])
 const scene=JSON.parse(await download('save'))
 scene.title='GLB body'
 scene.objects[0].rig.binding={name:'fixture.glb',src:'data:model/gltf-binary;base64,'+buffer.toString('base64'),size:1,offset:[0,.8,-1.85],yaw:0,count:4,replace:false}
 await el('file').setInputFiles({name:'shell.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(scene))})
 await p.waitForFunction(()=>document.querySelector('#name').value==='GLB body')
 }
 // import fixture
 await click('bodyBtn32');await p.locator('#body32 input[type=checkbox]').nth(i).check()
 await click('apply32');await click('play')
 await wait(/Steps \d{3,} · broken 0/);await drive();await click('pulse32')
 await test()
 await click('play');assert.deepEqual(errors,[]);console.log('Body',i+1,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 await click('bodyBtn32')
 const all=p.locator('#body32 input[type=checkbox]');assert.equal(await all.count(),20)
 for(const b of await all.all())await b.check()
 await p.screenshot({path:'../Body32.png'})
 await click('apply32')
 const scene=JSON.parse(await download('save'))
 assert.equal(Object.values(scene.body32).filter(t=>t===true).length,20)
 await click('play');await wait(/Steps \d{3,} · broken 0/);await drive()
 await p.screenshot({path:'../Drive32.png'})
 assert(!/NaN|Infinity/.test(await el('live32').innerText()))
 await click('play');await click('publishButton24')
 await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
 const bytes=await download('windows24')
 const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
 fs.writeFileSync('../Game32.zip',bytes)
 scene.objects[0].launch=60;scene.objects[1].p=[0,.16,1];scene.title='Impact 32'
 await p.keyboard.press('Escape')
 await el('file').setInputFiles({name:'crash.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(scene))})
 await p.waitForFunction(()=>document.querySelector('#name').value==='Impact 32')
 await click('play')
 await p.waitForFunction(()=>document.querySelector('#carsNow').textContent.trim().split('\n').filter(l=>/[1-9]\d*% strain|[1-9]\d* broken/.test(l)).length>=2)
 console.log(await el('carsNow').textContent());await p.screenshot({path:'../Impact32.png'})
 const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay32-')),'Game.html')
 fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
 await p.goto(require('url').pathToFileURL(file).href);await drive();await wait(/Volume cells [1-9]/)
 assert.deepEqual(errors,[]);console.log('All options, impact and standalone drive passed')
 }
 }finally{await browser.close()}
})()
