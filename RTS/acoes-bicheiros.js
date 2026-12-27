import * as T from 'three'

// A ordem corresponde aos IDs do jogo e dos salvamentos.
export const arquivos=['Nelsinho','Nilton','Eurico','Simone','Chicao','DonaBeth','Tieta','Ceara','Sandra']
export const angles=[.085,.095,.086,-.124,.15,.103,.124,-.032,.061]
export const movimentos=['Repouso','Seleção','Vitória','Derrota','Negociação']

// O GLB traz o gesto individual de seleção. As outras quatro ações começam
// e terminam na mesma postura neutra, respeitando os eixos de cada esqueleto.
export function acoes(model,gesto,i){
 const names=['Spine','Head','LeftArm','RightArm','LeftForeArm','RightForeArm']
 const bones=names.map(n=>model.getObjectByName(n))
 const tracks=names.map(n=>gesto.tracks.find(k=>k.name===n+'.quaternion'))
 if(!gesto.validate()||bones.some(b=>!b?.isBone)||tracks.some(t=>!t))throw Error('Esqueleto inválido em '+arquivos[i])
 const base=tracks.map(t=>new T.Quaternion().fromArray(t.values))
 bones.forEach((bone,k)=>bone.quaternion.copy(base[k]))
 model.updateMatrixWorld(true)
 const parents=bones.map(b=>b.parent.getWorldQuaternion(new T.Quaternion()))
 const lado=[-1,-1,1,1,-1,1,1,-1,-1][i]
 const intensidade=[.85,.71,1,.92,.95,.65,1.14,1.04,.84][i]
 const ambos=i===2||i===6
 const {sin,PI}=Math
 function criar(id,duracao){
  const quadros=Math.round(24*duracao)
  const times=Array.from({length:quadros+1},(_,k)=>duracao*k/quadros)
  const paths=names.map(()=>[])
  for(const time of times){
   const fase=2*PI*time/duracao
   const respirar=sin(fase*2),olhar=sin(fase)
   const peso=sin(fase*.5)**2
   const impulso=1-(1-peso)**2,ritmo=sin(fase*3)*peso
   const festa=id===2?impulso:0,queda=id===3?impulso:0,fala=id===4?impulso:0
   function girar(k,x,y,z){
    const p=parents[k],q=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
    const rot=p.clone().invert().multiply(q).multiply(p).multiply(base[k])
    const path=paths[k]
    if(path.length&&rot.dot(new T.Quaternion().fromArray(path,path.length-4))<0)rot.set(-rot.x,-rot.y,-rot.z,-rot.w)
    path.push(...rot.toArray())
   }
   girar(0,.017*respirar-.071*festa+.18*queda+.056*fala,
     lado*(.035*olhar+.11*festa-.07*queda+.16*fala),.018*olhar+.049*festa*ritmo)
   girar(1,.024*respirar-.138*festa+.29*queda+.097*fala*ritmo,
     .123*olhar+.145*queda*respirar-.15*fala*lado,.029*respirar-.089*queda*lado+.063*festa*lado)
   for(let d of [1,-1]){
    const forte=d===lado,alvo=forte||ambos
    const erguido=alvo?festa*(1+.07*ritmo)*intensidade:0
    const oferta=fala*(forte?1:.37)
    const idx=d===1?2:3
    girar(idx,-.022*respirar-.37*erguido-.46*oferta+.086*queda,0,
     d*(.024*olhar+1.48*erguido+.13*festa+.19*oferta-.036*queda))
    girar(idx+2,-.052*olhar-.28*erguido-.17*festa-.9*oferta-.24*oferta*ritmo+.14*queda,
     -.21*d*oferta,d*(.71*erguido-.11*oferta))
   }
  }
  return new T.AnimationClip(movimentos[id],duracao,names.map((name,k)=>
   new T.QuaternionKeyframeTrack(name+'.quaternion',times,paths[k])))
 }
 return [criar(0,7.2),gesto,criar(2,3.95),criar(3,4.25),criar(4,5.2)]
}
