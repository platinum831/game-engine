import assert from 'node:assert/strict'
import * as W from '../src/phase9.mjs'
import * as T from '../src/package/build/three.module.js'
{
const segments=W.road({},[[0,0],[4,5],[10,0]],5)
assert.ok(segments.length>4)
assert.deepEqual(segments[0].road[0],[0,0])
assert.ok(segments.some(o=>o.p[2]>4))
assert.throws(()=>W.road({},[[0,0]],2))
}
{
const g={objects:W.road({objects:[]},[[-10,0],[10,0]],4)}
assert.equal(W.road(g,[[0,-10],[0,10]],4).filter(o=>o.junction).length,1)
}
{
const a=W.building(0,1,2,5,17)
assert.deepEqual(a,W.building(0,1,2,5,17));assert.ok(a.length>=7)
assert.equal(a[1].siteParent,a[0].siteId)
}
{
const c=W.city({objects:[]},0,0,4,42)
assert.equal(c.filter(o=>o.siteId).length,4)
assert.ok(c.filter(o=>o.junction).length===9)
}
{
const a=W.scatter({},1,2,6,42)
assert.ok(a.length>3&&a.every(o=>Math.hypot(o.p[0]-1,o.p[2]-2)<=6))
assert.deepEqual(a,W.scatter({},1,2,6,42))
}
{
const trees=W.grove({},0,0,8,1)
assert.ok(trees.some(o=>o.name==='Shrub')&&trees.some(o=>o.name==='Crown'))
}
{
for(const t of [false,true]){
 const parts=W.crossingKit({},[[0,0],[10,0]],6,t)
 assert.equal(parts[0].s[0],10)
 assert.ok(parts.some(o=>o.name===(t?'Tunnel roof':'Pier')))
}
}
{
const g={};W.brush(g,[[0,0]],1,'Grass');assert.ok(g.paintTiles[33024]);assert.equal(g.paintTiles[0],undefined);W.brush(g,[[0,0]],1,'Erase');assert.deepEqual(g.paintTiles,{})
}
{
assert.ok(Math.abs(W.heights(new Uint8Array(16900).fill(255),9)[4224]-9)<1e-6)
}
{
const root=new T.Group(),a={i:0,o:{sector:[4,0]},m:new T.Mesh(),rb:{}},b=[new T.Box3()]
root.add(a.m)
for(const x of [0,256]){
 W.streamSites([a],{x,z:0},{extent:'Endless'},b)
 assert.equal(a.m.parent,x?root:null);assert.equal(a.rb.collisionResponse,!!x)
}
}
{
const list=W.bricks(0,0,0,4),calls=[]
assert.equal(list.length,24)
assert.ok(W.fracture({o:list[0],m:new T.Group()},(...a)=>calls.push(a)))
assert.equal(calls.length,1);assert.equal(list[1].hp,6)
}
{
const a={i:1,o:W.generate({},'Concrete',[[0,0]],3)[0],m:new T.Group()}
W.crack(a);W.crack(a);assert.equal(a.m.children.length,1);assert.ok(a.cracks.geometry.attributes.position.count>30)
}
{
const o=W.generate({},'Timber',[[0,0]],4)[0],bits=[]
W.fracture({o,m:new T.Group()},(p,s)=>bits.push(s));assert.equal(bits.length,14);assert.ok(bits.every(s=>s.x>s.y))
}
{
const o=W.generate({},'Guardrail',[[0,0]],5)[0],a={o,m:new T.Mesh(),i:0}
assert.ok(W.bend(a,{z:1},[new T.Box3()]));assert.equal(a.bent,-1);assert.ok(a.m.geometry.boundingBox.min.z<-2)
}
{
const f=W.fence(0,0,0,3);assert.equal(f.length,10);assert.equal(f.filter(q=>q.hp===6).length,6)
}
{
const o=W.grove({},0,0,5,1)[0],world=new T.Group()
W.fracture({o,m:new T.Mesh()},()=>{},world);W.falling(world,2);W.falling(world,1)
assert.equal(world.children[0].rotation.z,Math.PI/2)
}
{
const a={i:3,o:W.generate({},'Glass',[[0,0]],3)[0],m:new T.Mesh()}
W.crack(a);assert.equal(a.cracks.geometry.attributes.position.count,280);assert.notDeepEqual(W.web9(1),W.web9(2))
}
{
const origin=new T.Vector3(),near=origin.clone().setX(2)
assert.ok(W.pressure(origin,near).x>15);assert.equal(W.pressure(origin,new T.Vector3(12,0,0)).length(),0)
const n={p:near,v:origin.clone()},a={o:{role:'Building'},m:{position:near}}
W.blast({m:{position:origin}},[a],[{nodes:[n]}],(_,p)=>a.power=p)
assert.ok(a.power>15&&n.v.x>15)
}
{
const set=['Kindling','Wood','Concrete','Tree'].map(kind=>({o:{kind},m:new T.Mesh()}))
set[3].m.position.x=6
for(let i=0;i<25;i++)W.fireTick(set,.2,()=>{},a=>a.broken=true)
assert.ok(set[1].broken);assert.ok(!set[2].burning&&!set[3].burning)
}
{
const list=W.damaged([{kind:'Concrete'},{kind:'Brick'},{kind:'Guardrail'}],[{health:8},{broken:true},{bent:1}])
assert.equal(list.length,2);assert.ok(W.restoreDamage(new T.Mesh(),list[0],0).cracks);assert.equal(W.restoreDamage(new T.Mesh(),list[1],1).bent,1)
}
// next
console.log('World construction and destruction tests passed')
