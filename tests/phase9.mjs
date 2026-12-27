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
// next
console.log('World construction and destruction tests passed')
