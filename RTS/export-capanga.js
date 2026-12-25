import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {capanga} from './capanga.js'
import {colors} from './map.js'

globalThis.FileReader??=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
}
const exporter=new GLTFExporter()
const group=new T.Group()
group.name='Capanga de Lagoa de Maio'
group.scale.setScalar(.78)
for(const {geometry,name,pivot,team} of capanga()){
 const piece=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,color:team?colors[0]:0xffffff,roughness:.85}))
 piece.name=name;piece.material.name=team?'Cor da família':'Detalhes'
 piece.position.y=pivot;group.add(piece)
}
const result=await exporter.parseAsync(group,{binary:true})
writeFileSync('../Capanga.glb',new Uint8Array(result))
