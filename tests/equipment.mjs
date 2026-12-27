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
// next
console.log('Equipment solver checks passed')
