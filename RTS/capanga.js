import * as T from 'three'

// Modelo em +Z. Cada parte mantém o próprio pivô, inclusive no GLB independente.
const gold=0xe7ab48,ink=0x16202a,bone=0xffedc4,petrol=0x174653
const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(.5,10,7),button=new T.SphereGeometry(.5,7,4)
const pi=Math.PI
export function capanga(variant=0){
 const police=variant===3,uniform=0x77705d
 const skin=[0xbb724b,0x81472c,0xd48a5d,0xa97047][variant],hair=[0x291b18,0x22191b,0x3d241b,0x241d18][variant]
 const pants=[0xf0debe,0x38475d,0xc8ae86,uniform][variant],leather=[0x603221,0x30252a,0x683624,0x262623][variant]
 const parts=[],v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),tone=new T.Color()
 let points=[],rgb=[],indices=[],normals=[]
 function vertex(x,y,z,c,light=1){
  points.push(x,y,z);tone.set(c).multiplyScalar(light);rgb.push(tone.r,tone.g,tone.b)
 }
 function part(name,team=false,pivot=0,step=0){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  geometry.translate(0,-pivot,0);geometry.computeVertexNormals()
  // Conservar as normais suaves das esferas e as quinas vivas dos acessórios.
  for(const [i,x,y,z] of normals)geometry.attributes.normal.setXYZ(i,x,y,z)
  parts.push({name,geometry,team,pivot,step})
  points=[];rgb=[];indices=[];normals=[]
 }
 function solid(g,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
  const offset=points.length/3
  m.compose(new T.Vector3(x,y,z),q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d))
  const normal=new T.Matrix3().getNormalMatrix(m)
  for(let i=0;i<g.attributes.position.count;i++){
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m)
   vertex(v.x,v.y,v.z,c,.9+.18*g.attributes.position.getY(i))
   v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normal)
   normals.push([offset+i,v.x,v.y,v.z])
  }
  for(const i of g.index.array)indices.push(offset+i)
 }
 const box=(...a)=>solid(cube,...a),egg=(...a)=>solid(oval,...a),dot=(...a)=>solid(button,...a)
 function tri(a,b,d,c){
  const base=points.length/3
  for(const p of [a,b,d])vertex(...p,c)
  indices.push(base,base+1,base+2)
 }
 function profile(c,rows,n=14){
  const start=points.length/3
  rows.forEach(([y,w,d,x=0,z=0,l=1],row)=>{
   const base=start+row*n
   for(let i=0;i<n;i++){
    const a=i*pi*2/n,u=base+i,k=base+(i+1)%n
    vertex(x+w*Math.sin(a)*.5,y,z+d*Math.cos(a)*.5,c,l)
    if(row)indices.push(u-n,k-n,k,u-n,k,u)
   }
  })
  const end=start+n*(rows.length-1)
  for(let i=1;i<n-1;i++)indices.push(start,start+i+1,start+i,end,end+i,end+i+1)
 }
 // Tecido franzido sobre o cinto e mangas com bainhas dobradas.
 profile(police?uniform:0xffffff,[
  [1.073,.51,.331,0,0,.56],[1.095,.531,.348],[1.133,.615,.432],[1.158,.59,.409,0,0,.87],
  [1.29,.602,.426],[1.542,.711,.472],[1.654,.724,.43],[1.72,.616,.356],[1.784,.302,.284]
 ],18)
 for(const s of [-1,1]){
  profile(police?uniform:0xffffff,[[1.351,.235,.279,s*.422,.018,.75],[1.414,.213,.25,s*.421,.013],
   [1.583,.239,.296,s*.384],[1.672,.208,.249,s*.337],[1.711,.103,.181,s*.293]],12)
  profile(police?0x615b4a:0xe3e2db,[[1.338,.248,.29,s*.425,.014,.7],[1.348,.259,.299,s*.425,.014],
   [1.414,.249,.284,s*.417,.016],[1.426,.229,.263,s*.417,.016,.75]],12)
 }
 part('Camisa',!police)
 profile(skin,[[1.564,.245,.244],[1.744,.283,.282,0,.044],[1.916,.245,.254,0,.016,.66]])
 tri([-.135,1.741,.149],[0,1.633,.237],[.135,1.741,.149],skin)
 for(const s of [-1,1]){
  const face=(a,b,d,c)=>s===1?tri(a,b,d,c):tri(a,d,b,c)
  face([0,1.633,.237],[s*.128,1.635,.227],[s*.135,1.741,.149],skin)
  face([0,1.407,.249],[s*.128,1.635,.227],[0,1.633,.237],skin)
  if(police){
   face([s*.028,1.435,.261],[s*.247,1.579,.202],[s*.144,1.761,.162],0x5e594b)
   box(0x69614f,s*.17,1.445,.224,.182,.187,.036,0,0,s*.12)
   box(0x928970,s*.17,1.535,.245,.195,.05,.035,0,0,s*.12)
   dot(gold,s*.17,1.508,.265,.025,.025,.012)
   box(0x4e4b40,s*.245,1.704,.012,.19,.031,.12,-s*.2)
   dot(gold,s*.225,1.727,.045,.036,.018,.036)
   if(s===1)egg(gold,s*.17,1.62,.233,.086,.10,.021)
  }else{
  face([s*.028,1.435,.261],[s*.247,1.579,.202],[s*.144,1.761,.162],bone)
  face([s*.028,1.435,.261],[s*.144,1.761,.162],[s*.118,1.658,.235],0xce9e58)
  box(gold,s*.058,1.558,.254,.012,.216,.014,-s*.575,.151)
  for(let j=0;j<2;j++){
   const x=s*(.157+j*.062),y=1.224+j*.194,z=.188-j*.007
   const direction=-s*.44
   box(petrol,x,y,z,.012,.147,.014,direction,0,s*.39)
   for(const k of [-1,1]){
    dot(k>0?bone:petrol,x+.022*k,y-.012,z-.006*s*k,.038,.109,.016,-k*.928,0,s*.52)
    dot(k>0?petrol:bone,x+.02*s+.018*k,y+.04,z-.009*s*k-.006,.032,.079,.018,-k*.81,0,s*.49)
   }
  }
  }
 }
 if(!police){dot(gold,0,1.461,.266,.068,.083,.02);dot(0xfbe5a1,0,1.465,.274,.035,.043,.012)}
 for(const y of [1.188,1.281,1.376])dot(police?gold:bone,0,y,.226,.026,.026,.016)
 profile(pants,[[.903,.481,.293,0,0,.64],[.996,.539,.365],[1.09,.519,.35]])
 profile(leather,[[1.014,.55,.379],[1.093,.568,.394]])
 box(gold,0,1.052,.2,.145,.076,.024);box(ink,0,1.052,.215,.093,.044,.011)
 for(const k of [-1,1])box(pants,k*.148,1.052,.165,.028,.101,.028,0,0,k*.37)
 box(ink,-.286,1.049,.019,.105,.206,.138,.084)
 box(ink,-.318,1.164,-.024,.021,.099,.018)
 // Queixo, mandíbula, maçãs do rosto, testa e cabelo.
 profile(skin,[[1.782,.132,.174,0,.061,.64],[1.799,.214,.268,0,.052,.82],[1.85,.301,.32,0,.029],
  [1.949,.386,.381,0,.014],[2.019,.411,.411],[2.127,.405,.4],[2.207,.362,.36],[2.251,.252,.295]],20)
 for(const s of [-1,1]){
  egg(skin,s*.199,1.989,-.004,.069,.129,.081)
  dot(0x92472f,s*.21,1.984,.026,.029,.069,.019)
  egg(hair,s*.187,2.051,.044,.033,.175,.083,.01,-.19)
  if(police){
   egg(0xffe8cc,s*.09,2.017,.203,.112,.054,.027,0,0,s*.18)
   dot(ink,s*.09,2.017,.22,.033,.045,.019)
  }else{
  box(gold,s*.172,2.04,.116,.012,.014,.205,0,.083,-s*.357)
  egg(gold,s*.092,2.01,.205,.185,.125,.041,s*.102,0,s*.18)
  egg(ink,s*.092,2.011,.211,.175,.113,.048,s*.102,0,s*.18)
  dot(0x84a5ad,s*.088-.027,2.03,.233,.051,.011,.004,.259,0,s*.13)
  }
  egg(hair,s*.099,2.091,.187,.147,.029,.017,-s*.135,0,s*.34)
  egg(hair,s*.051,1.902,.202,.116,.039,.037,-s*.19)
  egg(hair,s*.096,1.883,.192,.034,.058,.027,s*.414)
 }
 if(!police)box(gold,0,2.031,.228,.066,.012,.014)
 egg(skin,0,1.969,.202,.058,.118,.069)
 egg(skin,0,1.937,.219,.091,.052,.056)
 egg(0x6e3327,0,1.854,.191,.115,.014,.022)
 profile(hair,[[1.944,.259,.197,0,-.113],[2.064,.409,.326,0,-.057],
  [2.156,.44,.441,0,-.018],[2.227,.429,.449,0,-.01],[2.283,.26,.343,-.027,-.024]],18)
 if(variant===1){
  for(let i=0;i<11;i++)egg(hair,.156*Math.sin(i*pi*2/11),2.188+.039*Math.sin(i),.15*Math.cos(i*pi*2/11),.183,.196,.178)
  egg(hair,0,2.253,0,.336,.185,.352)
 }else{
  if(variant===0){
   egg(hair,-.046,2.211,.111,.385,.204,.282,.169)
   egg(hair,.128,2.174,.108,.185,.173,.246,-.26)
   for(let j=0;j<5;j++)egg(0x37211b,-.144+j*.047,2.257+j*.006,.15,.044,.063,.147,-.26,-.561,.195)
  }
 }
 if(variant===2){
  // Chapéu de palha com fita escura.
  profile(0xedcd8b,[[2.159,.666,.706],[2.183,.675,.721],[2.205,.51,.539],[2.349,.45,.473],[2.367,.39,.428]],24)
  profile(0x3d3027,[[2.206,.529,.554],[2.258,.494,.518]],24)
 }
 if(police){
  // Quepe de serviço, aba e distintivo fictício da polícia de Lagoa de Maio.
  profile(0x343329,[[2.108,.448,.435],[2.166,.462,.451],[2.19,.465,.451]],24)
  profile(uniform,[[2.17,.465,.448],[2.214,.54,.51],[2.291,.56,.53],[2.335,.45,.46]],24)
  egg(0x262521,0,2.143,.245,.443,.037,.338,-.08,.12)
  box(gold,0,2.197,.235,.303,.018,.03)
  egg(gold,0,2.268,.259,.093,.095,.025)
 }
 part('Tronco')
 for(const s of [-1,1]){
  const bent=s===1
  if(bent){
   // Antebraço apoiado no cinto, relógio e dedos dobrados.
   egg(skin,.431,1.284,.017,.202,.31,.211)
   egg(skin,.389,1.185,.144,.186,.208,.424,-.218,.413,-.576)
   egg(police?0x262623:gold,.342,1.148,.232,.175,.186,.093,-.227,.396,-.576)
   dot(ink,.361,1.223,.244,.092,.037,.091,-.12,.397)
   egg(skin,.253,1.092,.284,.185,.161,.138,.228)
   for(let i=0;i<4;i++)dot(skin,.198+i*.034,1.048,.307,.042,.094,.066,.125)
   dot(skin,.192,1.137,.315,.092,.063,.062,.354)
  }else{
   profile(skin,[[.984,.138,.144,-.416,.104],[1.082,.155,.181,-.429,.073],
    [1.244,.204,.216,-.44,.029],[1.364,.192,.206,-.428,.023,.63]],12)
   egg(skin,-.406,.923,.122,.152,.203,.155)
   for(let i=0;i<4;i++)dot(skin,-.453+i*.034,.862,.146,.042,.104,.09,.16)
   dot(skin,-.35,.938,.182,.058,.109,.063,.37)
  }
  part(s<0?'Braço direito':'Braço esquerdo',false,1.363,bent?-.15:.65)
  const x=s*.156,z=s*.048
  profile(pants,[[.106,.24,.242,x,z,.59],[.139,.253,.259,x,z],[.173,.236,.243,x,z,.82],
   [.209,.256,.25,x,z],[.244,.228,.23,x,z,.86],[.469,.203,.224,x,z],[.537,.223,.246,x,z+.017],
   [.571,.222,.242,x,z,.9],[.812,.263,.31,s*.144,z*.33],[.983,.289,.358,s*.128,0,.83],[1.023,.239,.311,s*.131]],12)
  profile(0x201b1b,[[0,.226,.396,x,z+.067],[.043,.239,.412,x,z+.067]],16)
  egg(leather,x,.081,z+.069,.229,.132,.396)
  egg(leather,x,.119,z+.018,.211,.163,.263)
  if(!police)box(gold,x,.143,z+.139,.115,.019,.028)
  part(s<0?'Perna direita':'Perna esquerda',false,.968,s)
 }
 return parts
}

