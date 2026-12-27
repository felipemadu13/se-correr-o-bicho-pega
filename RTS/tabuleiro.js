import * as T from 'three'
import {wards} from './map.js'
import {scenery} from './bairro.js'
import {plaza} from './praca.js'
import {materials,randomStream} from './materiais.js'
import {ocean,sailboats} from './mar.js'
import {borders} from './fronteiras.js'
import {landscape} from './paisagem.js'
import {marcos,instalarMarcos} from './edificios.js'

export function board(world,atualizar){
 const mat=materials(),rand=randomStream(1987)
 const block=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16)
 const cone=new T.CylinderGeometry(.015,.5,1,12),ball=new T.DodecahedronGeometry(.5)
 const pad=new T.PlaneGeometry().rotateX(-Math.PI/2)
 const batches=new Map(),transform=new T.Object3D(),color=new T.Color()
 // Isola apenas os marcos substituíveis. A cidade permanece visível durante a carga.
 let marco=null
 const reservas=new Map()
 function add(geo,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,material=mat.paint){
  const key=geo.id+':'+material.id+':'+marco
  if(!batches.has(key))batches.set(key,{geo,material,items:[],id:marco})
  transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz,'YXZ');transform.scale.set(w,h,d);transform.updateMatrix()
  batches.get(key).items.push([transform.matrix.clone(),c])
 }
 const box=(...a)=>add(block,...a)
 function contact(x,z,width,depth,y=.015,angle=0){
  add(pad,x,y<0?y:.055,z,width,1,depth,0xffffff,angle,0,0,mat.shade)
 }
 const flare=new T.PlaneGeometry()
 function lamp(x,y,z,r){
  add(pad,x,.061,z,4.3,1,4.3,0xffda9b,0,0,0,mat.halo)
  add(flare,x,y,z,r,r,1,0xffffff,0,-.81,0,mat.halo)
 }
 const kit={add,box,rand,contact,block,cyl,cone,ball,mat,world,lamp,
  marco(id){marco=marcos.has(id)?id:null}}
 const city=scenery(kit),edges=[]
 const rings=wards.map(w=>plaza(w,city.build(w),kit,edges))
 landscape(kit,city)
 const sea=ocean(world,edges),boats=sailboats(world,kit)
 const territories=borders(world)
 for(const {geo,material,items,id} of batches.values()){
  const mesh=new T.InstancedMesh(geo,material,items.length)
  items.forEach(([m,c],i)=>{
   mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))
  })
  mesh.receiveShadow=!material.transparent&&material!==mat.glow
  mesh.castShadow=mesh.receiveShadow&&material!==mat.mosaic
  mesh.matrixAutoUpdate=false;world.add(mesh)
  if(id!==null){
   if(!reservas.has(id))reservas.set(id,[])
   reservas.get(id).push(mesh)
  }
 }
 batches.clear()
 instalarMarcos(world,wards,reservas,mat,atualizar)
 return {rings,mat,pad,territories,animate(time,night){sea(time,night);boats(time)}}
}
