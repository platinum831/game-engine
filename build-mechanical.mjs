import fs from 'node:fs'
const model=fs.readFileSync('src/mechanical.mjs','utf8').replace('export class','class')
fs.writeFileSync('Relay-Mechanical.html',`<!doctype html><meta charset=utf-8><title>Relay • Mechanical lab</title>
<style>body{background:#101820;color:#eef;font:16px system-ui;margin:4vw}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:2em}label{display:block;padding:5px;border-bottom:1px solid #324351}input,select{float:right;width:120px}button,select{background:#71efcb;padding:5px;border:none;margin:2px}pre{color:#71efcb;white-space:pre-wrap}h1{letter-spacing:-1px}</style>
<h1>Relay / Mechanical lab</h1>
Independent bench inputs · RPM and road speed are imposed. Reset to repair permanent failures.
<main><section id="controls"></section><section><button id="run">Run</button><button id="tick">Step 100 ms</button><button id="service">Service</button><button onclick="location.reload()">Reset</button><pre id="report"></pre></section></main>
<script>
${model}
const machine=new Machine(),inputs={rpm:1000,gas:.5,heat:90,oil:1,impact:0,brake:0,speed:0}
machine.step(.01)
function field(target,key,title,values,max=1){
 const row=document.createElement('label'),el=document.createElement(values?'select':'input')
 row.textContent=title
 if(values)for(const v of values)el.add(new Option(v,v))
 else if(typeof target[key]==='boolean'){el.type='checkbox';el.checked=target[key]}
 else{el.type='number';el.min=0;el.max=max;el.step='any';el.value=target[key]}
 el.onchange=()=>{target[key]=values?el.value:el.type==='checkbox'?el.checked:Math.min(max,Math.max(0,+el.value));if(el.type==='number')el.value=target[key]}
 row.append(el);controls.append(row)
}
for(const [k,title,max] of [['rpm','RPM',14000],['speed','km/h',300],['gas','Throttle'],['brake','Brake'],['heat','Base °C',200],['oil','Oil fraction'],['impact','Impact severity']])field(inputs,k,title,null,max)
field(machine,'mode','Power',['ICE','Hybrid','EV'])
field(machine,'range','Transfer',['2H','4H','4L'])
for(const k of ['portal','chain','start','alternatorFault']){machine[k]=false;field(machine,k,k==='start'?'Engage starter':k)}
machine.map=[1,1,1]
for(let i=0;i<3;i++)field(machine.map,i,['Low','Mid','High'][i]+' RPM multiplier',null,2)
machine.limit=7200
field(machine,'limit','Rev limit',null,14000)
controls.insertAdjacentHTML('beforeend','<h3>Wiring / fuse ratings</h3>Disconnect ECU to stall. Reconnect and engage starter to restart. Re-enter amps to replace a blown fuse.')
for(const k of Object.keys(machine.wires)){field(machine.wires,k,k+' connected');field(machine.fuses,k,k+' A',null,300)}
function show(){report.textContent='Torque in Nm · fuel and coolant in L · compression in bar\\n'+JSON.stringify(machine,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)}
let timer
tick.onclick=()=>{machine.step(.1,inputs);show()}
run.onclick=()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(tick.onclick,100);run.textContent=timer?'Pause':'Run'}
service.onclick=()=>{machine.service();show()}
show()
</script>`)
