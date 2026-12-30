const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),url=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.5}),errors=[]
 p.setDefaultTimeout(12000)
 p.on('dialog',d=>d.accept())
 p.on('console',m=>{if(m.type()==='error'&&/Shader Error|VALIDATE_STATUS/.test(m.text()))errors.push(m.text().slice(0,400))})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),tab=name=>el('#dev20 nav').getByText(name,{exact:true}).click()
 const drive=async()=>{
  if(await el('#dev20').count())await click('dismiss20')
  await click('play');await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})
 }
 const status=async s=>p.waitForFunction(s=>document.querySelector('#dev20 output')?.textContent.includes(s),s)
 const cases=[]
cases.push(async()=>{await el('#source20').fill('if then');await click('check20');await status('near');await el('#source20').fill('message="RPM "..rpm');await click('write20');await status('Script saved');await drive();await el('#lua20').filter({hasText:'RPM'}).waitFor()})
cases.push(async()=>{await tab('API');await el('#lookup20').fill('deform');assert.match(await el('#dev20 pre').textContent(),/radius/);await click('example20');await click('write20');await drive();await el('#lua20').filter({hasText:'Rev counter'}).waitFor()})
cases.push(async()=>{await tab('Plugin SDK');await click('install20');await status('Installed');await drive();await el('#lua20').filter({hasText:'Drive assist'}).waitFor()})
cases.push(async()=>{await tab('Windows');await click('float20');await el('.floating20').waitFor();await click('keep20');await drive();await p.waitForFunction(()=>/rpm  [1-9]/.test(document.querySelector('.floating20').textContent))})
cases.push(async()=>{await el('#source20').fill('message="before"');await click('write20');await drive();await el('#lua20').filter({hasText:'before'}).waitFor();await click('reload20');await el('dialog[open] textarea').fill('message="after"');await click('swap20');await el('#lua20').filter({hasText:'after'}).waitFor()})
cases.push(async()=>{await tab('Shader graph');await click('addNode');await click('compile20');await status('Applied 3');await drive();await p.waitForFunction(()=>document.body.dataset.shader20==='compiled')})
cases.push(async()=>{await tab('Material graph');await el('#ends20 select').first().selectOption('0');await click('compile20');await drive();await p.waitForFunction(()=>parseFloat(document.body.dataset.material20)>0)})
cases.push(async()=>{await tab('State machine');await click('applyConfig');await status('Saved');await drive();await p.waitForFunction(()=>/^Raised 0\.[1-9]/.test(document.body.dataset.wing20))})
cases.push(async()=>{await tab('IK');await click('applyConfig');await drive();await p.waitForFunction(()=>document.body.dataset.ik20==='0.00000')})
cases.push(async()=>{await tab('Skeleton');await click('boneAdd');await click('saveBones');await status('Saved 3');await drive();await p.waitForFunction(()=>/^3 0\.[1-9]/.test(document.body.dataset.bones20))})
cases.push(async()=>{await tab('Motion capture');await el('#bvh20').setInputFiles({name:'swing.bvh',mimeType:'text/plain',buffer:Buffer.from('HIERARCHY ROOT Base { OFFSET 0 0 0 CHANNELS 1 Zrotation End Site { OFFSET 0 70 0 } } MOTION Frames: 2 Frame Time: 0.25 0 45')});await status('2 frames');await drive();await p.waitForFunction(()=>+document.body.dataset.bvh20>.7)})
cases.push(async()=>{await tab('Git');await el('#msg20').fill('Track Ω');const event=p.waitForEvent('download');await click('git20');const input=fs.readFileSync(await (await event).path()),dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay-git-'));const git=(args,bytes)=>require('child_process').execFileSync('git',args,{cwd:dir,input:bytes,maxBuffer:20000000});git(['init','-q']);git(['fast-import','--quiet'],input);const branch=input.toString().split('\n')[0].split(' ')[1];assert.equal(git(['log','-1','--format=%s',branch]).toString().trim(),'Track Ω');const buffer=git(['show',branch+':project.json']);await el('#checkout20').setInputFiles({name:'revision.json',mimeType:'application/json',buffer});await el('#dev20').waitFor({state:'detached'});await drive()})
cases.push(async()=>{await el('#source20').fill('message="Version one"');await click('write20');await tab('History');await click('snapshot20');await status('Version saved');await tab('Code');await el('#source20').fill('message="Version two"');await click('write20');await tab('History');await el('#versions20').getByText('Restore',{exact:true}).first().click();await el('#dev20').waitFor({state:'detached'});await drive();await el('#lua20').filter({hasText:'Version one'}).waitFor()})
cases.push(async()=>{await tab('History');await click('snapshot20');await status('Version saved');await tab('Code');await el('#source20').fill('message="Changed scene"');await click('write20');await tab('History');await el('#versions20').getByText('Compare',{exact:true}).click();assert.match(await el('#versions20 pre').textContent(),/objects.0.script/);await drive();await el('#lua20').filter({hasText:'Changed scene'}).waitFor()})
cases.push(async()=>{await tab('Dependencies');await el('#filter20').fill('vehicle rig');await el('#dev20 summary').first().click();assert.match(await el('#dev20 pre').first().textContent(),/Ridgeback/);await drive()})
cases.push(async()=>{await tab('Asset check');await el('#scanFile').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({objects:[{name:'door',rig:{binding:{}},tex:'gone.png'}]}))});await status('2 asset errors');await click('scan20');await status('0 asset errors');await drive()})
cases.push(async()=>{await click('dismiss20');const dl=p.waitForEvent('download');await click('save');const old=JSON.parse(fs.readFileSync(await (await dl).path()));delete old.relaySchema;delete old.speed;old.title='Old range';old.objects[0].position=old.objects[0].p;delete old.objects[0].p;old.objects[0].lua='message="Migrated"';await el('#file').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});await p.waitForFunction(()=>document.querySelector('#name').value==='Old range');await click('tools20');await tab('Migration');assert.match(await el('#dev20 main').textContent(),/schema 2/);await drive();await el('#lua20').filter({hasText:'Migrated'}).waitFor()})
cases.push(async()=>{await tab('Build profiles');await click('use20');await status('Active Release');await click('dismiss20');const event=p.waitForEvent('download');await click('export');const file=await event,dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay-export-')),target=require('path').join(dir,'game.html');await file.saveAs(target);await p.goto(url.pathToFileURL(target).href);await p.waitForFunction(()=>document.querySelector('canvas[data-quality="Economy"]'));await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})})
cases.push(async()=>{await tab('Game tests');await click('test20');await el('#results20').filter({hasText:'PASS'}).waitFor({timeout:25000});await click('play');await click('tools20');await tab('Game tests');await el('#course20').fill('[{"seconds":0.1,"keys":[],"metric":"speed","min":9999}]');await click('test20');await el('#results20').filter({hasText:'FAIL'}).waitFor()})
cases.push(async()=>{await tab('Loading screen');await el('#load20title').fill('Ridgeback Rally');await el('#load20label').fill('Start engine');await el('#dev20').getByText('Save screen',{exact:true}).click();await status('Screen saved');await click('dismiss20');const event=p.waitForEvent('download');await click('export');const file=await event,dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay-export-')),target=require('path').join(dir,'game.html');await file.saveAs(target);await p.goto(url.pathToFileURL(target).href);await el('#loading20 h1').filter({hasText:'Ridgeback Rally'}).waitFor();await el('#loading20 button').filter({hasText:'Start engine'}).click();await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})})
// cases
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(url.pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19');await click('tools20')
  await test()
  await p.keyboard.up('w');assert.deepEqual(errors,[])
  console.log('Developer tools',i+1,'passed')
  await p.goto('about:blank')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
  await p.goto(url.pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19');await click('tools20')
  await tab('Plugin SDK');await click('install20')
  await tab('Windows');await click('keep20')
  for(const name of ['Shader graph','Material graph']){await tab(name);await click('compile20')}
  for(const name of ['State machine','IK']){await tab(name);await click('applyConfig')}
  await tab('Skeleton');await click('saveBones')
  await tab('Loading screen');await el('#load20title').fill('Relay · Workshop drive');await el('#dev20').getByText('Save screen',{exact:true}).click()
  await click('dismiss20')
  const event=p.waitForEvent('download');await click('save')
  const buffer=fs.readFileSync(await (await event).path())
  if(process.env.RELAY_WORKSHOP)fs.writeFileSync(process.env.RELAY_WORKSHOP,buffer)
  await click('fresh');await el('#file').setInputFiles({name:'workshop.json',mimeType:'application/json',buffer})
  await p.waitForFunction(()=>document.querySelector('#name').value==='Runtime test range')
  await drive()
  await p.waitForFunction(()=>{const d=document.body.dataset;return d.shader20&&d.material20&&d.ik20&&d.bones20&&d.wing20?.startsWith('Raised')})
  await el('.floating20').waitFor()
  await el('#lua20').filter({hasText:'Drive assist'}).waitFor()
  await p.keyboard.up('w');await click('play')
  assert.equal(await el('.floating20').count(),0)
  assert.deepEqual(errors,[])
  console.log('Combined editor save, reload, driving and cleanup passed')
 }
 }finally{await browser.close()}
})()
