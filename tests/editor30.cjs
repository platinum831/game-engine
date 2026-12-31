const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950},deviceScaleFactor:.6}),errors=[]
 p.on('dialog',d=>d.accept());p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(16000)
 const el=id=>p.locator('#'+id),click=id=>el(id).click(),fill=(id,s)=>el(id).fill(s)
 const drive=async()=>{await p.keyboard.down('w');await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent));await p.keyboard.up('w')}
 const cases=[]
 cases.push(async()=>{await click('wide30');assert(!await el('props').isVisible());await click('wide30');assert(await el('props').isVisible())})
cases.push(async()=>{await click('dock30');assert((await el('props').boundingBox()).x<300);const b=await el('grip301').boundingBox();await p.mouse.move(b.x+3,b.y+50);await p.mouse.down();await p.mouse.move(330,b.y+50);await p.mouse.up();assert((await el('props').boundingBox()).width>285)})
cases.push(async()=>{const role=await el('roles30').selectOption({index:1});assert(await p.locator('#list .row:visible').count());assert(await p.locator('#list .row:visible').evaluateAll((ls,r)=>ls.every(l=>l.dataset.role===r),role[0]))})
cases.push(async()=>{await p.locator('#list .row button:last-child').first().click();await fill('find30','position');assert(await el('p0').isVisible());assert(!await el('r0').isVisible());await fill('find30','');assert(await el('r0').isVisible())})
cases.push(async()=>{await el('views30').selectOption('2');await fill('split30','40');await p.locator('#view span').getByText('Front',{exact:true}).or(p.locator('#view > span:text-is("Front")')).first().waitFor();assert.equal(await el('view').getAttribute('data-split'),'0.4')})
cases.push(async()=>{await el('views30').selectOption('3');await click('store30');await p.reload();await el('views30').waitFor();assert.equal(await el('views30').inputValue(),'3');await click('fresh');await click('perf19');await click('range19')})
cases.push(async()=>{await click('space30');assert.equal(await el('space30').innerText(),'Local axes');await el('steps30').selectOption('.1');await click('rotate');assert(await el('snap').evaluate(b=>b.classList.contains('active')))})
cases.push(async()=>{const rename=async title=>{await fill('name',title);await el('name').blur()};await rename('Before');await rename('After');await click('history30');await click('jumpundo0');assert.equal(await el('name').inputValue(),'Before');await click('redo');assert.equal(await el('name').inputValue(),'After')
 await click('openLab');const before=await el('rigName').inputValue();await click('newRig');await click('journalRig30');await click('jumpundo0');assert.equal(await el('rigName').inputValue(),before)
 await p.keyboard.press('Control+y');assert.equal(await el('rigName').inputValue(),'New vehicle');await p.keyboard.press('Control+z');assert.equal(await el('rigName').inputValue(),before);await click('applyRig')
 await p.keyboard.press('Control+z');await p.keyboard.press('Control+Shift+z')})
