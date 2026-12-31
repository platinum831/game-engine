const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),url=require('url')
;(async()=>{
 const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(15000)
 const el=s=>p.locator(s),click=id=>el('#'+id).click(),field=name=>el('#publish24 [name='+name+']')
 const folder=fs.mkdtempSync(path.join(require('os').tmpdir(),'relay24-'))
 const download=async id=>{
  const event=p.waitForEvent('download');await click(id)
  return fs.readFileSync(await (await event).path())
 }
 const open=async(bytes,dir=folder)=>{
  const f=path.join(dir,'Game.html');fs.writeFileSync(f,bytes)
  await p.goto(url.pathToFileURL(f).href)
 }
 const game=async()=>{await click('apply24');await open(await download('export'))}
 const moving=()=>p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent))
 const drive=async()=>{await p.keyboard.down('w');await moving();await p.keyboard.up('w')}
 let sequence=0
 async function simulatePad(pad){
 await p.addInitScript(({data,seq})=>{
  if(window.padSeq>seq)return
  window.padSeq=seq
  window.simPad=data
  const device={id:'Test controller',connected:true,get axes(){return window.simPad.axes},get buttons(){return window.simPad.buttons.map(value=>({value,pressed:value>.5}))},vibrationActuator:{playEffect(type,params){window.feedback24={type,...params};return Promise.resolve('complete')}}}
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]})
 },{data:pad,seq:++sequence})
}
 const cases=[]
cases.push(async()=>{await el('#kit24').setInputFiles(path.resolve('windows/Runtime24.zip'))
 const archive=await download('windows24'),files=unzipSync(archive)
 for(const k of ['Game.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll'])assert.deepEqual(Buffer.from(files[k]),fs.readFileSync('windows/Runtime24/'+k))
 await open(files['Game.html']);await drive()
 if(process.env.WIN24)fs.writeFileSync(process.env.WIN24,archive)})
cases.push(async()=>{const data=await download('linux24'),files=unzipSync(data)
 assert.match(Buffer.from(files.Play).toString(),/xdg-open/);assert.ok(data.includes(Buffer.from([237,129])))
 if(process.env.KITS24)fs.writeFileSync('../Linux24.zip',data)
 await open(files['Game.html']);await drive()})
cases.push(async()=>{const data=await download('mac24'),files=unzipSync(data),dir='Relay.app/Contents/'
 assert.match(Buffer.from(files[dir+'MacOS/Play']).toString(),/Resources/);assert.match(Buffer.from(files[dir+'Info.plist']).toString(),/CFBundleExecutable/)
 if(process.env.KITS24)fs.writeFileSync('../Mac24.zip',data)
 await open(files[dir+'Resources/Game.html']);await drive()})
