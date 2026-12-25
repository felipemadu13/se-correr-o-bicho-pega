import * as T from 'three'
export function studio(canvas,width,height,quality=1){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setSize(width,height,false)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(19,width/height,.1,110)
 function sun(c,p,x,y,z){
  const l=new T.DirectionalLight(c,p)
  l.position.set(x,y,z);scene.add(l);return l
 }
 const main=sun(0xffe5cb,2.48,-4,5,6)
 main.castShadow=true
 const shadow=main.shadow
 shadow.mapSize.setScalar(quality===2?2048:1024)
 Object.assign(shadow.camera,{left:-4.8,right:4.8,bottom:-5.4,top:3.8,near:.15,far:22})
 shadow.intensity=.834;shadow.bias=-.00013;shadow.normalBias=.008;shadow.radius=2
 scene.add(new T.HemisphereLight(0xffefef,0xf3b1b4,1.018))
 sun(0xffaf52,3.79,-3.3,2,-4)
 sun(0x63d5ed,2.6,4,2,-3.75)
 sun(0x9ab0df,.26,4,.75,3)
 const spot=new T.PointLight(0xffe4a6,7,16)
 spot.position.set(-3,2.1,3);scene.add(spot)
 return {renderer,camera,scene}
}
export function frame(camera,center,size,angle=0,tilt=.012){
 const z=.5*size/Math.tan(Math.PI*camera.fov/360)
 camera.position.set(center[0]+Math.sin(angle)*z,center[1]+tilt*z,center[2]+Math.cos(angle)*z)
 camera.lookAt(...center);camera.updateProjectionMatrix()
}
