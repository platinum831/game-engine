import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./src/',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const js=execFileSync(process.env.ESBUILD_BINARY_PATH||'esbuild',['duel.js','--bundle','--minify','--alias:three=./package/build/three.module.js'],{encoding:'utf8',maxBuffer:8*1024*1024}).replaceAll('</script','<\\/script')
const licenses=['package','lua/package','cannon/package'].map(p=>read(p+'/LICENSE')).join('\n').replaceAll('*/','* /')
fs.writeFileSync('../Relay-Collision-Range.html',read('duel.html').replace('/*CODE*/',()=> '/* '+licenses+' */'+js))

