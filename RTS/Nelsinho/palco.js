import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {lagoa} from './lagoa.js'
import {studio,frame} from './luz.js'
export async function palco(bytes,canvas,w,h,quality=2){
 const {scene,renderer,camera}=studio(canvas,w,h,quality)
 const {scene:model,animations}=await new GLTFLoader().parseAsync(bytes,'')
 const paint=lagoa(scene)
 const mixer=new T.AnimationMixer(model)
 const actions=animations.map(c=>mixer.clipAction(c))
 model.traverse(o=>{
  if(!o.isMesh)return
  acabamento(o.material)
  o.castShadow=!o.material.transparent;o.receiveShadow=true;o.frustumCulled=false
 })
 scene.add(model)
 const aim=(mode=0,angle=0,height=0)=>{
  const aspect=camera.aspect
  paint(aspect,mode===2)
  const [center,size]=mode===0?[[-.17,-1.836,.483],Math.max(6.68,5.91/aspect)]:mode===1?[[0,-.18,0],Math.max(2.99,2.54/aspect)]:[[0,-5.031,0],Math.max(14.39,6.64/aspect)]
  frame(camera,center,size,angle,height)
 }
 function at(j,t,mode=0,angle=0,height=0){
  mixer.stopAllAction();actions[j].play();mixer.setTime(t)
  aim(mode,angle,height);renderer.render(scene,camera)
 }
 return {scene,renderer,camera,model,actions,animations,mixer,at,aim}
}

export function acabamento(mat){
 const skin=mat.name==='pele'
 if(!skin&&!['tecido','seda'].includes(mat.name))return
 mat.customProgramCacheKey=()=>mat.name
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 ponto;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nponto=position;')
  s.fragmentShader='varying vec3 ponto;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p = ponto * ${skin?'105.0':'76.0'};
    vec2 uvWeave = vec2(p.x + p.z * 0.79, p.y + p.z * 0.41);
    float d = max(fwidth(uvWeave.x),fwidth(uvWeave.y));
    vec3 q = fract(floor(1.7*p)*vec3(0.1031,0.1030,0.0973));
    q+=dot(q,q.yzx+33.33);
    float fleck = fract((q.x+q.y)*q.z)-.5;
    float weave = cos(6.283*uvWeave.x)*.61+sin(6.283*uvWeave.y)*.39;
    diffuseColor.rgb *= 1.0 + ${skin?'0.064':'0.105'} * fleck * (1.0-smoothstep(.53,1.49,d))
            + ${skin?'0.0':'0.061'}*weave*(1.0-smoothstep(.28,.81,d));
  `)
 }
}
