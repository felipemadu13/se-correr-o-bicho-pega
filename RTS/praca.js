import * as T from 'three'
import {HEX_RADIUS} from './map.js'

const pi=Math.PI
const disk=new T.CircleGeometry(5.14,112).rotateX(-pi/2)
const curb=new T.CylinderGeometry(5.45,5.51,.1,112)
const border=new T.RingGeometry(5.14,5.41,112).rotateX(-pi/2)
const rim=new T.RingGeometry(5.09,5.14,112).rotateX(-pi/2)
const sidewalk=new T.RingGeometry(5.42,5.94,112).rotateX(-pi/2)
const gutter=new T.RingGeometry(5.93,6.01,112).rotateX(-pi/2)
const hex=new T.CylinderGeometry(HEX_RADIUS,HEX_RADIUS,.97,6)
const rock=new T.DodecahedronGeometry(.5)
const lamp=new T.SphereGeometry(.5,12,8)
const light=0xffe2a0,iron=0x294146

function pier(x,z,yaw,kit){
 const {box,add,cyl,rand}=kit,s=Math.sin(yaw),c=Math.cos(yaw)
 for(let j=0;j<13;j++){
  const t=j*.34+.12
  box(x+s*t,-.17,z+c*t,1.85,.16,.32,rand()>.5?0xb17c50:0xa16f49,yaw)
  if(j%5===1)for(const k of [-.79,.79]){
   const a=x+s*t+c*k,b=z+c*t-s*k
   add(cyl,a,-.35,b,.17,1.56,.17,0x63402c)
   add(cyl,a,.33,b,.187,.09,.187,0xdac49c)
  }
 }
}

function waterfront(w,kind,kit,edges){
 const {add,box,cyl,mat,rand}=kit
 const x=w.x,z=w.z
 add(hex,x,-.49,z,1,1,1,0x897b68,0,0,0,mat.stone)
 w.poly.forEach(([a,b],i)=>{
  if(w.sides[i]>=0)return
  const [A,B]=w.poly[(i+1)%6]
  const mx=(a+A)/2,mz=(b+B)/2,angle=Math.atan2(A-a,B-b)
  const nx=Math.cos(angle),nz=-Math.sin(angle)
  const local=(t,d)=>[mx-nz*t+nx*d,mz+nx*t+nz*d]
  const dock=({4:3,10:1,14:5,1:3,0:5})[w.id]===i
  if(!dock&&['coast','beach','cliff','lookout','bay'].includes(kind)){
   // A areia e as pedras avançam um pouco sobre a água, sem ampliar a área jogável.
   const beach=kind==='coast'||kind==='beach',parts=24,points=[],tones=[],uv=[]
   const shade=new T.Color()
   let last
   for(let j=0;j<=parts;j++){
    const t=j/parts,s=(t-.5)*HEX_RADIUS,bulge=Math.sin(t*pi)
    const dist=.18+bulge*((beach?1.88:.86)+.31*Math.sin(9*t+i)+.16*Math.sin(16*t+w.id))
    const end=local(s,dist)
    if(last)edges.push([...last,...end])
    last=end
    const coast=(d,y,c,alpha=1)=>{
     const [u,v]=local(s,d)
     points.push(u,y,v);uv.push(u/5.48,v/5.48)
     shade.set(c);tones.push(shade.r,shade.g,shade.b,alpha)
    }
    coast(-.76*bulge-.04,.024,beach?0xffe5ad:0x8eab5d,0)
    coast(0,.021,beach?0xffe4a9:0x9ba950)
    coast(dist*.66,-.21,beach?0xffde9b:0xbda774)
    coast(dist,-.88,beach?0xd5a372:0x83745f)
    if(j%3===1&&(!beach||bulge<.5)){
     const [u,v]=local(s,dist*.69),r=.49+rand()*.84
     add(rock,u,-.47,v,r*1.25,r*1.31,r*1.58,rand()<.55?0x807c68:0x535e52,rand()*pi,rand())
    }
   }
   const g=new T.BufferGeometry(),index=[]
   for(let j=0;j<parts;j++)for(let k=0;k<3;k++){
    let p=j*4+k;index.push(p,p+4,p+1,p+1,p+4,p+5)
   }
   g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(tones,4));g.computeVertexNormals()
   const bank=new T.Mesh(g,mat.turf);bank.receiveShadow=true;bank.renderOrder=-1;kit.world.add(bank)
  }else{
   edges.push([a,b,A,B])
   box(mx,-.414,mz,.66,.83,10.51,0x8f8274,angle,0,0,mat.stone)
   box(mx,.018,mz,.75,.088,10.54,0xe2d4b3,angle)
   if(dock)pier(mx+nx*.33,mz+nz*.33,angle+pi/2,kit)
   for(let j=-5;j<=5;j++){
    if(dock&&Math.abs(j)<1.1)continue
    const [u,v]=local(j,.38+rand()*.32),r=.44+rand()*.65
    add(rock,u,-.68,v,r,.42+rand()*.65,r*1.26,rand()<.55?0x6e766a:0x545953,rand()*pi,rand())
    if(j%2===0){
     const [p,q]=local(j,0)
     add(cyl,p,.226,q,.15,.36,.15,iron)
     add(cyl,p,.408,q,.21,.08,.21,0xd5b680)
    }
   }
  }
 })
}

