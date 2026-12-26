const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage()
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.addInitScript(()=>{
  window.garageStart={mode:'test',state:{x:0,y:.91,z:4,yaw:0,pitch:0,holder:'jg.world.bench.001'},
   bench:'jg.world.bench.001',truck:'jg.vehicle.shop-truck.001',part:'jg.part.alternator.001',pack:'pack'}
  window.chrome??={}
  window.chrome.webview={addEventListener(){},postMessage(){}}
 })
 await page.goto(pathToFileURL(require('path').resolve('out/Game.html')).href)
 await page.waitForFunction(()=>window.bayTest,{},{timeout:15000})
 await page.evaluate(()=>{
  const {player,step,keys,door,light,tick}=bayTest,p=player.position
  function press(code){document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))}
  function walk(key,n){keys[key]=true;for(let i=0;i<n;i++)step(1/120);keys[key]=false}
  function check(ok,msg){if(!ok)throw Error(msg+' '+p.toArray())}
  press('KeyO');tick(2)
  walk('KeyS',240);check(p.z>9&&p.z<9.5,'closed gate')
  p.set(4,.91,9);press('KeyL');check(!light.visible,'switch')
  press('KeyO');tick(2);check(door.min.y>4,'open gate')
  p.set(0,.91,8);walk('KeyS',120);check(p.z>11,'cross threshold')
  p.set(3.6,.91,11);press('KeyO');tick(2);check(door.min.y<.1,'exterior switch')
  p.set(7,.91,6);walk('KeyD',120);check(p.x<8.5,'wall')
 })
 await page.keyboard.press('F2')
 await page.locator('dialog[open] button').filter({hasText:'KeyW'}).click()
 await page.keyboard.press('i')
 await page.locator('dialog[open] button').filter({hasText:'KeyL'}).click()
 await page.mouse.click(10,10)
 await page.keyboard.press('F2')
 await page.reload()
 await page.waitForFunction(()=>window.bayTest)
 await page.evaluate(()=>{
  const {input,keys}=bayTest
  if(!input.label('Forward').includes('KeyI')||!input.label('Lights').includes('Mouse0'))throw Error('rebind')
  input.poll(.01,{axes:[0,-1],buttons:[]})
  if(!keys.KeyW)throw Error('controller press')
  input.poll(.01,null)
  if(keys.KeyW)throw Error('controller release')
 })
 await page.evaluate(()=>{
 const {player,camera,tick}=bayTest
 const toggle=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyV',bubbles:true}))
 player.position.set(0,.91,8)
 toggle();tick(.01)
 if(!bayTest.avatar.root.visible||camera.position.z<=8||camera.position.z>=9.78)throw Error('camera wall')
 toggle();tick(.01)
 if(bayTest.avatar.root.visible||camera.position.z!==8)throw Error('eye camera')
 })
 await page.evaluate(()=>{
 const {avatar,player}=bayTest
 if(avatar.skeleton.bones.length!==11)throw Error('missing bones')
 avatar.pose(player.position,0,.1,true)
 player.position.x+=.27
 avatar.pose(player.position,0,.1,true)
 const bones=avatar.skeleton.bones
 if(!(bones[3].rotation.x*bones[7].rotation.x<0))throw Error('stride')
 })
 await page.evaluate(()=>{
 const {spanner,player,aim,tick}=bayTest
 const grab=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',bubbles:true}))
 player.position.set(-3.47,.91,1.6)
 aim(0,.25);tick(.01);grab()
 if(!spanner.held)throw Error('raycast')
 player.position.set(0,.91,4)
 tick(.01);grab()
 if(spanner.held||Math.abs(spanner.tool.position.x)>.1||spanner.tool.position.y>.1)throw Error('drop')
 })
 await page.evaluate(()=>{
 const {layout}=bayTest
 layout.drive(10,'D')
 if(!layout.gauge.textContent.includes('D   036'))throw Error('speed readout')
 layout.toggle()
 if(layout.gauge.style.pointerEvents!=='auto')throw Error('hud edit')
 layout.reset();layout.toggle()
 })
 await page.keyboard.press('F3')
 const gauge=page.getByText(/BAY 01.*km\/h/)
 const b=await gauge.boundingBox()
 await page.mouse.move(b.x+6,b.y+6)
 await page.mouse.down()
 await page.mouse.move(190,220)
 await page.mouse.up()
 await page.reload()
 await page.waitForFunction(()=>window.bayTest)
 if(Math.abs((await gauge.boundingBox()).x-184)>2)throw Error('layout persistence')
 await page.evaluate(()=>{
 const {audio,camera}=bayTest
 audio.play('truck',camera.position);audio.update(camera)
 audio.play('tool',camera.position);audio.play('shutter',camera.position)
 })
 await page.mouse.click(20,20)
 await page.waitForFunction(()=>{
  const {audio}=bayTest
  const data=new Float32Array(audio.analyser.fftSize)
  audio.analyser.getFloatTimeDomainData(data)
  return data.some(x=>Math.abs(x)>.0001)&&audio.room.gain.value>.1
 },{},{timeout:3000})
 await page.evaluate(()=>{
  if(bayTest.audio.analyser.context.state!=='running')throw Error('audio')
 })
 console.log('Bay gate, proximity, switches, crossing and wall collision passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

