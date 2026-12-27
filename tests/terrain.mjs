import assert from 'node:assert/strict'
import * as W from '../src/terrain.mjs'
{
const g={soil:'Mud',depth:.4}
assert.equal(W.index(0,0,4),33024)
assert.ok(W.mudDepth(g,2,.1,'Rain')>W.mudDepth(g,2,0,'Clear'))
assert.ok(W.mudGrip(.4)<W.mudGrip(.1))
assert.equal(W.mudDepth(g,-1,1,'Rain'),0)
}
{
for(const center of [0,128]){
 let sum=0
 W.pile(center,center,2,3,(k,d)=>{assert.ok(k>=0&&k<66049);sum+=d})
 assert.ok(Math.abs(sum-3)<1e-8)
}
}
{
assert.ok(W.sandSlip(.9,3000)>W.sandSlip(.1,3000))
}
{
const a={},b={}
W.compact(a,1,8000,.5);W.compact(b,1,1200,.5)
assert.ok(a[1]>b[1])
assert.ok(W.compact(a,1,8000,.5)<a[1]/2)
}
{
assert.equal(W.layer({soil:'Mud',subsoil:'Sand'},.25),'Sand')
assert.equal(W.layer({soil:'Mud',subsoil:'Rigid'},.1),'Mud')
}
{
assert.equal(W.snowStep(0,'Snow',.01,5),.05)
assert.ok(W.snowStep(.1,'Rain',.01,1)<.1)
assert.equal(W.snowStep(0,'Clear',0,1),0)
}
{
const s=new Float32Array(66049);s[300]=1
assert.ok(W.transport(s,300,.25,false,'Slide')[1]>0)
assert.equal(W.transport(s,300,2,false,'Slide'),null)
}
{
const s=new Float32Array(66049);s[300]=.05
assert.equal(W.transport(s,300,.25,false,'Erode'),null)
assert.ok(W.transport(s,300,.25,true,'Erode')[1]>0)
}
{
const b={x:0,z:0,y:.3,r:.3,vx:0,vy:0,vz:0}
for(let i=0;i<60;i++)W.rockStep(b,1/60,(x,z)=>-x)
assert.ok(b.x>1&&b.vx>0)
}
{
const cells=new Float32Array(1024)
assert.equal(W.iceDamage(cells,1,700,0,.5,1500),false)
assert.equal(W.iceDamage(cells,1,4500,-4,.1,1500),true)
assert.equal(cells[0],0)
}
{
const g={water:'River',riverWidth:12,flow:4}
assert.equal(W.current(g,0),4);assert.equal(W.current(g,7),0)
assert.ok(!W.wet(g,-8)&&W.wet(g,1))
}
{
const sources=[{x:0,z:0,depth:1}]
assert.ok(W.displacement(0,0,sources)<0&&W.displacement(2,0,sources)>0)
assert.equal(W.displacement(9,0,sources),0)
}
{
const ripples=[{x:0,z:0,strength:.3,age:1}]
assert.ok(W.wakeHeight(3.4,0,ripples)>.1)
assert.equal(W.wakeHeight(30,0,ripples),0)
}
{
assert.equal(W.spray({depth:0},.2,-5,0),19)
assert.equal(W.spray({depth:1},.2,0,0),0)
}
{
assert.equal(W.flood({inflow:.2,drain:.1},1,'Clear',10),2)
assert.equal(W.flood({rainRunoff:.1,drain:.2},1,'Rain',10),0)
}
{
const s={gas:1}
assert.ok(W.intake(s,{},1,.3)<1)
assert.equal(W.intake(s,{},0,5),1)
assert.equal(W.intake(s,{intakeHeight:2},1,.1),1)
}
{
const s={}
assert.equal(W.intake(s,{},2,2),0)
assert.equal(W.intake(s,{},-1,30),0)
assert.ok(s.hydrolocked)
}
{
const s={}
assert.equal(W.ingress(s,{},1,0,2),0)
assert.ok(W.ingress(s,{},1,.12,2)>0)
assert.equal(W.ingress(s,{hullLitres:60},1,.45,10),60)
assert.equal(W.ingress(s,{},-2,1,2),60)
}
{
const hull={sealed:'On',hullLitres:1000}
assert.equal(W.lift(hull,1000,1),9.81)
assert.equal(W.lift(hull,1000,-1),0)
assert.ok(W.lift(hull,1200,1)<9.81)
}
{
const s={bilge:100},o={pump:'Bilge to tank',pumpRate:15,tankLitres:20}
W.pump(s,o,2);assert.deepEqual(s,{bilge:80,tank:20})
o.pump='Tank to bilge';W.pump(s,o,1);assert.deepEqual(s,{bilge:95,tank:5})
o.pump='Overboard';W.pump(s,o,8);assert.equal(s.bilge+s.tank,0)
}
// next
console.log('Phase 6 simulation tests passed')
