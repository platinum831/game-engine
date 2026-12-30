const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1600,height:950}}),errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../Relay-Collision-Range.html')).href)
 const el=s=>p.locator(s),click=id=>el('#'+id).click()
 const wait=async re=>{
  try{await p.waitForFunction(r=>new RegExp(r).test(document.querySelector('#live17 div')?.textContent||''),re.source,{timeout:20000})}
  catch(e){console.log(await el('#live17').textContent({timeout:600}));throw e}
 }
 const act=title=>el('#live17').getByText(title,{exact:true}).click()
 const cases=[
 [{walls:'Off'},async()=>{await wait(/24 nodes/);await wait(/Impact contacts [1-9]/)}],
 [{"floors":2},async()=>{await wait(/Bearing walls 8 · axial [1-9]/);await wait(/Impact contacts [1-9]/)}],
 [{"soilKPa":5,"pad":0.4},async()=>{await wait(/settlement [1-9]/)}],
 [{},async()=>{await act('Undercut base');await wait(/Unsupported [1-9]\d* · roof drop [1-9]/)}],
 [{"material":"Reinforced concrete"},async()=>{await act('Spall column');await wait(/exposed rebar [1-9]/)}],
 [{"kind":"Bridge"},async()=>{await wait(/Deck load (?!0\.00)\d.*sag [1-9]/)}],
 [{"kind":"Bridge","cables":"On"},async()=>{await wait(/Cables 38 · peak tension [1-9]/);await wait(/Deck load (?!0\.00)\d/)}],
 [{"kind":"Bridge","rating":0.15},async()=>{await wait(/Deck failed/)}],
 [{},async()=>{await act('Bend test');await wait(/Yielded [1-9].*permanent set (?!0\.00)/)}],
 [{"cascade":100},async()=>{await act('Undercut base');await wait(/Redistributed [1-9]/)}],
 [{},async()=>{await act('Breaker');await wait(/Target #\d+ · Breaker/);await el('#member17').selectOption('4');await act('Wrecking ball');await wait(/Target #4 · Ball impact/)}],
 [{},async()=>{await act('Toggle torch');await wait(/Torch on/);await wait(/Torch cut/)}],
 [{},async()=>{await act('Breaker');await act('Weld');await wait(/Welded #\d+/);await wait(/Target #\d+ · Connected/)}],
 [{"fracture":"Brittle","rupture":6,"toughness":1},async()=>{await wait(/Brittle · fracture 3\.30% · 1000/);await wait(/Impact contacts [1-9]/)}],
 [{"floors":2},async()=>{await wait(/Collision triangles 16/);await el('#member17').selectOption('52');await act('Breaker');await wait(/Collision triangles 14/)}],
 [{},async()=>{await act('Undercut base');await wait(/Debris [1-9].*settled [1-9]/)}],
 [{},async()=>{await act('Find worst');await wait(/Strain .*peak (?!0\.000)/);await act('Inspect');await act('Inspect');await wait(/damage \d+%/)}],
 [{},async()=>{await act('Stress map');await wait(/peak utilization (?!0\.00)/)}],
 [{},async()=>{await act('Earthquake');await wait(/ground shift [1-9]/)}],
 [{},async()=>{await act('Breaker');await act('Replace member');await wait(/Replaced #/);await act('Undercut base');await wait(/Unsupported [1-9]/);await act('Rebuild frame');await wait(/Frame restored/);await wait(/0 failed/)}],
 ]
 for(const [i,[values,test]] of cases.entries())if(!process.argv[2]||+process.argv[2]===i+1){
  await click('fresh');await click('structures17')
  for(const [key,value] of Object.entries(values)){
   const f=el('#s17_'+key)
   if(typeof value==='string')await f.selectOption(value);else await f.fill(String(value))
  }
  await click(i%2?'truck17':'rig17');await click('play')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>/[1-9]\d* km\/h/.test(document.querySelector('#drive14 summary')?.textContent),null,{timeout:16000})
  await test();await p.keyboard.up('w');await click('play')
  assert.equal(await el('#live17').count(),0);assert.deepEqual(errors,[])
  console.log('Structure',i+1,'passed')
 }
 if(!process.argv[2]||process.argv[2]==='combined'){
  await click('fresh');await click('structures17')
  await el('#s17_kind').selectOption('Bridge');await el('#s17_cables').selectOption('On')
  await el('#s17_rating').fill('5');await click('rig17')
  assert.equal(await el('#live17').count(),0)
  const [dl]=await Promise.all([p.waitForEvent('download'),click('save')])
  const data=JSON.parse(require('fs').readFileSync(await dl.path()))
  assert.equal(data.structure17.rating,5)
  assert.equal(data.structure17.cables,'On')
  data.title='Bridge replay'
  await click('fresh')
  await el('#file').setInputFiles({name:'bridge.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await p.waitForFunction(()=>document.querySelector('#name').value==='Bridge replay')
  await click('play');await p.keyboard.down('w')
  await wait(/Cables 38/);await wait(/Deck load (?!0\.00)\d/)
  await p.keyboard.up('w');await act('Earthquake');await wait(/ground shift [1-9]/)
  await act('Stress map');await wait(/peak utilization/);await click('play')
  assert.deepEqual(errors,[]);console.log('Bridge project round trip with earthquake and stress view passed')
 }
 }finally{await browser.close()}
})()

