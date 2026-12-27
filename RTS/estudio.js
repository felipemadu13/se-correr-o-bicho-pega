import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {acoes,angles} from './acoes-bicheiros.js'
import {studio,frame} from './Nelsinho/luz.js'
import {lagoa} from './Nelsinho/lagoa.js'

export function estudio(){
 const canvas=document.createElement('canvas')
 const {scene,camera,renderer}=studio(canvas,512,512,1)
 const paint=lagoa(scene),loader=new GLTFLoader()
 let bg=null
 const load=async (bytes,i)=>{
  const {scene:model,animations:[gesto]}=await loader.parseAsync(bytes,'')
  const animations=acoes(model,gesto,i)
  const bounds=new T.Box3().setFromObject(model,true)
  const scale=12.6/(bounds.max.y-bounds.min.y)
  model.scale.setScalar(scale)
  model.position.y=-11.25-bounds.min.y*scale
  const mixer=new T.AnimationMixer(model)
  const actions=animations.map(a=>mixer.clipAction(a))
  model.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   m.roughness=.86;m.metalness=0
   if(m.map)m.map.anisotropy=4
   o.castShadow=o.receiveShadow=true;o.frustumCulled=false
  })
  function dispose(){
   mixer.stopAllAction();mixer.uncacheRoot(model)
   model.traverse(o=>{
    if(o.isMesh){
     o.geometry.dispose();o.material.map?.source.data?.close?.()
     o.material.map?.dispose();o.material.dispose();o.skeleton?.dispose()
    }
   })
  }
  return {model,actions,animations,mixer,dispose}
 }
 function draw(actor,i,{yaw=angles[i],mode=0,w=640,h=w,clip=0,t=0,city=true}={}){
  const {model,actions,mixer}=actor
  scene.background=bg;paint(w/h,mode===2);bg=scene.background
  if(!city)scene.background=null
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.aspect=w/h
  const crown=i===6?1.05:i===4||i===8?.27:0
  let [center,size]=mode===2?[[0,-5,0],14.25]:
   mode===1?[[0,-.11-.5*crown,.25],3.48+crown]:
   mode===3?[[0,-.31-.5*crown,.21],3.93+crown]:
   [[0,-1.61-.5*crown,.32],Math.max(6.56+crown,6.18/camera.aspect)]
  if(i===2&&mode===0)size+=.41
  frame(camera,center,size,-yaw,.006)
  mixer.stopAllAction();actions[clip].play();mixer.setTime(t)
  scene.add(model)
  renderer.render(scene,camera)
  scene.remove(model)
  return canvas
 }
 return {load,draw}
}
