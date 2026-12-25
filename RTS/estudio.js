import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {elenco,angles} from './bicheiros.js'
import {studio,frame} from './Nelsinho/luz.js'
import {lagoa} from './Nelsinho/lagoa.js'
import {acabamento} from './Nelsinho/palco.js'

export function estudio(){
 const canvas=document.createElement('canvas')
 const {scene,camera,renderer}=studio(canvas,512,512,1)
 const paint=lagoa(scene),loader=new GLTFLoader()
 let bg=null
 const load=async bytes=>{
  const {scene:model,animations}=await loader.parseAsync(bytes,'')
  const mixer=new T.AnimationMixer(model)
  const actions=animations.map(a=>mixer.clipAction(a))
  model.traverse(o=>{
   if(!o.isMesh)return
   acabamento(o.material);o.castShadow=!o.material.transparent;o.receiveShadow=true;o.frustumCulled=false
  })
  function dispose(){
   mixer.stopAllAction();mixer.uncacheRoot(model)
   model.traverse(o=>{
    if(o.isMesh){o.geometry.dispose();o.material.dispose();o.skeleton.dispose()}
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
  const crown=elenco[i].top-1.2
  let [center,size]=mode===2?[[0,-5+.5*crown,0],14.25+crown]:
   mode===1?[[0,-.24+.43*crown,0],3.21+crown]:
   mode===3?[[0,-.271+.29*crown,.2],3.38+.75*crown]:
   [[i===0?-.14:0,-1.8+.42*crown,.32],Math.max(6.71+crown,6.18/camera.aspect)]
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