cases.push(async()=>{await click('assets30');await el('asset30').selectOption('Cone');await p.locator('#browser30 canvas').waitFor();await click('insert30');await p.locator('#list').getByText(/Cone/).first().waitFor()})
cases.push(async()=>{const download=p.waitForEvent('download');await click('save');const obj=JSON.parse(fs.readFileSync(await(await download).path(),'utf8'));obj.title='Dropped project';await el('view').evaluate((v,data)=>{const dt=new DataTransfer();dt.items.add(new File([JSON.stringify(data)],'relay.json'));v.dispatchEvent(new DragEvent('drop',{dataTransfer:dt}))},obj);await p.waitForFunction(()=>document.querySelector('#name').value==='Dropped project')})
cases.push(async()=>{await click('projects30');await click('saveCopy');await el('kind30').selectOption('project');await p.locator('#records .row:visible').first().waitFor();await fill('projectQuery30','zzzzzzzz');assert.equal(await p.locator('#records .row:visible').count(),0);await p.keyboard.press('Escape')})
cases.push(async()=>{await el('auto30').selectOption('5000');await fill('name','Delayed save');await el('name').blur();await p.waitForFunction(()=>document.querySelector('#saveState').textContent.includes('Autosaved'));await click('projects30');await p.locator('#records span').filter({hasText:'Delayed save'}).first().waitFor();await p.keyboard.press('Escape')})
cases.push(async()=>{await fill('name','Recovery check');await el('name').blur();await click('snapshot30');await p.waitForFunction(()=>document.querySelector('#saveState').textContent.includes('Autosaved'));await p.reload();await click('recover30');await p.locator('#restore30 p').filter({hasText:'Recovery check'}).first().locator('button').click();await p.waitForFunction(()=>document.querySelector('#name').value==='Recovery check')})
cases.push(async()=>{await click('short30');await click('bindrotate');await p.keyboard.press('q');await p.keyboard.press('Escape');await p.keyboard.press('q');assert(await el('rotate').evaluate(b=>b.classList.contains('active')))})
cases.push(async()=>{await click('simulate30');assert.match(await el('mode30').innerText(),/Simulation/);await click('pause30');assert.equal(await el('mode30').innerText(),'Paused');await click('pause30');await click('run30')})
cases.push(async()=>{await click('play');await click('tune30');await fill('live30steer','46');await el('live30steer').blur();await click('tune30');await click('tune30');assert.equal(await el('live30steer').inputValue(),'46');await click('play');await click('play');await click('tune30');assert.notEqual(await el('live30steer').inputValue(),'46');await el('live30steer').blur()})
cases.push(async()=>{await click('play');await click('tune30');await fill('live30steer','42');await click('keepTune30');assert.match(await el('keepTune30').innerText(),/Kept/);await click('play');await click('play');await click('tune30');assert.equal(await el('live30steer').inputValue(),'42')})
cases.push(async()=>{await click('learn30');await click('next30');await click('try30');assert.equal(await p.evaluate(()=>document.activeElement.id),'space30')})
cases.push(async()=>{await el('file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});await p.waitForFunction(()=>document.querySelector('#issues30').textContent.endsWith('1'));await click('issues30');assert.match(await el('errors30').innerText(),/Editor/);await click('clear30');await p.keyboard.press('Escape')})
cases.push(async()=>{const root='https://raw.githubusercontent.com/platinum831/game-engine/main/'
 if(!process.env.LIVE30){
 await p.route(root+'release.json',r=>r.fulfill({json:{version:32,notes:'Test release'},headers:{'access-control-allow-origin':'*'}}))
 await p.route(root+'Relay-Collision-Range.html',r=>r.fulfill({path:'Relay-Collision-Range.html',headers:{'access-control-allow-origin':'*'}}))
 }
 await click('updates30');await click('check30')
 const out=p.locator('#manager30 output')
 await out.filter({hasText:/Update available|Up to date|failed/}).waitFor({timeout:25000})
 console.log(await out.innerText());assert.match(await out.innerText(),process.env.LIVE30?/Up to date/:/Update available/)
 const download=p.waitForEvent('download',{timeout:30000});await click('download30');assert(fs.statSync(await(await download).path()).size>500000)
 await p.keyboard.press('Escape')})
// scenarios
 for(let [i,test] of cases.entries()){
 if(process.argv[2]&&i+1!==Number(process.argv[2]))continue
 await p.goto(require('url').pathToFileURL(require('path').resolve('Relay-Collision-Range.html')).href)
 await click('fresh');await click('perf19');await click('range19')
 await test()
 if(!await el('play').innerText().then(x=>x.includes('Stop')))await click('play')
 await drive()
 assert.deepEqual(errors,[])
 if(i===19){
 await click('play')
 await el('work30').evaluate(b=>b.scrollLeft=0)
 await p.screenshot({path:'../Editor30.png'})
 await click('publishButton24')
 await p.setInputFiles('#kit24',require('path').resolve('windows/Runtime24.zip'))
 const event=p.waitForEvent('download');await click('windows24')
 const {unzipSync}=await import('../src/package/examples/jsm/libs/fflate.module.js')
 const bytes=fs.readFileSync(await (await event).path())
 if(process.env.GAME30)fs.writeFileSync(process.env.GAME30,bytes)
 const file=require('path').join(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'relay30-')),'Game.html')
 fs.writeFileSync(file,unzipSync(bytes)['Game.html'])
 await p.goto(require('url').pathToFileURL(file).href);await drive()
 assert.equal(await el('work30').count(),0);assert.deepEqual(errors,[])
 }
 console.log('Editor',i+1,'passed')
 }
 }finally{await browser.close()}
})()
