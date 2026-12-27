import assert from 'node:assert/strict'
import * as W from '../src/terrain.mjs'
{
const g={soil:'Mud',depth:.4}
assert.equal(W.index(0,0,4),33024)
assert.ok(W.mudDepth(g,2,.1,'Rain')>W.mudDepth(g,2,0,'Clear'))
assert.ok(W.mudGrip(.4)<W.mudGrip(.1))
assert.equal(W.mudDepth(g,-1,1,'Rain'),0)
}
// next
console.log('Phase 6 simulation tests passed')