export function figurines(world){
 const material=new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x171310})
 const groups=[0,1,2,3].map(i=>({count:0,parts:capanga(i).map(p=>{
  const mesh=new T.InstancedMesh(p.geometry,material,180)
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh)
  return {...p,mesh}
 })}))
 const root=new T.Object3D(),joint=new T.Object3D(),matrix=new T.Matrix4(),tint=new T.Color()
 function place(x,y,z,size,yaw,fall,stride,c,variant,pose){
  const group=groups[variant===-1?3:variant%3],i=group.count++
  root.position.set(x,y,z);root.scale.setScalar(size);root.rotation.set(fall,yaw,0,'YXZ');root.updateMatrix()
  for(const p of group.parts){
   // O pivô do antebraço fica na borda da manga. A guarda fecha antes do golpe.
   const arm=pose&&p.pivot===1.363
   joint.position.set(0,p.pivot,0)
   joint.rotation.set(arm?(p.step>0?pose.strike:pose.guard):p.step*stride*.429,0,0)
   joint.updateMatrix()
   p.mesh.setMatrixAt(i,matrix.multiplyMatrices(root.matrix,joint.matrix))
   if(p.team)p.mesh.setColorAt(i,tint.set(c))
  }
 }
 function finish(){
  for(const g of groups){
   for(const {mesh} of g.parts){
    mesh.count=g.count;mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   g.count=0
  }
 }
 return {place,finish}
}
