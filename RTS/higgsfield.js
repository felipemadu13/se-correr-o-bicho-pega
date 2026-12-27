import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {figurines} from './capanga.js'
import {colors} from './map.js'

const nomes=['Malandro','Paredao','Motoqueira','Veterano','Olheira']
const loader=new GLTFLoader()
let biblioteca
export function acervo(){
 if(!biblioteca)biblioteca=JSON.parse(document.getElementById('pecas-3d')?.textContent||'{}')
 return biblioteca
}
export async function abrir(nome){
 const dados=acervo()[nome]
 if(!dados)throw Error('Modelo ausente '+nome)
 const bytes=atob(dados),bin=new Uint8Array(bytes.length)
 for(let i=0;i<bin.length;i++)bin[i]=bytes.charCodeAt(i)
 const {scene}=await loader.parseAsync(bin.buffer,'')
 scene.name=nome;scene.updateMatrixWorld(true)
 scene.traverse(m=>{
  if(!m.isMesh)return
  m.castShadow=m.receiveShadow=true
  for(const mat of [m.material].flat()){
   mat.roughness=.88;mat.metalness=0
   if(mat.map)mat.map.anisotropy=4
  }
 })
 return scene
}
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const quat=()=>new T.Quaternion()
const equipes=colors.map(c=>new T.Color(c).getHex())
// Troca o tecido amarelo sem tingir a textura inteira.
function cores(mat,cor){
 const m=mat.clone()
 if(cor===equipes[0])return m
 const tinta=new T.Color(cor)
 m.customProgramCacheKey=()=>'camisa-lagoa'
 m.onBeforeCompile=sh=>{
  sh.uniforms.tecido={value:tinta}
  sh.fragmentShader='uniform vec3 tecido;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'vec3 texel=diffuseColor.rgb;',
   'float ouro=smoothstep(.315,.56,texel.g/max(.0001,texel.r))*(1.-smoothstep(.92,1.,texel.g/max(.0001,texel.r)))*(1.-smoothstep(.32,.63,texel.b/max(.0001,texel.g)))*smoothstep(.021,.165,texel.r);',
   'diffuseColor.rgb=mix(texel,tecido*(.12+texel.r*.98),ouro);'
  ].join('\n'))
 }
 return m
}
function articula(modelo,tipo){
 let corpo
 const ossos={}
 modelo.traverse(m=>{
  if(m.isSkinnedMesh)corpo=m
  if(m.isBone)ossos[m.name.replace(/^mixamorig:?/,'')]=m
 })
 if(!corpo||!ossos.Hips)throw Error('Esqueleto ausente '+modelo.name)
 function aponta(inicio,fim,x,y,z){
  const a=ossos[inicio],b=ossos[fim]
  const dir=b.getWorldPosition(vec()).sub(a.getWorldPosition(vec())).normalize()
  const delta=quat().setFromUnitVectors(dir,vec(x,y,z).normalize())
  const pai=a.parent.getWorldQuaternion(quat())
  a.quaternion.premultiply(pai.clone().invert().multiply(delta).multiply(pai))
 }
 const juntas=[]
 for(let lado of [-1,1]){
  const d=lado===1?'Left':'Right'
  aponta(d+'Arm',d+'ForeArm',lado*[.19,.38,.33,.23,.22][tipo],-1,-.055)
  const dobrado=tipo===3||tipo===2||tipo===4&&lado===1
  aponta(d+'ForeArm',d+'Hand',dobrado?-.46*lado:.044*lado,dobrado?-.53:-1,dobrado?.75:.25)
  for(const [osso,id] of [['Arm',0],['ForeArm',1],['UpLeg',2],['Leg',3]]){
   const b=ossos[d+osso],axis=vec(1,0,0).applyQuaternion(b.parent.getWorldQuaternion(quat()).invert())
   juntas.push({b,axis,rot:b.quaternion.clone(),lado,id})
  }
 }
 modelo.updateMatrixWorld(true);corpo.skeleton.update()
 const dq=quat()
 function movimento(passo,pose){
  for(let {b,axis,rot,lado,id} of juntas){
   const soco=lado>0?pose?.strike:pose?.guard
   const giro=id===0?(soco??.43*lado*passo):
    id===1?(pose?-.56*Math.max(0,1+pose.strike*.58):-.13*Math.abs(passo)):
    id===2?-.48*lado*passo:.47*Math.max(0,lado*passo)
   b.quaternion.copy(rot).premultiply(dq.setFromAxisAngle(axis,giro))
  }
 }
 return {modelo,corpo,movimento}
}
// A pose de espera é calculada uma vez. O rig completo fica reservado a marcha e combate.
function estatua(corpo){
 const g=corpo.geometry.clone(),p=g.getAttribute('position'),v=vec()
 for(let i=0;i<p.count;i++){
  corpo.getVertexPosition(i,v).applyMatrix4(corpo.matrixWorld)
  p.setXYZ(i,v.x,v.y,v.z)
 }
 g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight')
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
export function elenco(world,atualizar){
 const antigo=figurines(world),base=new T.Object3D(),tipos=[]
 let miliciano=null
 const grupo=new T.Group();grupo.name='Elenco Higgsfield';world.add(grupo)
 const raiz=document.documentElement
 // Carregamento independente: a milícia não pertence a nenhuma família e não é tingida.
 raiz.dataset.milicia='reserva'
 if(acervo().Miliciano)abrir('Miliciano').then(src=>{
  const {corpo}=articula(src,0)
  miliciano={src,geo:estatua(corpo),materiais:[corpo.material],lotes:new Map(),pool:[],usados:0}
  raiz.dataset.milicia='modelo';atualizar()
 }).catch(e=>{console.warn('Miliciano de reserva',e)})
 if(nomes.every(n=>acervo()[n])){
  Promise.all(nomes.map(abrir)).then(modelos=>{
   const prontos=modelos.map((src,i)=>{
    const {corpo}=articula(src,i)
    const geo=estatua(corpo),materiais=equipes.map(c=>cores(corpo.material,c))
    return {src,geo,materiais,lotes:new Map(),pool:[],usados:0}
   })
   tipos.push(...prontos)
   raiz.dataset.capangas='5';atualizar()
  }).catch(e=>{raiz.dataset.capangas='reserva';console.warn('Elenco de reserva',e)})
 }
 function place(x,y,z,s,yaw,fall,passo,c,variante,pose){
  const mil=variante===-1,time=mil?0:equipes.indexOf(new T.Color(c).getHex()),tipo=mil?0:variante%5
  const t=mil?miliciano:tipos[tipo]
  if(!t||time<0)return antigo.place(x,y,z,mil?s*.8:s,yaw,fall,passo,c,variante,pose)
  const tam=s*1.09
  if(pose||Math.abs(passo)>.001){
   let a=t.pool[t.usados]
   if(!a){
    const modelo=clone(t.src)
    a=articula(modelo,tipo);a.corpo.frustumCulled=false
    t.pool.push(a);grupo.add(modelo)
   }
   t.usados++
   a.modelo.visible=true;a.corpo.material=t.materiais[time]
   a.modelo.position.set(x,y,z);a.modelo.rotation.set(fall,yaw,0,'YXZ')
   a.modelo.scale.setScalar(tam);a.movimento(passo,pose)
  }else{
   let lote=t.lotes.get(time)
   if(!lote){
    const mesh=new T.InstancedMesh(t.geo,t.materiais[time],48)
    mesh.name=mil?'Miliciano':nomes[tipo]+' '+time;mesh.castShadow=mesh.receiveShadow=true
    mesh.frustumCulled=false;mesh.count=0;grupo.add(mesh)
    lote={mesh,qtd:0};t.lotes.set(time,lote)
   }
   base.position.set(x,y,z);base.rotation.set(fall,yaw,0,'YXZ');base.scale.setScalar(tam);base.updateMatrix()
   lote.mesh.setMatrixAt(lote.qtd++,base.matrix)
  }
 }
 function finish(){
  antigo.finish()
  for(const t of (miliciano?[...tipos,miliciano]:tipos)){
   for(const lote of t.lotes.values()){
    lote.mesh.count=lote.qtd;lote.mesh.visible=lote.qtd>0
    if(lote.qtd)lote.mesh.instanceMatrix.needsUpdate=true
    lote.qtd=0
   }
   for(let i=t.usados;i<t.pool.length;i++)t.pool[i].modelo.visible=false
   t.usados=0
  }
 }
 return {place,finish}
}
