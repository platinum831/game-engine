import assert from 'node:assert/strict'
import * as E from '../src/equipment.mjs'
import * as T from '../src/package/build/three.module.js'
{
const b={initial:1,rest:1,e:{stroke:.3}}
E.cylinder(b,1,5);assert.equal(b.rest,1.3)
E.cylinder(b,-1,5);assert.equal(b.rest,.7)
assert.ok(E.area(b.e)>E.area(b.e,true))
const group=new T.Group(),update=E.pistons(group,{beams:[{a:0,b:1,stroke:.3}]})
update([new T.Vector3(),new T.Vector3(0,2,0)])
assert.equal(group.children.length,2)
assert.equal(group.children[0].scale.y+group.children[1].scale.y,2)
}
{
const r=E.circuit({relief:100,flow:30},{},1,0)
assert.ok(Math.abs(r.force-50265.48)<1)
assert.ok(Math.abs(r.litres-30)<.01)
assert.equal(E.circuit({relief:100},{},1,80000).speed,0)
assert.ok(E.circuit({relief:100},{},-1,0).force<r.force)
const state={def:{flow:20},beams:[0,1].map(()=>({rest:1,initial:1,e:{stroke:.2}}))}
E.pump(state,{KeyI:true},.1);assert.ok(Math.abs(state.flow-20)<.01)
}
{
assert.equal(typeof E.lab,'function')
}
{
const a=E.station({flow:45,relief:180},{},24,false)
assert.ok(a.kw>0&&a.flow>0)
assert.ok(E.station({relief:80},{},60,true).stalled)
}
{
for(const machine of ['Loader','Excavator']){
 const s={def:{machine},mesh:new T.Group(),rotation:new T.Quaternion()}
 E.operate(s,{},.1,new T.Group())
 const p=s.machine.tip.getWorldPosition(new T.Vector3())
 E.operate(s,{KeyI:true,KeyL:true,BracketRight:true,Slash:true},.25)
 assert.ok(s.machine.tip.getWorldPosition(new T.Vector3()).distanceTo(p)>.1)
 assert.ok(s.machine.curl>0)
}
}
{
const edits={},grid={scale:4,height:k=>edits[k]||0,available:()=>3,room:()=>3,add:(k,d)=>edits[k]=(edits[k]||0)+d}
const moved=E.transfer(grid,{x:0,y:-1,z:0},1,.12,true)
assert.ok(moved>.1)
assert.ok(Math.abs(Object.values(edits).reduce((a,b)=>a+b,0)/16+moved)<1e-8)
assert.equal(E.transfer(grid,{x:3,z:2},1,moved,false),moved)
assert.ok(Math.abs(Object.values(edits).reduce((a,b)=>a+b,0))<1e-8)
}
{
const s={def:{machine:'Dump bed',bedLoad:1},rotation:new T.Quaternion(),mesh:new T.Group()}
const grid={scale:4,room:()=>5,add(){}}
E.operate(s,{KeyI:true},1,new T.Group(),grid)
assert.ok(s.machine.soil<1&&s.machine.angle>.52)
E.operate(s,{KeyU:true},2,null,grid)
assert.equal(s.machine.angle,0)
}
{
const s={def:{pumpDrive:'Mechanical'},rpm:1500,bar:160,flow:45}
assert.ok(E.takeOff(s,400)<400)
assert.equal(s.ptoRPM,900)
s.hydrolocked=true
assert.equal(E.takeOff(s,400),0);assert.equal(s.pumpScale,0)
}
{
const s={def:{machine:'Winch'},mass:1000,vel:new T.Vector3(),forward:new T.Vector3(0,0,-1),mesh:new T.Group(),rotation:new T.Quaternion(),nodes:[{v:new T.Vector3(),active:true}]}
const other={nodes:[{active:true,p:new T.Vector3(0,0,-9),v:new T.Vector3(),w:.001}]}
E.operate(s,{KeyI:true},.1,new T.Group(),null,[s,other])
assert.ok(s.nodes[0].v.z<0&&other.nodes[0].v.z>0)
assert.equal(E.tension('Cable',-.1,0),0)
E.operate(s,{KeyN:true},.1,null,null,[s,other]);assert.ok(s.machine.parted)
}
{
assert.ok(E.tension('Chain',.1,0)>E.tension('Rope',.1,0))
for(const line of ['Chain','Rope']){
 const s={def:{machine:'Winch',line},mass:500,vel:new T.Vector3(),forward:new T.Vector3(0,0,-1),mesh:new T.Group(),rotation:new T.Quaternion(),nodes:[]}
 E.operate(s,{},.01,new T.Group())
 assert.equal(s.machine.links.length,36)
 assert.equal(s.machine.links[0].geometry.type,line==='Chain'?'TorusGeometry':'CylinderGeometry')
}
}
{
const s={def:{machine:'Crane'},mesh:new T.Group(),mass:1200,rotation:new T.Quaternion(),nodes:[]}
E.operate(s,{},1/120,new T.Group())
const y=s.machine.payload.y
for(let i=0;i<240;i++)E.operate(s,{KeyI:true},1/120)
assert.ok(s.machine.payload.y>y+1)
for(let i=0;i<150;i++)E.operate(s,{KeyN:true},1/120)
assert.equal(s.machine.payload.y,.5)
}
{
assert.equal(E.pinOffset(2.6),1.3)
assert.equal(E.pinOffset(4),1.55)
}
// next
console.log('Equipment solver checks passed')
