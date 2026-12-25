import {T,V,PI,sin,cos,step,lerp,sat,blend} from './volume.js'
import {proportions} from './estilos.js'
import {aderecos} from './figurino.js'
import {faceMeshes,detalhe} from './rosto.js'
import {roupa,arms,ball,touch} from './traje.js'

const quat=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const pivot=[0,-.737,-.113],glass=[0,.06,.733],tip=[-.13,-.549,.707],hinge=[.509,.093,.766]
const inverse=q=>q.clone().invert()
const delta=(a,b)=>new T.Quaternion().setFromUnitVectors(a.normalize(),b.normalize())
export const actions=[['Repouso',7.2],['Seleção',3.45],['Vitória',3.95],['Derrota',4.25],['Negociação',5.2]]
export function buildActor(p){
 const group=new T.Group(),bones=[],index={},rest={},nodes={}
 group.name=p?.name??'Nelsinho'
 function joint(name,at,parent){
  const o=new T.Bone()
  o.name=name;rest[name]=V(...at);o.position.copy(rest[name])
  if(parent)o.position.sub(rest[parent])
  ;(nodes[parent]||group).add(o)
  index[name]=bones.length;nodes[name]=o;bones.push(o)
 }
 joint('raiz',[0,-4.37,0])
 joint('peito',[0,-3.33,0],'raiz')
 joint('cabeca',pivot,'peito')
 if(!p||p.glasses)joint('oculos',glass,'cabeca')
 if(!p)joint('cigarro',tip,'cabeca')
 for(const {keys:[a,b,c],a:pos,b:elbow,e} of arms){
  joint(a,pos,'peito');joint(b,elbow,a);joint(c,e,b)
 }
 if(p)joint(aderecos[p.i],arms[0].e.map((x,j)=>x+[0,.46,.159][j]),'punhoD')
 else joint('bola',ball,'punhoD')
 group.updateMatrixWorld(true)
 const rig=new T.Skeleton(bones)
 const head=[...faceMeshes(p),...detalhe(p)]
 proportions(head,p)
 const meshes=[...head,...roupa(p)]
 for(const mesh of meshes){
  const ids=[],w=[]
  for(const item of mesh.weights){
   const [a,b,t]=typeof item==='string'?[item,item,0]:item
   if(!(a in index&&b in index))throw Error('Junta desconhecida '+item)
   ids.push(index[a],index[b],0,0);w.push(1-t,t,0,0)
  }
  delete mesh.weights
  const g=mesh.geometry
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
  mesh.bind(rig);group.add(mesh)
 }
 const clips=actions.map(([name,length],id)=>clip(name,id,length,nodes,meshes,p))
 if(p) group.scale.x=p.build
 return {group,clips}
}
// Resolve o cotovelo em um plano orientado pelo polo. Os dois ossos conservam o comprimento.
function solve(arm,target,pole,hand){
 const {a,b,e,keys}=arm,A=V(...a),B=V(...b),E=V(...e)
 const dir=V(...target).sub(A),d=dir.length(),u=A.distanceTo(B),v=B.distanceTo(E)
 if(d>u+v+.001||d<Math.abs(u-v))throw Error('Alcance '+keys[2]+' '+d)
 dir.normalize()
 const normal=V(...pole);normal.addScaledVector(dir,-normal.dot(dir)).normalize()
 const x=(d*d+u*u-v*v)/(2*d)
 const elbow=A.clone().addScaledVector(dir,x).addScaledVector(normal,Math.sqrt(Math.max(0,u*u-x*x)))
 const upper=delta(B.clone().sub(A),elbow.clone().sub(A))
 const fore=delta(E.sub(B),V(...target).sub(elbow))
 return {[keys[0]]:upper,[keys[1]]:inverse(upper).multiply(fore),[keys[2]]:inverse(fore).multiply(hand)}
}
function pose(id,t,duration,p){
 const phase=t*2*PI/duration
 const on=(a,b,c,d)=>step(a,b,t)*step(d,c,t)
 const pulse=(a,w)=>Math.exp(-(((t-a)/w)**2))
 const motion=on(0,.45,duration-.59,duration)
 const pick=id===1?on(.1,1.19,1.95,3.27):0
 const touchTime=id===1?on(1.18,1.49,1.69,2.07):0
 const win=id===2?on(.13,1.3,2.76,3.85):0
 const loss=id===3?on(.23,1.45,2.53,4.11):0
 const talk=id===4?on(.08,1.05,3.71,5.11):0
 const breath=sin(phase*(id===0?2:1)),scan=cos(phase)-1
 const i=p?.i||0
 const nod=loss*.266+talk*(.041*sin(phase*4)+.11*pulse(2.422,.215))+.06*pick-win*.117
 const head=quat(.052+.019*breath+nod+(i===1?.06:0),[0,.18,.221,.18,.095,.173,.174,.235,.234][i]-.183+.075*scan-.073*pick+win*(.203*on(1.63,2.07,2.76,3.31)-.148)+loss*.206*sin(phase*3.1)+.095*talk*sin(phase*2),.032+.035*scan+.091*win-.108*loss-.062*pick)
 const chest=quat(.026+.021*breath-.067*win+.107*loss+.056*talk,(i%2?.12:0)-.096+.023*scan-.118*pick+.157*win+.103*talk,-.021*breath-.047*loss-.043*win)
 const glassOffset=[0,.044*touchTime,.019*touchTime]
 const blinkTimes=[[1.42,4.32,4.67,6.63],[.45,2.35],[.48,2.98],[.96,2.54,3.69],[.83,2.37,4.32]][id]
 let blink=0
 for(const when of blinkTimes)blink=Math.max(blink,on(when-.099,when-.012,when+.026,when+.147))
 const mouth=talk*(.075+.549*Math.pow(.5+.5*sin(t*18+sin(t*9)),1.34)+.262*pulse(3.09,.226))
 const expression={
  blink,smile:win*.92-(p?.smiling?2.87*loss:0),anger:loss*.96,raise:pick*.89+.641*talk*on(1.21,1.99,2.58,3.35)+.28*win,
  talk:mouth,relax:1-Math.max(pick,talk*.749)
 }
 const leftPoint=(i===5?V(.55,.095,.766):V(...hinge)).add(V(...glassOffset)).sub(V(...pivot)).applyQuaternion(head).add(V(...pivot))
 const elevate=quat(-.236,.435,.156).premultiply(head)
 const target=leftPoint.sub(V(...touch).applyQuaternion(elevate))
 const hand=quat(2.968,1.32,.031).slerp(elevate,pick)
 const low=[1.438,-4.964-.033*breath,.319+.032*breath]
 let wrist=blend(low,target.toArray(),pick)
 wrist[0]+=.605*sin(pick*PI);wrist[2]+=.813*sin(pick*PI)
 if(talk){
  wrist=blend(wrist,[1.154+.43*cos(phase*2),-2.893+.251*sin(phase*3),1.701+.216*sin(phase*3.5)],talk)
  hand.slerp(quat(.94+.172*cos(phase*3),-.483,.291+.19*sin(phase*3)),talk)
 }
 const lift=win*(.781+.133*sin(phase*2))
 let hold=[-2.032+.135*breath+.423*lift-.139*loss,-1.97+.066*breath-.437*loss-.296*pick+.678*lift+.109*talk*sin(phase*3),1.48+.071*breath+.557*lift+.138*talk]
 let right=quat(.021+.056*breath+.164*lift-.142*loss,-.064+.146*scan-.221*lift,.011-.063*breath+.153*win-.11*loss)
 if(p){
  const side=[1.532,-4.952+.041*breath,.311]
  if(i===1||i===3){
   wrist=side;hand.copy(quat(3.134,1.502,0));expression.relax=.741
  }else if(!p.glasses){
   const tipPoint=i===4?[.703,.512,.889]:i===2?[.243,-.405,.826]:[.569,-1.469,.694]
   const rotation=quat(-.259,.381,i===4?.188:.213)
   const raised=V(...tipPoint).sub(V(...touch).applyQuaternion(rotation)).toArray()
   wrist=blend(blend(side,raised,pick),wrist,talk)
   wrist[0]+=.413*sin(pick*PI);wrist[2]+=.64*sin(pick*PI)
   if(!talk)hand.copy(quat(2.968,1.32,.031)).slerp(rotation,pick)
   if(talk)wrist=blend(side,[1.358+.333*cos(phase*2),-2.973+.224*sin(phase*3),1.736+.214*sin(phase*3.5)],talk)
  }
  if(i===5){
   // A bengala se apoia no chão ainda que o tórax se incline.
   right=inverse(chest)
   const pivot=V(0,-3.33,0),anchor=V(-1.25,-11.246+6.94-.46,1.014)
   hold=anchor.sub(pivot).applyQuaternion(right).add(pivot).toArray()
  }else if(i>=6){
   const fan=i===6
   hold=[-1.824+.113*breath-.059*win,-2.724+.08*breath+lift*.837+.289*pick-.341*loss+.174*talk*sin(phase*3),1.46+.276*lift+.184*talk]
   right=fan?quat(.066+.042*breath,-.116+.263*talk,-.047+.24*win+.243*sin(phase*5)*pick):inverse(chest).multiply(quat(.014*breath,.262*sin(phase),-.058*win))
  }else{
   const business=i===1||i===3,gesture=business?Math.max(pick,talk):0
   const x=i===2?-1.231:-1.329
   hold=blend([x,-3.828+.061*breath,.978],[i===3?-.654:-1.131,-2.626+.144*sin(phase*4),1.527],gesture)
   hold=blend(hold,[-1.936,-1.382,1.659],win)
   right=quat(.287,-.31,-.719).slerp(quat(.272,.17,-.076),Math.max(win,gesture))
  }
 }
 const bones={
  peito:chest,cabeca:head,cigarro:quat(-.082*expression.smile+.05*mouth,0,.034*mouth),bola:quat(.042*breath,.341*win,.05*win),
  ...solve(arms[0],hold,[-.161,-1,.022],right),
  ...solve(arms[1],wrist,[1,-.491-1.97*pick-.76*talk,-.813+.977*pick],hand)
 }
 if(p){
  delete bones.cigarro;delete bones.bola
  bones[aderecos[i]]=quat(0,0,i===6?.12*pick*sin(phase*4):0)
 }
 return {bones,expression,glassOffset,lipOffset:[-.025*expression.smile,.028*expression.smile-.022*mouth,-.009*expression.smile]}
}
function clip(name,id,length,nodes,meshes,p){
 const frames=Math.round(length*30),times=[],paths={},tracks=[]
 for(let j=0;j<=frames;j++){
  const t=j*length/frames,{bones,expression,glassOffset,lipOffset}=pose(id,t,length,p)
  times.push(t)
  for(const [key,q] of Object.entries(bones)){
   const samples=paths[key+'.quaternion']??=[]
   const prev=samples.length&&new T.Quaternion().fromArray(samples,samples.length-4)
   if(prev&&prev.dot(q)<0)samples.push(-q.x,-q.y,-q.z,-q.w)
   else samples.push(...q.toArray())
  }
  for(const [key,offset] of [['oculos',glassOffset],['cigarro',lipOffset]]){
   if(!nodes[key])continue
   ;(paths[key+'.position']??=[]).push(...V(...offset).add(nodes[key].position).toArray())
  }
  for(const mesh of meshes)if(mesh.morphTargetDictionary){
   ;(paths[mesh.name+'.morphTargetInfluences']??=[]).push(...Object.keys(mesh.morphTargetDictionary).map(k=>expression[k]))
  }
 }
 for(const [path,data] of Object.entries(paths)){
  const Track=path.endsWith('quaternion')?T.QuaternionKeyframeTrack:path.endsWith('position')?T.VectorKeyframeTrack:T.NumberKeyframeTrack
  tracks.push(new Track(path,times,data))
 }
 return new T.AnimationClip(name,length,tracks)
}

