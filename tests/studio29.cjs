const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const el=id=>p.locator('#'+id),click=id=>el(id).click(),fill=(id,s)=>el(id).fill(s)
 const download=async id=>{const event=p.waitForEvent('download');await click(id);return fs.readFileSync(await (await event).path())}
 const check=async re=>{try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#dev29 div')?.textContent),re.source)}
 catch(e){console.log(await el('dev29').innerText({timeout:800}));throw e}}
 const play=async()=>{await click('apply29');await click('play');await el('dev29').waitFor()}
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const cases=[]
cases.push(async()=>{await fill('source29',(await el('source29').inputValue()).replace('Ready','Green flag'))
 const cs=await download('cs29');assert.match(cs.toString(),/Green flag/);fs.writeFileSync('../Drive29.cs',cs)
 await play();await check(/Green flag/);await drive()})
cases.push(async()=>{await fill('source29','output.m');await el('source29').press('Tab');assert.equal(await el('source29').inputValue(),'output.message')
 await fill('source29','output.message = "Complete";');await play();await check(/Complete/);await drive()})
cases.push(async()=>{await fill('source29',(await el('source29').inputValue())+'\n// @drive speed > 0.2 => Grip 1.1')
 await fill('line29','4,7');await play();await check(/Break line 4 · t /);await click('step29');await check(/Stepped/);await click('resume29');await p.keyboard.down('w');await check(/Break line 7 · Grip/);await click('resume29');await p.keyboard.up('w');await drive()})
cases.push(async()=>{const src=await el('source29').inputValue();await fill('source29',src.replace('"Ready";','"Ready"'));assert.match(await el('errors29').innerText(),/Line 4 · Expected/);await fill('source29',src);assert.match(await el('errors29').innerText(),/passed/);assert.ok(await p.locator('#syntax29 span').count()>5);await play();await drive()})
cases.push(async()=>{await play();await check(/Ready/);await p.click('#editLive29 summary');await fill('liveSource29','output.message = "Lap two";');await click('reload29');await check(/Lap two/);await fill('liveSource29','output.message = "bad"');await click('reload29');await check(/Rejected/);await check(/Lap two/);await drive()})
cases.push(async()=>{await click('effect29');await click('condition29');await p.fill('#to29 input','Driving now');await play();await drive();await check(/Driving now/)})
cases.push(async()=>{await click('example29');await play();await check(/Throttle 0.75/);await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))})
cases.push(async()=>{await click('physicsRule29');await play();await drive();await check(/Torque ×1.2 · grip ×1.1 · 500 N/)})
cases.push(async()=>{await click('create29');await play();await check(/Mods · my-tune/);await check(/Torque ×1.15/);await drive()})
cases.push(async()=>{await click('create29');const data=await download('save_my-tune');await click('remove_my-tune')
 await el('modFile29').setInputFiles({name:'tune.json',mimeType:'application/json',buffer:data})
 await click('toggle_my-tune');await play();await check(/Mods · none/);await drive()})
cases.push(async()=>{await el('toggle_vehicle-1').waitFor();await play();await check(/Rig · Coupe 29/);await drive()})
cases.push(async()=>{await el('toggle_map-1').waitFor();await play();await check(/Map · Imported pass/);await drive()})
cases.push(async()=>{await fill('requires29','base');await click('create29');await click('apply29')
 await p.locator('#studio29 output').filter({hasText:'needs base'}).waitFor()
 await fill('requires29','');await fill('modId29','base');await click('create29')
 await play();await check(/Mods · base, my-tune/);await drive()})
cases.push(async()=>{await el('modFile29').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from('{"api":2}')})
 await p.locator('#studio29 output').filter({hasText:'Incompatible API'}).waitFor()
 await click('create29');await click('audit29');await p.locator('#studio29 output').filter({hasText:'1 compatible'}).waitFor()
 await play();await drive()})
cases.push(async()=>{if(!process.env.LIVE29)await p.route('https://raw.githubusercontent.com/platinum831/game-engine/main/plugins/catalog.json',r=>r.fulfill({json:JSON.parse(fs.readFileSync('plugins/catalog.json')),headers:{'Access-Control-Allow-Origin':'*'}}))
 await click('fetch29');await click('install_track-aero');await click('remove_track-aero')
 await fill('search29','hill');await click('install_hill-climb')
 await p.route('https://catalog.test/mods',r=>r.fulfill({json:[{id:'track-pack',version:1,kind:'tune',api:1,format:'relay-mod',requires:[],enabled:true,torque:1,rules:[]}],headers:{'Access-Control-Allow-Origin':'*'}}))
 await fill('catalog29','https://catalog.test/mods');await fill('search29','track');await click('fetch29');await click('install_track-pack')
 await play();await check(/Mods · hill-climb, track-pack/);await drive()})
cases.push(async()=>{await click('create29');await click('install_eco-drive');const data=await download('pack29')
 await click('remove_my-tune');await click('remove_eco-drive')
 await el('zip29').setInputFiles({name:'mods.zip',mimeType:'application/zip',buffer:data})
 await el('toggle_eco-drive').waitFor();await play();await check(/Mods · my-tune, eco-drive/);await drive()})
cases.push(async()=>{await play();await click('inspect29');await drive();await check(/Speed [1-9]/);await check(/Wheel 4 .* psi/);await check(/Nodes [1-9]/)})
cases.push(async()=>{await play();await click('profile29');await drive();await check(/FPS · p95/);const data=await download('csv29');assert.ok(data.toString().split('\n').length>=7)})
cases.push(async()=>{await play();await click('driveTest29');await check(/Drive test PASS/);const data=JSON.parse(await download('report29'));assert.ok(data.peak>=3&&data.brakingAt>0&&data.rows.length>2)})
cases.push(async()=>{await play();const cmd=async line=>{await fill('console29',line);await el('console29').press('Enter')}
 await cmd('status');assert.match(await el('log29').innerText(),/speed/)
 await cmd('pause');await check(/Paused/);await cmd('resume');await el('console29').blur();await drive()})
// scenarios
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19');await click('studioButton29')
  if([10,11].includes(i)){
   await click('cancel29');const project=JSON.parse(await download('save'))
   project.title='Imported pass';project.objects.find(o=>o.role==='Player').rig.name='Coupe 29'
   await click('studioButton29')
   await el(i===10?'vehicle29':'map29').setInputFiles({name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))})
  }
  await test();assert.deepEqual(errors,[]);await click('play');assert.equal(await el('dev29').count(),0)
  if(i===19){
   await click('publishButton24')
   await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
   const event=p.waitForEvent('download');await click('windows24')
   const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
   const bytes=fs.readFileSync(await (await event).path())
   if(process.env.GAME29)fs.writeFileSync(process.env.GAME29,bytes)
   const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay29-')),'Game.html')
   fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
   await p.goto(require('url').pathToFileURL(file).href)
   await p.keyboard.down('w')
   await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
   await p.keyboard.up('w');await click('inspect29');await check(/Wheel 4/);await click('driveTest29');await check(/Drive test PASS/)
   assert.deepEqual(errors,[])
  }
  console.log('Studio',i+1,'passed')
 }
 }finally{await browser.close()}
})()
