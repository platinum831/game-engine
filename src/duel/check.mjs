import * as workshop from '../workshop.mjs'
import assert from 'node:assert/strict'
import * as T from '../package/build/three.module.js'
import fs from 'fs'
let s=fs.readFileSync('duel.js','utf8'),slice=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length))
let V=T.Vector3,B=T.Box3,clamp=T.MathUtils.clamp,rad=Math.PI/180,g,meshes,boxes,player,driver,heading,keys={},pad={turn:0,power:0},lastClimate='Clear',elapsed=0,pausedRig=false,inspectCar=false,idx=0
let item=(shape,role,x,y,z,scale,color,name)=>({shape,role,p:[x,y,z],s:scale,color,name,r:[0,0,0]}),project=()=>({}),noop=()=>{},build=noop,world=noop,prepareProbe=noop,orbit={target:new V(),update:noop},camera={position:new V()},groundSample=()=>-Infinity,reset=()=>{throw Error('unstable')},canDig=()=>false
eval(slice('let rig=null','function nodeHud()')+slice('let fleet=[]','function rangePicker()')+slice('function setupFleet()','function fleetKey(')+slice('const deltaHit=', 'function treadMesh(')+`
function begin(k,b,speed=0,scenario='Head-on',speed2=speed){
arena(preset(k),preset(b),scenario,speed,speed2);elapsed=0;keys={}
g.objects=g.objects.slice(0,3);meshes=g.objects.map(o=>{let m=new T.Group();m.position.fromArray(o.p);m.rotation.y=o.r[1]*rad;return m});boxes=g.objects.map((o,i)=>new B().setFromCenterAndSize(meshes[i].position,new V(...o.s)))
setupFleet()}
function run(n){for(let i=0;i<n;i++){elapsed+=1/120;solveRig(1/120)}}
{
 const b={e:{life:4,yieldAt:.05}}
 for(let i=0;i<200;i++)cycleDamage(b,.05)
 assert.equal(b.fatigue,undefined)
 for(let i=0;i<4;i++){cycleDamage(b,.05);cycleDamage(b,0)}
 assert.equal(b.fatigue,1)
}
assert.equal(sectionRate({e:{k:500,layers:2}}),1500)
assert.equal(sectionRate({e:{k:500}}),500)
{
 const b={e:{k:1000,type:'Crush'},initial:1,rest:.9}
 soften(b);const k=sectionRate(b);b.rest=.6;soften(b);assert.ok(sectionRate(b)<k)
 const after=sectionRate(b);b.rest=1;soften(b);assert.equal(sectionRate(b),after)
}
{
 const b={e:{weld:5,weldMPa:200},force:-2000};assert.ok(!jointFailure(b))
 b.force=990;assert.ok(!jointFailure(b));b.force=1010;assert.equal(jointFailure(b),'Weld rupture')
}
{
 const b={e:{bolt:10,gradeMPa:100},force:8000}
 assert.equal(jointFailure(b),'Bolt tension');b.e.fasteners=2;assert.ok(!jointFailure(b))
 b.e.shear=true;b.force=-9500;assert.equal(jointFailure(b),'Bolt shear')
}
{
 const b={initial:1,rest:1,e:{stroke:.2,ramSpeed:.5}}
 ramStep(b,1,.1);assert.equal(b.rest,1.05);ramStep(b,1,2);assert.equal(b.rest,1.2)
 ramStep(b,-1,2);assert.equal(b.rest,.8)
}
{
 const a={n:{friction:.25}},b={n:{friction:1}}
 assert.equal(mixGrip(a,b,b,b,1,0,0,1),.5)
 assert.ok(mixGrip(a,b,b,b,1,0,0,0)>.5)
 b.n.friction=0;assert.equal(mixGrip(a,b,b,b,1,0,0,1),0)
}
{
 const a={},b={},c={},x={a,b,e:{tear:.1}},y={a:b,b:c,e:{tear:.1}}
 assert.ok(!tearFailure(x,-.2));assert.ok(!tearFailure(y,.08))
 assert.equal(tearFailure(x,.11),'Torn seam');spreadTear({beams:[x,y]},x)
 assert.equal(tearFailure(y,.08),'Torn seam')
}
{
 const point=(...p)=>({p:new V(...p),w:1}),a=point(0,0,0),b=point(1,0,0),c=point(0,1,0),d=point(1,1,0)
 const [j]=buildTwists([{a,b,e:{torsion:2000}},{a,b:c,e:{}},{a:b,b:d,e:{}}])
 d.p.set(1,0,1);twistStep(j,.005)
 assert.ok(j.rest>0&&d.p.y>0&&c.p.z>0)
 assert.ok(Math.abs(a.p.z+b.p.z+c.p.z+d.p.z-1)<1e-8)
}
{
 const l=new V(-.08,0,0),r=new V(.08,0,0),q=new T.Quaternion()
 const hit=sweepBox(l,r,new V(),q,new V(.005,1,1),.01)
 assert.ok(hit.t<.5&&hit.n.x===-1)
 assert.equal(sweepBox(l,r,new V(0,4,0),q,new V(.005,1,1),.01),undefined)
 const t=sweepPair({old:l,p:r},{old:r,p:l},.02);assert.ok(Math.abs(t-.4375)<1e-6)
}
{
 arena(preset(0),preset(1),'Barrier',50,0,.25,{width:3,height:1,yaw:25})
 const wall=g.objects.find(o=>o.name==='Impact wall')
 assert.equal(wall.r[1],25);assert.deepEqual(wall.s,[3,1,.4]);assert.equal(wall.p[0],.25)
}
{
arena(preset(0),preset(1),'Drop test',60,0,0,{heightM:6,roll:90})
 const car=g.objects[0];assert.equal(car.launch,0)
 assert.ok(Math.abs(car.p[1]+Math.min(...car.rig.nodes.map(n=>n.x-n.r))-6)<1e-6)
}
{
arena(preset(0),preset(1),'Rollover',60,0,0,{rise:2})
 const ramp=g.objects.find(o=>o.name==='Rollover ramp')
 assert.ok(ramp.p[0]>0&&Math.abs(Math.tan(ramp.r[0]*rad)*6-2)<1e-6)
}
{
arena(preset(0),preset(1),'Crash sled',72,0,0,{pulse:100})
 const s={obj:g.objects[0],forward:new V(0,0,-1)},u={v:new V(0,0,-20),n:{hub:true}}
 for(let j=0;j<400;j++)sledPulse(s,u,j/1000,.001)
 assert.ok(Math.abs(u.v.z)<1e-6)
}
{
const s={obj:{wind:{speed:36,yaw:0}},nodes:[{p:new V()},{p:new V(1,0,0)},{p:new V(0,1,0)}],def:{faces:[{a:0,b:1,c:2}]}}
 const force=windBalance(s);s.obj.wind.speed=72;assert.ok(Math.abs(windBalance(s)-force*4)<.001&&force>0)
 s.obj.wind.yaw=90;assert.ok(windBalance(s)<.01)
}
{
begin(0,1);const s=fleet[0];s.obj.benchNm=500;const fixture=clampBench(s)
 assert.ok(fixture&&fixture.fixed.length>=2);s.fixture=fixture;run(5)
 assert.ok(Number.isFinite(s.twistDeg)&&Math.abs(s.twistDeg)>1e-8)
 assert.ok(fixture.fixed.every(x=>x.u.p.distanceTo(x.origin)<1e-7))
}
{
 const car={probe:0,beams:[{e:{area:100,layers:1},force:5000}]}
 for(let i=0;i<250;i++)traceLoad(car)
 assert.equal(car.trace.length,240);assert.deepEqual(car.trace[0],[5,25])
}
assert.equal(damageFraction({broken:true}),1)
assert.equal(damageFraction({e:{limit:.5},initial:1,rest:.75}),.5)
assert.equal(damageFraction({e:{stroke:1},initial:1,rest:.75}),0)
{
 begin(0,2);run(3);assert.equal(tape.length,3);assert.equal(tape[0].cars.length,2)
 const old=tape[0].cars[0].p[0];fleet[0].nodes[0].p.x+=10;assert.equal(tape[0].cars[0].p[0],old)
 resetTape();assert.equal(tape.length,0)
}
{
 const f={q:new T.Quaternion(),center:new V(3,0,0),p:[3.1,0,0]}
 const o=originalOverlay(f,{nodes:[{n:new V()}],center:new V(),beams:[]})
 assert.ok(Math.abs(o.peak-.1)<1e-6);assert.equal(o.p[0],3)
}
{
 const e={k:1000,limit:.5,yieldAt:.05}
 assert.equal(loadCurve(e,2,.1).at(-1).force,200)
 e.weld=1;e.weldMPa=50;assert.equal(loadCurve(e,2,.1).at(-1).reason,'Weld rupture')
}
{
 begin(0,2);run(4)
 const report=crashReport();assert.equal(report.vehicles.length,2);assert.equal(report.scenario,'Head-on')
}
{
 const fixed=(x,y,z)=>({p:new V(x,y,z),old:new V(x,y,z)})
 const a=fixed(-1,0,0),b=fixed(1,0,0),c=fixed(0,1,0),u=fixed(0,.3,-1)
 u.old.z=1
 assert.ok(Math.abs(surfaceTOI(u,a,b,c,.1).t-.45)<1e-6)
 u.old.y=u.p.y=0
 assert.ok(Math.abs(surfaceTOI(u,a,b,null,.1).t-.45)<1e-6)
 u.old.x=u.p.x=3;assert.equal(surfaceTOI(u,a,b,c,.1),undefined)
 const t=terrainCrossing(new V(-1,.6,0),new V(1,.6,0),.1,1,x=>1-Math.abs(x))
 assert.ok(t>.249&&t<.252)
}
{
 begin(0,2)
 const s=rig;keys.KeyW=true
 for(const [i,u] of s.hubs.entries()){u.n.drive=true;u.n.split=i<2?3:7}
 power(1/120,s)
 assert.ok(s.perWheel>0)
 const wheel=s.hubs[0]
 wheel.n.mount='Engine';power(1/120,s);assert.equal(s.perWheel,0)
 keys={}
}
function report(){for(let a of fleet)console.log(a.def.name,a.mesh.position.toArray().map(p=>p.toFixed(1)).join(','),Math.round(a.speed*3.6),a.hubs.filter(u=>u.load>0).length,a.damage.toFixed(3),a.broken.size,a.fold,a.touches)}
if(process.argv.includes('--quick')){begin(0,2);run(4);assert.ok(fleet.every(s=>Number.isFinite(s.speed)));console.log('Solver checks passed');process.exit(0)}
for(let k=0;k<8;k+=2){begin(k,k+1);run(170);report()}
for(let test of [[0,2,60],[1,5,70,'Side impact',40],[4,6,70,'Rear-end',10],[7,3,80,'Parked target',0]]){begin(...test);run(250);report()}
for(let weather of ['Clear','Rain','Snow']){
begin(2,1,80,'Parked target',0);fleet.pop();lastClimate=weather;keys.Space=true;let i=0;run(2);while(rig.speed>.4&&i++<1200)run(1);console.log('braking',weather,i,(22-rig.mesh.position.z).toFixed(1),'m',rig.hubs[0].heat)}
`)

