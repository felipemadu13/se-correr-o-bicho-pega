import * as T from 'three'
import {wards} from './map.js'
import {districts} from './bairro.js'
import {randomStream} from './materiais.js'

// Posições e texturas usam coordenadas da cidade. Nos dois lados de uma
// divisa, o piso recebe a mesma mistura dos bairros ao redor.
const parks=new Set(['cliff','lookout','orchard','bay','stadium'])
const sand=new Set(['beach','coast'])
const smooth=T.MathUtils.smoothstep
function surface(material,world,y,repeat){
 const points=[],uv=[],colors=[],indices=[],ink=new T.Color()
 const alpha=material.transparent
 function point(x,z,c,a=1){
  const id=points.length/3
  points.push(x,y,z);uv.push(x/repeat,z/repeat)
  ink.set(c);colors.push(ink.r,ink.g,ink.b)
  if(alpha)colors.push(a)
  return id
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,alpha?4:3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  mesh.receiveShadow=true
  if(alpha)mesh.renderOrder=-2
  world.add(mesh)
 }
 return {point,indices,finish}
}

function terrain({mat,world}){
 const stone=surface(mat.floor,world,.011,5.48),nature=surface(mat.turf,world,.017,5.48)
 const palette=districts.map(([type,color])=>({
  color:new T.Color(color),grass:parks.has(type)?1:type==='hill'?.52:.13,
  sand:sand.has(type)?1:0
 }))
 const ground=new T.Color(),leaf=new T.Color(),straw=new T.Color(0xf7d99a)
 const n=21
 function sample(x,z){
  let sum=0,grass=0,beach=0
  ground.set(0)
  for(const w of wards){
   const d2=(x-w.x)**2+(z-w.z)**2
   if(d2>=196)continue
   const weight=(1-d2/196)**2,base=palette[w.id]
   sum+=weight;grass+=weight*base.grass;beach+=weight*base.sand
   ground.r+=weight*base.color.r;ground.g+=weight*base.color.g;ground.b+=weight*base.color.b
  }
  const ripple=.12*Math.sin(.81*x+.32*z)+.11*Math.sin(.9*z-.28*x)+.07*Math.cos(x*1.94+z*1.33)
  const fleck=.08*Math.sin(x*179+z*413)
  ground.multiplyScalar((1.08+.24*ripple+fleck)/sum)
  leaf.set(0x739246).lerp(straw,smooth(beach/sum,.04,.63)).multiplyScalar(1.12+ripple+fleck)
  const blend=smooth((grass+beach)/sum+ripple,.23,.91)
  nature.point(x,z,leaf,blend)
  return stone.point(x,z,ground)
 }
 for(const w of wards)for(let k=0;k<6;k++){
  const [ax,az]=w.poly[k],[bx,bz]=w.poly[(k+1)%6]
  let prev=[]
  for(let i=0;i<=n;i++){
   const row=[]
   for(let j=0;j<=i;j++){
    const x=((n-i)*w.x+(i-j)*ax+j*bx)/n,z=((n-i)*w.z+(i-j)*az+j*bz)/n
    row.push(sample(x,z))
    if(j>0)stone.indices.push(prev[j-1],row[j],row[j-1])
    if(j>0&&j<i)stone.indices.push(prev[j-1],prev[j],row[j])
   }
   prev=row
  }
 }
 // Os índices coincidem porque cada amostra cria os dois vértices juntos.
 for(const index of stone.indices)nature.indices.push(index)
 stone.finish();nature.finish()
}

// Uma curva por ligação, sempre de oeste a leste ou do norte ao sul.
// Os acessos diagonais contornam as fachadas no fundo das praças.
export function streetPlan(){
 const roads=[]
 for(const a of wards)for(const id of a.links){
  const b=wards[id],flat=b.z===a.z
  if(flat?b.x<a.x:b.z<a.z)continue
  const dir=Math.sign(b.x-a.x)
  const p=(w,x,z)=>new T.Vector2(w.x+dir*x,w.z+z)
  const curve=flat?new T.CubicBezierCurve(
   p(a,4.92,-.17),p(a,8.16,-.53),p(b,-8.1,.08),p(b,-4.92,-.23)
  ):new T.CubicBezierCurve(
   p(a,2.43,5.09),p(a,3.57,7.8),p(b,-6.12,-6.29),p(b,-3.55,-2.72)
  )
  const trail=(parks.has(districts[a.id][0])||parks.has(districts[b.id][0]))&&
   ![a.id,b.id].includes(12)&&!flat
  roads.push({a,b,curve,trail})
 }
 return roads
}

