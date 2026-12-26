import {prefab} from './prefabs.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const source=JSON.parse(fs.readFileSync('bay.json'))
const bay=prefab(source,'jg.bay01')('bay')
assert.equal(bay.length,713)
assert.equal(bay.find(x=>x.name==='bay/Shop%20collision.12').p[2],9.78)
const outlet=prefab(source,'jg.bay01/Duplex%20outlet.0')
const a=outlet('one'),b=outlet('two',[4,0,0])
assert.ok(a.length>1)
assert.equal(new Set([...a,...b].map(o=>o.name)).size,a.length+b.length)
assert.ok(Math.abs(b[1].p[0]-a[1].p[0]-4)<.0001)
console.log('Bay transforms and independent prefab instances passed')
