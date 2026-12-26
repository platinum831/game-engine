import {convert} from './map.mjs'
import {decorate} from './assets.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../src/',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const objects=[]
function box(name,p,s,color,role='Solid',shape='Box'){
 objects.push({name,p,s,color,role,shape,spin:0,range:0,r:[0,0,0]})
}
const rows=JSON.parse(read('../junkyard-garage/bay.json'))
const bay=convert(rows)
const gate=o=>o.source?.endsWith('Shop%20collision.12')
for(const o of bay.collisions.filter(o=>o.source.includes('/Shop%20collision.'))){
 o.color=gate(o)?'#243341':'#485662'
 objects.push(o)
}
objects.push(...bay.objects)
box('jg.world.yard.001',[0,-.27,3],[19,.5,27],'#535d65')
box('jg.player.mechanic',[0,.91,4],[.9,1.8,.9],'#ec8c38','Player','Capsule')
for(const sign of [-1,1]){
 box('Boundary',[sign*9.4,1,3],[.2,2,27],'#46505b')
 box('Boundary',[0,1,3+sign*13.3],[19,2,.2],'#46505b')
 box('Door button',[3.6,1.4,10+sign*.27],[.22,.3,.08],'#f3ad39','Decor')
}
box('Lights',[4.5,1.4,9.71],[.22,.3,.08],'#61e0c3','Decor')
box('jg.world.bench.001',[-2.8,.91,0],[2.4,.18,1.1],'#bd874b')
for(const x of [-3.75,-1.85])box('Stand',[x,.42,0],[.14,.84,.9],'#222e3a')
box('jg.vehicle.shop-truck.001',[2.7,.85,-1],[2.2,.85,4.6],'#b54828')
box('Cab',[2.7,1.65,-1.3],[2,.83,1.85],'#d05c37')
box('Windshield',[2.7,1.7,-.36],[1.82,.56,.05],'#243949')
box('Grille',[2.7,.85,1.33],[1,.36,.09],'#242b33')
box('Bed',[2.7,1.29,-2.72],[1.85,.05,1.1],'#393c43')
for(const x of [-1,1]){
 box('Lamp',[2.7+x*.76,.92,1.34],[.38,.28,.08],'#ffdb8b')
 box('Side glass',[2.7+x*1.01,1.68,-1.35],[.04,.5,1.38],'#243949')
 for(const z of [-2.45,.46]){
  box('Wheel',[2.7+x*1.04,.48,z],[.98,.36,.98],'#1d2429','Solid','Cylinder')
  objects.at(-1).r[2]=90
 }
}
for(const x of [-4.5,-1,1.25,4.4])box('Service line',[x,.012,0],[.055,.02,7],'#dfad5f','Decor')
box('jg.part.alternator.001',[-2.8,1.2,0],[.51,.4,.51],'#ffcf48','Decor','Cylinder')
const manifest='../junkyard-garage/assets.local.json'
await decorate(rows,objects,fs.existsSync(manifest)?JSON.parse(read(manifest)):{})
const data={title:'Junkyard Garage',sky:'#9ab6c4',speed:4,jump:7,gravity:23,cam:'First person',objects}
let source=read('duel.js')
const hook='start();if(running){step(1/120);'
if(!source.includes(hook))throw Error('Review the Relay standalone entry point')
source=source.replace(hook,'start();if(running){garageSession();step(1/120);')
source=source.replace('updateVisuals(dt*(slow?.25:1))','updateVisuals(dt*(slow?.25:1));window.bayFrame?.(dt)')
source=source.replace('pad=padState()','pad={turn:0,power:0}')
const js=execFileSync(process.env.ESBUILD_BINARY_PATH||'esbuild',['--bundle','--minify','--alias:three=./package/build/three.module.js'],{input:source+'\n'+read('../junkyard-garage/session.js'),encoding:'utf8',maxBuffer:8000000})
const licenses=['package','lua/package','cannon/package'].map(p=>read(p+'/LICENSE')).join('\n').replaceAll('*/','* /')
const html=read('duel.html').replace('type=application/json>null','type=application/json>'+JSON.stringify(data)).replace('/*CODE*/',()=> '/* '+licenses+' */'+js.replaceAll('</script','<\\/script'))
fs.writeFileSync('../junkyard-garage/out/Game.html',html)