function avenues(kit,city,rand){
 const {mat,world,box}=kit,road=surface(mat.street,world,.029,4)
 for(const {a,b,curve,trail} of streetPlan()){
  const width=trail?.63:.79
  const stripes=trail?[
   [-1,0x825839],[-.88,0xffe2af],[-.77,0xffd894],[-.76,0xd69d68],[.76,0xd69d68],
   [.77,0xffd894],[.88,0xffe2af],[1,0x825839]
  ]:[
   [-1.24,0x7e735f],[-1.16,0xffebc5],[-1,0xddcbb2],[-.97,0x454449],
   [-.86,0x66656a],[0,0x59595c],[.86,0x66656a],[.97,0x454449],[1,0xddcbb2],
   [1.16,0xffebc5],[1.24,0x7e735f]
  ]
  const n=24
  for(let j=0;j<=n;j++){
   const t=j/n,v=curve.getPoint(t),d=curve.getTangent(t)
   for(let k=0;k<stripes.length;k++){
    const [s,c]=stripes[k],i=road.point(v.x+d.y*s*width,v.y-d.x*s*width,c)
    if(k&&j){
     const last=i-stripes.length
     road.indices.push(last-1,i-1,i,last-1,i,last)
    }
   }
  }
  if(trail)continue
  const place=(t,dist,add)=>{
   const p=curve.getPointAt(t),d=curve.getTangentAt(t)
   add(p.x+d.y*dist,p.y-d.x*dist,Math.atan2(d.x,d.y))
  }
  for(let i=0;i<5;i++)place(.29+.105*i,0,(x,z,angle)=>box(x,.035,z,.052,.009,.43,0xffd581,angle))
  for(const t of [.195,.805])for(let k=-2;k<=2;k++)
   place(t,k*.27,(x,z,angle)=>box(x,.035,z,.136,.01,.49,0xfff5d4,angle))
  if((a.id+b.id)%3===0)place(.39+rand()*.22,.38,(x,z,angle)=>city.car(x,z,angle))
 }
 road.finish()
}

function gardens({add,ball,contact},city,rand){
 // Cada encontro de três bairros recebe um único conjunto de árvores e
 // canteiros. Os pontos são compartilhados mesmo se uma família mudar.
 const corners=new Map()
 for(const w of wards)for(const p of w.poly){
  const key=p.join()
  if(!corners.has(key))corners.set(key,{p,types:[]})
  corners.get(key).types.push(districts[w.id][0])
 }
 for(const {p:[x,z],types} of corners.values()){
  const green=types.some(t=>parks.has(t)),beach=types.some(t=>sand.has(t))
  if(types.length<3)continue
  if(beach)city.palm(x-.22,z,3.04+rand())
  else city.tree(x+.1,z-.14,(green?2.62:1.65)+rand()*.76)
  if(green)city.tree(x-1.52,z+.41,1.82+rand())
  for(let i=0;i<10;i++){
   const a=i*2.4,r=.56+rand()*1.13,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,d=.49+rand()*.71
   contact(u,v,d*1.82,d*1.6)
   add(ball,u,d*.23,v,d,d*.79,d*1.2,[0x607d37,0x437552,0x88a944][i%3],a)
   if(i%3===0)add(ball,u,d*.61,v,.24,.17,.21,i%2?0xff9a46:0xffdb81)
  }
 }
}

export function landscape(kit,city){
 const rand=randomStream(1749)
 terrain(kit)
 avenues(kit,city,rand)
 gardens(kit,city,rand)
}
