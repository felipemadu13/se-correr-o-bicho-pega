import {bicheiro} from './bicheiros.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'

// Só constrói o personagem em uso. O mapa e os controles continuam ativos durante a geração.
self.onmessage=async({data:i})=>{
 try{
  const {group,clips}=bicheiro(i)
  const bytes=await new GLTFExporter().parseAsync(group,{binary:true,animations:clips})
  self.postMessage({i,bytes},[bytes])
 }catch(error){self.postMessage({i,error:String(error)})}
}
