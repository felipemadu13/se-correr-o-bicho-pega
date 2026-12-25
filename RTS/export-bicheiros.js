import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {elenco,bicheiro} from './bicheiros.js'

globalThis.FileReader??=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
}
const dir=new URL('../Personagens/',import.meta.url)
mkdirSync(dir,{recursive:true})
for(const {i,name} of elenco){
 if(process.argv.length>2&&!process.argv.slice(2).includes(String(i)))continue
 const {group,clips}=bicheiro(i)
 const bytes=await new GLTFExporter().parseAsync(group,{binary:true,animations:clips})
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes,'')
 assert.deepEqual(animations.map(a=>a.name),['Repouso','Seleção','Vitória','Derrota','Negociação'])
 for(const a of animations)assert.ok(a.validate())
 let triangles=0,bones=0
 scene.traverse(mesh=>{
  if(mesh.isBone)bones++
  if(!mesh.isMesh)return
  assert.ok(mesh.isSkinnedMesh)
  const {attributes,index,morphAttributes}=mesh.geometry
  for(const attr of [...Object.values(attributes),...Object.values(morphAttributes).flat()])assert.ok(attr.array.every(Number.isFinite),name+' '+mesh.name)
  assert.ok(index.array.every(v=>v<attributes.position.count))
  triangles+=index.count/3
 })
 assert.ok(bones>=10)
 const file=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll(' ','-')+'.glb'
 const content=Buffer.from(bytes)
 if(!i)console.log('Nelsinho idêntico à prévia:',content.equals(readFileSync('Nelsinho/Nelsinho.glb')))
 writeFileSync(new URL(file,dir),content)
 console.log(file,triangles,'triângulos,',bones,'ossos',content.length,'bytes')
}
