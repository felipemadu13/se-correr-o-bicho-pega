import * as T from 'three'
import {wards,colors,HEX_RADIUS} from './map.js'

// Cada vértice pertence a, no máximo, três bairros. No perímetro de uma
// família existe exatamente uma saída por vértice, inclusive ao redor da lagoa.
export function perimeters(teams,team){
 const next=new Map(),loops=[]
 for(const w of wards)if(teams[w.id]===team){
  w.sides.forEach((id,i)=>{
   if(teams[id]!==team)next.set(w.poly[i].join(),w.poly[(i+1)%6])
  })
 }
 while(next.size){
  let key=next.keys().next().value
  const loop=[]
  while(next.has(key)){
   const point=next.get(key)
   next.delete(key);loop.push(point);key=point.join()
  }
  loops.push(loop)
 }
 return loops
}

// As faixas acompanham o perímetro por dentro. Usar a bissetriz em cada
// encontro mantém a largura tanto nas quinas externas quanto nas internas.
function ribbons(){
 const xyz=[],rgba=[],indices=[],ink=new T.Color()
 function vertex(x,z,color,alpha){
  xyz.push(x,0,z);ink.set(color);rgba.push(ink.r,ink.g,ink.b,alpha)
 }
 function fill(w,color,alpha){
  const start=xyz.length/3
  for(const [x,z] of w.poly)vertex(x,z,color,alpha)
  for(let i=1;i<5;i++)indices.push(start,start+i,start+i+1)
 }
 function outline(points,bands,round){
  const start=xyz.length/3,n=points.length,width=bands.length
  for(let i=0;i<n;i++){
   const [x,z]=points[i],[a,b]=points[(i+n-1)%n],[c,d]=points[(i+1)%n]
   const nx=(b-d)/(1.5*HEX_RADIUS),nz=(c-a)/(1.5*HEX_RADIUS)
   for(let j=0;j<=5;j++){
    const t=j/5,p=(1-t)**2*round/HEX_RADIUS,q=t*t*round/HEX_RADIUS
    for(const [inset,color,alpha] of bands)
     vertex(x+nx*inset+(a-x)*p+(c-x)*q,z+nz*inset+(b-z)*p+(d-z)*q,color,alpha)
   }
  }
  const end=xyz.length/3
  for(let i=start;i<end;i+=width){
   const j=i+width===end?start:i+width
   for(let k=0;k<width-1;k++)
    indices.push(i+k,j+k,i+k+1,i+k+1,j+k,j+k+1)
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  g.setIndex(indices)
  return g
 }
 return {fill,outline,geometry}
}

const shade=0x11242b,ivory=0xfff5cf
export function borders(world){
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  side:T.DoubleSide,forceSinglePass:true})
 function layer(order){
  const mesh=new T.Mesh(new T.BufferGeometry(),material)
  mesh.renderOrder=order;mesh.position.y=.128;mesh.visible=false;world.add(mesh)
  return mesh
 }
 const territory=layer(3),selection=layer(4),pointer=layer(5)
 // Os dois realces se deslocam sem recriar a geometria.
 for(const mesh of [selection,pointer]){
  const shape=ribbons(),w=wards[0],active=mesh===selection
  const local=w.poly.map(([x,z])=>[x-w.x,z-w.z])
  const color=active?0xffda5f:0xffffff
  shape.fill({poly:local},color,active?.041:.102)
  shape.outline(local,[[.53,shade,0],[.63,shade,.93],[.70,color,1],
   [.84,color,1],[.91,ivory,.95],[.98,shade,.54],[1.1,color,.2],[1.72,color,0]],.54)
  mesh.geometry=shape.geometry()
 }
 function place(mesh,id){
  const w=wards[id]
  mesh.visible=!!w
  if(w)mesh.position.set(w.x,.133,w.z)
 }
 const previous=wards.map(()=>-1)
 return (teams,sel,hover)=>{
  place(selection,sel);place(pointer,hover===sel?-1:hover)
  if(teams.every((t,i)=>t===previous[i]))return
  const shape=ribbons()
  for(const w of wards){
   const t=teams[w.id];previous[w.id]=t
   if(t>=0)shape.fill(w,colors[t],[.155,.255,.32,.22][t])
  }
  for(let t=0;t<colors.length;t++){
   const c=colors[t],light=t===2?0xc6c8ff:ivory
   for(const loop of perimeters(teams,t)){
    shape.outline(loop,[[.005,t===2?light:shade,.89],[.105,t===2?light:shade,.92],
     [.13,c,1],[.36,c,1],[.43,light,t===2?.98:.64],[.49,c,.59],
     [.97,c,.29],[1.93,c,0]],1.16)
   }
  }
  territory.geometry.dispose();territory.geometry=shape.geometry()
  territory.visible=teams.some(t=>t>=0)
 }
}
