import * as T from 'three'
export {T}
export const {PI,sin,cos,sqrt,abs,pow,exp,min,max,atan2}=Math
export const tau=2*PI,V=(...p)=>new T.Vector3(...p),lerp=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
export const sat=x=>min(1,max(0,x)),smooth=t=>sat(t)**2*(3-2*sat(t)),step=(a,b,t)=>smooth((t-a)/(b-a))
export const gauss=x=>exp(-x*x),sgn=(x,e)=>Math.sign(x)*abs(x)**e
export const rgb=c=>new T.Color(c),mix=(a,b,t)=>rgb(a).lerp(rgb(b),sat(t))
export function spline(rows,y){
 let j=1
 while(j<rows.length-1&&rows[j][0]<y)j++
 const l=rows[max(0,j-2)],a=rows[j-1],b=rows[j],r=rows[min(rows.length-1,j+1)]
 const h=b[0]-a[0],t=sat((y-a[0])/h),s=1-t
 return a.map((x,i)=>lerp(x,b[i],smooth(t))+s*t*h*(s*(b[i]-l[i])/(b[0]-l[0])-t*(r[i]-a[i])/(r[0]-a[0])))
}
export function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const geos=[new T.SphereGeometry(1,12,8),new T.SphereGeometry(1,28,18),new T.BoxGeometry()]
const surfaces={
 pele:[.59],cabelo:[.448],olhos:[.25],tecido:[.86],seda:[.46],couro:[.392],ouro:[.236,.68],esmalte:[.268],lentes:[.14,.05,.215],pupila:[.7],fosco:[.68]
}
export function batch(label,defaultJoint='cabeca'){
 const bins=new Map(),col=rgb(0),m=new T.Matrix4(),rot=new T.Quaternion(),nm=new T.Matrix3(),v=V()
 let bind=defaultJoint
 function bin(type){
  if(!surfaces[type])throw Error(type)
  if(!bins.has(type))bins.set(type,{p:[],index:[],colors:[],n:[],joints:[]})
  return bins.get(type)
 }
 function add(b,x,y,z,k=1,color=0xffffff){
  col.set(color)
  b.p.push(x,y,z);b.colors.push(col.r*k,col.g*k,col.b*k)
  b.joints.push(typeof bind==='function'?bind(x,y,z):bind)
 }
 function grid(type,color,n,h,fn,wrap=false,caps=false){
  const b=bin(type),start=b.p.length/3,stride=wrap?n:n+1
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
   const [x,y,z,k,tint=color]=fn(i/n,j/h,i,j)
   add(b,x,y,z,k,tint)
   if(j&&i<n){
    const a=start+j*stride+i,d=start+j*stride+(i+1)%stride
    b.index.push(a-stride,d-stride,d,a-stride,d,a)
   }
  }
  if(caps){
   const end=start+h*stride
   for(let j=1;j<stride-1;j++)b.index.push(start,start+j+1,start+j,end,end+j,end+j+1)
  }
 }
 function egg(type,c,pos,r,rotation=[0,0,0],detail=max(...r)>.084?1:0){
  const b=bin(type),base=b.p.length/3,g=geos[detail]
  m.compose(V(...pos),rotation.isQuaternion?rotation:rot.setFromEuler(new T.Euler(...rotation,'YXZ')),V(...r))
  nm.getNormalMatrix(m)
  for(let j=0;j<g.attributes.position.count;j++){
   v.fromBufferAttribute(g.attributes.position,j)
   const k=.972+.028*v.y
   v.applyMatrix4(m);add(b,v.x,v.y,v.z,k,c)
   v.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(nm);b.n.push(base+j,v.x,v.y,v.z)
  }
  for(const j of g.index.array)b.index.push(base+j)
 }
 function tube(type,c,path,flat=1,steps=0,sides=8,ref=null){
  const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.46)
  const count=steps||max(4,(path.length-1)*4)
  let x,y,center,rad
  grid(type,c,sides,count,(u,t,i)=>{
   if(!i){
    center=curve.getPoint(t)
    const axis=curve.getTangent(t)
    x??=ref?V(...ref):abs(axis.z)<.91?V(0,0,1):V(0,1,0)
    y=V().crossVectors(axis,x).normalize()
    x=V().crossVectors(y,axis).normalize()
    const f=t*(path.length-1),j=min(path.length-2,Math.floor(f))
    rad=lerp(path[j][3],path[j+1][3],f-j)
   }
   const p=center.clone().addScaledVector(x,rad*flat*cos(u*tau)).addScaledVector(y,rad*sin(u*tau))
   return [p.x,p.y,p.z,.91+.09*cos(u*tau)]
  },true,true)
 }
 function rod(type,c,a,b,r,s=r,n=16){tube(type,c,[[...a,r],[...b,s]],1,2,n)}
 function loft(type,c,rows,e=1,n=40,h=32,warp=a=>a){
  let row
  grid(type,c,n,h,(u,t,i)=>{
   if(!i)row=spline(rows,lerp(rows[0][0],rows.at(-1)[0],t))
   const [y,w,d,x=0,z=0,k=1]=row,a=u*tau
   return warp([x+w*sgn(sin(a),e),y,z+d*sgn(cos(a),e),k],a,t)
  },true,true)
 }
 function finish(){
  return Array.from(bins,([type,b])=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3));g.setIndex(b.index)
   g.computeVertexNormals()
   const norm=g.attributes.normal
   for(let k=0;k<b.n.length;k+=4)norm.setXYZ(b.n[k],b.n[k+1],b.n[k+2],b.n[k+3])
   for(let k=0;k<norm.count;k++)if(v.fromBufferAttribute(norm,k).lengthSq()<.1)norm.setXYZ(k,0,0,1)
   const [roughness,metalness=0,opacity=1]=surfaces[type]
   const mat=new T.MeshStandardMaterial({name:type,side:T.DoubleSide,vertexColors:true,roughness,metalness,opacity,transparent:opacity<1,depthWrite:opacity===1})
   const mesh=new T.SkinnedMesh(g,mat)
   mesh.name=label+'_'+type
   mesh.castShadow=opacity===1;mesh.receiveShadow=true;mesh.frustumCulled=false
   mesh.weights=b.joints
   return mesh
  })
 }
 return {grid,tube,egg,rod,loft,bind:v=>{bind=v},box:(...args)=>egg(...args,2),finish}
}
export function morphs(make,keys){
 const meshes=make({})
 for(const key of keys){
  const target=make({[key]:1})
  for(let i=0;i<meshes.length;i++){
   const g=meshes[i].geometry,d=target[i].geometry
   g.morphTargetsRelative=true
   for(const att of ['position','normal']){
    const a=g.attributes[att].array,b=d.attributes[att].array
    if(a.length!==b.length)throw Error('Topologia de '+key+' '+meshes[i].name)
    const delta=new Float32Array(a.length)
    for(let j=0;j<delta.length;j++)delta[j]=b[j]-a[j]
    const v=new T.BufferAttribute(delta,3);v.name=key
    ;(g.morphAttributes[att]??=[]).push(v)
   }
  }
 }
 for(const o of meshes)o.updateMorphTargets()
 return meshes
}