export function plaza(w,kind,kit,edges){
 const {add,box,cyl,ball,mat,contact,world,rand}=kit,x=w.x,z=w.z+.85
 waterfront(w,kind,kit,edges)
 add(sidewalk,x,.049,z,1,1,1,0xf1d8b1,0,0,0,mat.stone)
 add(gutter,x,.048,z,1,1,1,0x917866)
 add(curb,x,.054,z,1,1,1,0xb29163)
 add(disk,x,.112,z,1,1,1,0xffffff,0,0,0,mat.mosaic)
 add(rim,x,.119,z,1,1,1,0xf0c788,0,0,0,mat.iron)
 const ring=new T.Mesh(border,new T.MeshLambertMaterial())
 ring.position.set(x,.12,z);ring.receiveShadow=true;world.add(ring)
 for(const s of [-1,1]){
  const a=x+s*6.3,b=z+2.48
  contact(a,b,.95,.87)
  for(const [h,r,l] of [[.2,.32,.38],[.46,.235,.21],[1.17,.098,1.38],[1.92,.17,.17],[2.04,.38,.09],[2.42,.4,.075],[2.51,.105,.16]]){
   add(cyl,a,h,b,r,l,r,iron)
  }
  add(lamp,a,2.23,b,.37,.41,.37,light,0,0,0,mat.glow)
  kit.lamp(a,2.23,b,1.81)
  const px=x+s*4.78,pz=z+5.11
  contact(px,pz,2.98,1.11)
  box(px,.158,pz,1.82,.3,.69,0xa4623e)
  box(px,.33,pz,1.98,.11,.76,0xe0b57d)
  box(px,.393,pz,1.85,.03,.62,0x503d2d)
  for(let i=-4;i<=4;i++){
   const u=px+.19*i,v=pz+rand()*.25-.125
   add(ball,u,.48,v,.49,.36+rand()*.19,.49,i%2?0x568039:0x38582f)
   add(ball,u,.685+rand()*.09,v,.17,.13,.18,i%3?0xe74335:0xffca48)
  }
  // Bancos de ripas.
  const bx=x+s*1.01,bz=z+5.84
  contact(bx,bz,2.64,1.25)
  for(const k of [-1,1]){
   box(bx+k*.72,.21,bz,.094,.42,.58,iron)
   box(bx+k*.72,.65,bz+.26,.082,.72,.09,iron,0,.14)
  }
  for(let i=-1;i<=1;i++){
   box(bx,.451,bz+i*.173,1.72,.08,.144,0x98522e)
   box(bx,.788+i*.148,bz+.28+i*.02,1.72,.124,.076,0xaa6439,0,.14)
  }
 }
 return ring
}