cases.push(async()=>{await el('#kit24').setInputFiles(path.resolve('windows/Runtime24.zip'));await field('appId').fill('12345');await field('depotId').fill('12346');const files=unzipSync(await download('steam24'));assert.match(Buffer.from(files['app_build.vdf']).toString(),/12346/);assert.ok(files['content/Game.exe']);await open(files['content/Game.html']);await drive()})
cases.push(async()=>{await field('appId').fill('12345');await field('workshop').check();const files=unzipSync(await download('workshop24'));assert.ok(files['item.vdf']);await game();await el('dialog[open] input').setInputFiles({name:'scene.json',mimeType:'application/json',buffer:Buffer.from(files['content/scene.json'])});await drive()})
cases.push(async()=>{const data=await download('deck24'),files=unzipSync(data);if(process.env.KITS24)fs.writeFileSync('../Deck24.zip',data);await p.setViewportSize({width:1280,height:800});await open(files['Game.html']);await el('#deck24tips').waitFor();await p.waitForFunction(()=>document.querySelector('canvas[data-quality="Balanced"]'));await drive();await p.setViewportSize({width:1600,height:950})})
cases.push(async()=>{await field('launcher').check();await field('heading').fill('Canyon Motors');await field('launch').fill('Start race');await game();await el('#launcher24 select').selectOption('Economy');await p.getByText('Start race',{exact:true}).click();await drive();await p.waitForFunction(()=>document.querySelector('canvas[data-quality="Economy"]'))})
cases.push(async()=>{const endpoint='https://updates.example.test/drive.json';await field('feed').fill(endpoint);await field('version').fill('2');const file=JSON.parse(await download('release24'));file.data.objects[0].script='message="Updated driver"';await p.route(endpoint,r=>r.fulfill({json:file,headers:{'Access-Control-Allow-Origin':'*'}}));await field('version').fill('1');await game();await el('#updater24').filter({hasText:'Build 2'}).waitFor();await drive();await el('#lua20').filter({hasText:'Updated driver'}).waitFor()})
cases.push(async()=>{const endpoint='https://updates.example.test/patch.json';await field('feed').fill(endpoint);const base=await download('release24');await click('apply24');const original=await download('export');await el('#name').fill('Delta course');await el('#name').press('Tab');await click('publishButton24');await field('version').fill('2');await el('#base24').setInputFiles({name:'release.json',mimeType:'application/json',buffer:base});const patch=await download('patch24');assert.ok(patch.length<base.length);await p.route(endpoint,r=>r.fulfill({json:JSON.parse(patch),headers:{'Access-Control-Allow-Origin':'*'}}));await open(original);await el('#updater24').filter({hasText:'Build 2'}).waitFor();await drive()})
cases.push(async()=>{const pack=JSON.parse(await download('dlc24'));pack.data.title='Forest rally';await el('#install24').setInputFiles({name:'extra.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});await el('#packs24 button').first().click();await el('#packs24').getByText('Enable').click();await game();await p.getByText('Forest rally',{exact:true}).click();await drive()})
cases.push(async()=>{await click('back24');await click('perf19');await el('#runtime19 [name=assets]').check();await click('range19');await click('publishButton24');const data=await download('bundle24'),files=unzipSync(data);assert.equal(Object.keys(files).filter(k=>k.startsWith('assets/')).length,1);await el('#assets24').setInputFiles({name:'pack.zip',mimeType:'application/zip',buffer:data});await open(await download('restore24'));await drive();await el('#live19 div').filter({hasText:'Async textures 24'}).waitFor()})
cases.push(async()=>{await field('locale').fill('es');await click('translate24');await el('#publish24 output').filter({hasText:'es'}).waitFor();await game();await drive();await el('#hud').filter({hasText:'Espacio frenar'}).waitFor()})
cases.push(async()=>{await field('contrast').check();await field('scaleHUD').fill('150');await field('captions').check();await game();await drive();await p.keyboard.down('Space');await el('#captions24').filter({hasText:'Braking'}).waitFor();await p.keyboard.up('Space');assert.equal(await el('#hud').evaluate(e=>getComputedStyle(e).fontSize),'24px')})
cases.push(async()=>{await simulatePad({axes:[0,0],buttons:[0,0,0,1]});await field('mapping').check();await field('gas').fill('3');await game();await moving()})
cases.push(async()=>{await simulatePad({axes:[.35,-1,1],buttons:[]});await field('wheel').check();await field('captions').check();await game();await moving();await p.evaluate(()=>window.simPad.axes=[0,1,-1]);await el('#captions24').filter({hasText:'Braking'}).waitFor()})
cases.push(async()=>{await simulatePad({axes:[0],buttons:[]});await field('haptic').check();await game();await drive();await p.keyboard.down('Space');await p.waitForFunction(()=>window.feedback24?.strongMagnitude>.25);await p.keyboard.up('Space')})
cases.push(async()=>{await simulatePad({axes:[0],buttons:[0,0,0]});await field('hshift').check();await field('gears').fill('0,1,2,3,4,5,6');await game();await el('#devices24').filter({hasText:'Gear N'}).waitFor();await p.evaluate(()=>window.simPad.buttons[1]=1);await drive();await el('#devices24').filter({hasText:'Gear 1'}).waitFor();await p.evaluate(()=>window.simPad.buttons=[1]);await el('#devices24').filter({hasText:'Gear R'}).waitFor()})
cases.push(async()=>{await simulatePad({axes:[0,0,0,-1],buttons:[]});await field('hand').check();await game();await drive();await p.evaluate(()=>window.simPad.axes[3]=.5);await el('#devices24').filter({hasText:'Handbrake 75%'}).waitFor()})
cases.push(async()=>{await field('vr').check();await game();await click('previewVR24');await p.waitForSelector('canvas[data-stereo]');await drive();await click('previewVR24');await p.waitForSelector('canvas[data-stereo]',{state:'detached'})})
cases.push(async()=>{await field('sides').check();await game()
 const screens=[]
 for(const name of ['Left','Right']){
  const event=p.waitForEvent('popup');await click('side'+name+'24')
  const win=await event;screens.push(win)
  await win.waitForFunction(()=>+document.querySelector('canvas')?.dataset.frames>2)
 }
 await p.bringToFront();await drive()
 for(const win of screens)await win.close()
 await p.waitForTimeout(300)})
// cases
 for(const [i,test] of cases.entries())if(!process.argv[2]||i+1===+process.argv[2]){
  await p.goto(url.pathToFileURL(path.resolve('Relay-Collision-Range.html')).href)
  await click('fresh');await click('perf19');await click('range19');await click('publishButton24')
  await test();assert.deepEqual(errors,[]);console.log('Publishing',i+1,'passed')
  await p.goto('about:blank')
 }
 }finally{await browser.close()}
})()
