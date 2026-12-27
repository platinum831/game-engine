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
