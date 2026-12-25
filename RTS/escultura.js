import * as T from 'three'

// Ateliê de miniaturas. Os volumes usam raios (não diâmetros), Y para cima e +Z para a frente.
// As peças de um mesmo acabamento são reunidas em uma única malha por articulação.
const tau=Math.PI*2, unit=new T.SphereGeometry(1,16,12), small=new T.SphereGeometry(1,10,7), cube=new T.BoxGeometry()
const finish={
 fosco:{roughness:.76},cetim:{roughness:.40},metal:{roughness:.29,metalness:.39},
 vidro:{roughness:.15,transparent:true,opacity:.29,depthWrite:false}
}
export const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex()
export const pow=(x,k)=>Math.sign(x)*Math.abs(x)**k
export const point=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)

export function atelier(name){
 const group=new T.Group(), bins=new Map(), c=new T.Color(),v=new T.Vector3(), matrix=new T.Matrix4(), normal=new T.Matrix3()
 group.name=name
 function batch(key='fosco'){
  if(!bins.has(key))bins.set(key,{p:[],c:[],i:[],n:[]})
  return bins.get(key)
 }
 function vertex(b,x,y,z,col,k=1){
  b.p.push(x,y,z);c.set(col);b.c.push(k*c.r,k*c.g,k*c.b)
 }
 function solid(geo,color,pos,r,rotation=[0,0,0],finish){
  const b=batch(finish),base=b.p.length/3
  matrix.compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rotation,'YXZ')),new T.Vector3(...r))
  normal.getNormalMatrix(matrix)
  for(let j=0;j<geo.attributes.position.count;j++){
   v.fromBufferAttribute(geo.attributes.position,j)
   const k=.925+.075*v.y
   v.applyMatrix4(matrix);vertex(b,v.x,v.y,v.z,color,k)
   v.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(normal);b.n.push(base+j,v.x,v.y,v.z)
  }
  for(const i of geo.index.array)b.i.push(base+i)
 }
 function egg(color,pos,r,rotation,finish){
  solid(Math.max(...r)<.125?small:unit,color,pos,r,rotation,finish)
 }
 const box=(...args)=>solid(cube,...args)
 // Superfície em grade, com fechamento contínuo para perfis e tubos.
 function grid(color,n,h,fn,wrap=false,finish,caps=false){
  const b=batch(finish),start=b.p.length/3,stride=wrap?n:n+1
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
   const [x,y,z,k,tint=color]=fn(i/n,j/h,i,j)
   vertex(b,x,y,z,tint,k)
   if(j&&i<n){
    const a=start+j*stride+i,d=start+j*stride+(i+1)%stride
    b.i.push(a-stride,d-stride,d,a-stride,d,a)
   }
  }
  if(caps){
   const end=start+stride*h
   for(let i=1;i<stride-1;i++)b.i.push(start,start+i+1,start+i,end,end+i,end+i+1)
  }
 }
 function loft(color,rows,exp=1,n=24,finish,warp){
  grid(color,n,rows.length-1,(u,t,i,j)=>{
   const [y,w,d,x=0,z=0,k=1]=rows[j],a=u*tau
   const p=[x+w*pow(Math.sin(a),exp),y,z+d*pow(Math.cos(a),exp),k]
   return warp?warp(p,a,j):p
  },true,finish,true)
 }
 // Curva com espessura variável. O último valor de cada ponto é o raio.
 function curl(color,knots,finish,steps=0,sides=8,flat=1){
  const path=new T.CatmullRomCurve3(knots.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.45)
  const count=steps||Math.max(5,(knots.length-1)*4)
  let bx,by,center,rad
  grid(color,sides,count,(u,t,i)=>{
   if(!i){
    center=path.getPoint(t)
    const axis=path.getTangent(t)
    if(!bx)bx=Math.abs(axis.z)<.9?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
    by=new T.Vector3().crossVectors(axis,bx).normalize()
    bx=new T.Vector3().crossVectors(by,axis).normalize()
    const f=t*(knots.length-1),j=Math.min(knots.length-2,Math.floor(f))
    rad=knots[j][3]+(knots[j+1][3]-knots[j][3])*(f-j)
   }
   const p=center.clone().addScaledVector(bx,rad*flat*Math.cos(tau*u)).addScaledVector(by,rad*Math.sin(tau*u))
   return [p.x,p.y,p.z]
  },true,finish,true)
 }
 function band(color,a,b,r1,r2=r1,finish){
  curl(color,[[...a,r1],[...b,r2]],finish,2,16)
 }
 function panel(color,pts,finish){
  const b=batch(finish),start=b.p.length/3
  for(const [x,y,z,k] of pts)vertex(b,x,y,z,color,k)
  for(let j=1;j<pts.length-1;j++)b.i.push(start,start+j,start+j+1)
 }
 function done(){
  for(const [style,{p,c,i,n}] of bins){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals()
   for(let k=0;k<n.length;k+=4)g.attributes.normal.setXYZ(n[k],n[k+1],n[k+2],n[k+3])
   const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,...finish[style]})
   const mesh=new T.Mesh(g,m);mesh.name=name+' · '+style;m.name=style
   group.add(mesh)
  }
  return group
 }
 return {loft,grid,egg,box,curl,band,panel,done}
}
