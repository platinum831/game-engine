import assert from 'node:assert/strict'
import * as F from '../src/phase4.mjs'

{
const pack={springKind:'Leaf',leaves:4}
assert.equal(F.springFactor(pack,1,1),1)
assert.ok(F.springFactor(pack,.7,1)>1.9)
assert.equal(F.springFactor({...pack,leaves:8},1,1),2)
assert.equal(F.springFactor({},.6,1),1)
}

{
const b={initial:1,rest:1,e:{}}
for(let i=0;i<300;i++)F.airHeight(b,1,.01)
assert.ok(b.rest>1.24&&b.rest<=1.25)
for(let i=0;i<500;i++)F.airHeight(b,-1,.01)
assert.ok(b.rest<.76&&b.rest>=.75)
assert.ok(F.springFactor({springKind:'Air'},.7,1)>F.springFactor({springKind:'Air'},1,1))
}

{
const hub={p:{distanceTo:p=>p.y}},links=[{initial:.6,b:{p:{y:.5}}}]
assert.ok(Math.abs(F.independentTravel(hub,links)-.1)<1e-6)
assert.equal(F.travelLimit({bump:.07},.6,.1),.07)
assert.equal(F.travelLimit({droop:.05},.6,-.2),-.05)
links[0].broken=true;assert.equal(F.independentTravel(hub,links),0)
}

{
assert.ok(Math.abs(F.alignment({x:1},.4).yaw-.4)<1e-8)
assert.ok(F.alignment({x:1,caster:8},.4).camber>0)
assert.ok(F.alignment({x:1,kpi:12},.4).camber<0)
assert.equal(F.steeringMoment({x:1,r:.3,scrub:40},1000,0),40)
}

{
const hub={n:{x:1,caster:4},command:.2,steer:.21,camber:0}
assert.match(F.alignmentReport(hub),/toe Δ 0.57/)
hub.camber=.1
assert.match(F.alignmentReport(hub),/\[-5.7,0.0\]/)
}

{
const u={n:{r:.4},pressure:30,angle:0,squash:.06}
for(let i=0;i<90;i++)F.ringStep(u,1/720)
assert.ok(u.ring[24]>.04&&u.ring[25]>0&&u.ring[0]<.001)
u.squash=0
for(let i=0;i<150;i++)F.ringStep(u,1/720)
assert.ok(Math.abs(u.ring[24])<.0001)
}

{
const T=await import('../src/package/build/three.module.js')
const w=new T.Group(),update=F.blockMesh(T,w,{r:.3,width:.2})
update({});assert.equal(w.children[0].count,120)
assert.equal(F.coverage({pattern:'1'},0),1/3)
assert.equal(F.coverage({},0),1)
}

{
const low={pressure:6},full={pressure:38}
for(let i=0;i<300;i++){F.beadStep(low,-4,4500,1/720);F.beadStep(full,-4,4500,1/720)}
assert.equal(low.unseated,-1);assert.ok(low.flat&&!full.flat)
}

{
const u={n:{r:.3},omega:0,angle:0}
F.skid(u,20,4000,1);assert.ok(u.spots[24]>.003&&u.spots[1]===0)
const saved=u.spots[24];u.omega=60;F.skid(u,20,4000,1);assert.equal(u.spots[24],saved)
}

{
const tire={n:{},pressure:32,angle:0,wear:0}
assert.equal(F.waterLift(tire,50,0),0);assert.equal(F.waterLift(tire,5,5),0)
assert.ok(F.waterLift(tire,35,5)>.8)
assert.ok(F.waterLift({...tire,pressure:15},20,5)>F.waterLift(tire,20,5))
}

{
const u={n:{},angle:0,slip:.8}
for(let i=0;i<720;i++)F.packMud(u,true,2,1/720)
assert.ok(u.mud[24]>.6)
for(let i=0;i<720;i++)F.packMud(u,false,25,1/720)
assert.ok(u.mud[24]<.01)
}

{
assert.equal(F.tread({pattern:'01234567'},10),2)
}

{
assert.equal(typeof F.tuningLab,'function')
}

{
const n={width:.25,r:.4}
assert.ok(F.tireCurve(n,40,.04)>F.tireCurve(n,20,.04))
}

{
assert.equal(F.postMotion(0,1,.05,1).height,.1)
assert.equal(F.postMotion(0,3,.05,1).height,0)
assert.ok(F.postMotion(0,0,.04,1).speed>0)
assert.equal(F.posts(Array.from({length:6},(_,z)=>({hub:true,z})))[2].z,4)
}

{
const run={speed:12,testTime:1}
F.frictionSample(run,{slip:-.12},4000,-3,.001)
assert.equal(run.friction[2].mu,.75)
F.frictionSample(run,{slip:.1},2000,1,.001)
assert.equal(run.friction[2].mu,4/6)
}
