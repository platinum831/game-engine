import assert from 'node:assert/strict'
import * as F from '../src/phase4.mjs'

{
const pack={springKind:'Leaf',leaves:4}
assert.equal(F.springFactor(pack,1,1),1)
assert.ok(F.springFactor(pack,.7,1)>1.9)
assert.equal(F.springFactor({...pack,leaves:8},1,1),2)
assert.equal(F.springFactor({},.6,1),1)
}
