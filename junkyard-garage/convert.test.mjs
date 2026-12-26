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
import {convert} from './map.mjs'
const mapped=convert(source)
assert.equal(mapped.collisions.filter(o=>o.source.includes('/Shop%20collision.')).length,13)
assert.ok(mapped.objects.length>100)
assert.ok(mapped.unsupported.some(x=>x.component==='SphereCollider'))
const script=convert([{...source[0],components:['UnknownScript','WheelCollider']}])
assert.deepEqual(script.unsupported.map(x=>x.component),['UnknownScript','WheelCollider'])
import {material,checkModel} from './assets.mjs'
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')
assert.ok(material(source[4],png).tex.endsWith(png.toString('base64')))
assert.equal(material({smoothness:.75}).rough,.25)
assert.throws(()=>material({},Buffer.from('bad')))
function triangle(uri){
 const json=JSON.stringify({asset:{version:'2.0'},scenes:[{nodes:[0]}],nodes:[{mesh:0}],
  meshes:[{primitives:[{attributes:{POSITION:0}}]}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}],
  bufferViews:[{buffer:0,byteLength:36}],buffers:[{byteLength:36,uri}]})
 const size=Math.ceil(json.length/4)*4,b=Buffer.alloc(size+64)
 b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(size,12)
 b.write('JSON'+json.padEnd(size),16);b.writeUInt32LE(36,size+20);b.write('BIN',size+24)
 b.writeFloatLE(1,size+40);b.writeFloatLE(1,size+56)
 return b
}
assert.match(await checkModel(triangle()),/^data:model/)
await assert.rejects(checkModel(triangle('remote.bin')),/External/)
await assert.rejects(checkModel(triangle().subarray(0,40)),/Invalid/)
console.log('Material and GLB checks passed')
