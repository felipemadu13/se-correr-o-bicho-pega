import * as T from 'three'
import {colors,wards} from './map.js'
import {attackAt,replyAt,militiaAt,losses} from './confronto.js'

const {sin,cos,PI,min,max,abs}=Math
const {lerp,smoothstep}=T.MathUtils
const ramp=(a,b,t)=>smoothstep(t,a,b)
const pulse=(t,at,width)=>Math.exp(-(((t-at)/width)**2))
const militia=0x506145

// A aproximação usa a praça original e não altera o ângulo ou o zoom salvos pelo jogador.
export function arena(world,camera){
 const origin=new T.Vector3(),eye=new T.Vector3(),direction=new T.Vector3(),target=new T.Vector3()
 const up=new T.Vector3(0,1,0)
 const fx=new T.Group()
 world.add(fx)
 const sparkGeo=new T.ConeGeometry(.078,1,5)
 sparkGeo.translate(0,.5,0)
 const ringGeo=new T.RingGeometry(.93,1,48).rotateX(-PI/2)
 const flashGeo=new T.SphereGeometry(1,12,8)
 const markerGeo=new T.RingGeometry(.84,1,48).rotateX(-PI/2)
 const effect=(geo,color,opacity=1)=>{
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
  fx.add(mesh);return mesh
 }
 const markers=[effect(markerGeo,0xffffff),effect(markerGeo,0xffffff)]
 const hits=[0,1,2].map(()=>({
  flash:effect(flashGeo,0xffedba),ring:effect(ringGeo,0xffd059),
  sparks:Array.from({length:17},(_,j)=>effect(sparkGeo,[0xff741d,0xffdf69,0xfff3be][j%3]))
 }))
 const turn=new T.Vector3()
 function impact(index,x,y,z,t,blocked=false){
  const {flash,ring,sparks}=hits[index],active=t>=0&&t<1
  for(const a of [flash,ring,...sparks])a.visible=active
  if(!active)return
  const f=Math.sqrt(t)
  flash.position.set(x,y,z+.12)
  flash.material.color.set(blocked?0xaffbfc:0xffeda4)
  flash.scale.setScalar(.52*(1-t)**6)
  flash.material.opacity=.88*(1-t)**3
  ring.position.set(x,.157,z);ring.scale.setScalar(.28+2.71*f)
  ring.material.opacity=.9*(1-t)**2;ring.material.color.set(blocked?0x88f8ff:0xffbd42)
  sparks.forEach((a,j)=>{
   const k=j*2.4,dist=(1.04+(j%5)*.39)*f
   turn.set(cos(k),sin(k),.37*sin(k*4)).normalize()
   a.position.set(x,y,z+.21).addScaledVector(turn,dist)
   a.position.y-=t*t*.86
   a.quaternion.setFromUnitVectors(up,turn)
   a.scale.set(.86*(1-t),(.47+j%3*.27)*(1-t),1-t)
   a.material.opacity=1-t*t
   a.material.color.set(blocked?0xa3f5ff:[0xff822b,0xffdf69,0xfff3be][j%3])
  })
 }
 function aim(w,t){
  const blend=ramp(0,.148,t)*(1-ramp(.913,1,t))
  const aspect=innerWidth/innerHeight,short=innerHeight<525
  const size=max(short?13.5:9.27,12.46/aspect)
  // A interpolação conserva o centro da praça ao aproximar a câmera.
  camera.getWorldDirection(direction)
  origin.copy(camera.position).addScaledVector(direction,194)
  const hit=pulse(t,attackAt+.011,.021)+pulse(t,replyAt+.011,.021)
  target.set(w.x,1.79,w.z+1.33)
  target.y+=.046*hit
  const zoom=lerp(camera.top-camera.bottom,size*(1-.065*hit),blend)
  camera.top=zoom/2;camera.bottom=-zoom/2
  camera.right=zoom*aspect/2;camera.left=-camera.right
  origin.lerp(target,blend)
  const yaw=Math.atan2(-direction.x,-direction.z)*(1-blend)+.034*blend*sin(t*PI*2)
  const pitch=lerp(-direction.y,.436+.077*ramp(.509,.784,t),blend)
  const depth=Math.sqrt(1-pitch*pitch)
  eye.set(sin(yaw)*depth,pitch,cos(yaw)*depth)
  camera.position.copy(origin).addScaledVector(eye,194)
  camera.lookAt(origin);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function play(g,e,t,man,machine){
  fx.visible=true
  const w=wards[e.id],before=e.before[e.id],b=e.battle
  const start=ramp(.029,.174,t),finish=ramp(.627,.814,t),center=w.z+1.86
  aim(w,t)
  const color=k=>k<0?militia:colors[g.players[k].team]
  function squad(k,side){
   const offense=side===-1,own=offense?attackAt:replyAt,other=offense?replyAt:attackAt
   const units=k<0?1:before.units[k],slots=k<0?0:before.slots[k]
   const dead=losses(e,k)
   const visible=min(4,units),lost=min(dead.units,visible-Number(units>dead.units))
   const received=offense?b.def:b.hit
   const launch=own-.106
   const step=ramp(launch,own,t)*(1-ramp(own+.014,own+.102,t))
   const guard=ramp(.097,.196,t)*(1-finish)
   const strike=units?step:0
   const recoil=pulse(t,other+.026,.024)*(received ? .99 : .26)+(b.mil ? .51*pulse(t,militiaAt+.02,.028) : 0)
   const front=1.88+.9*(1-start)+finish*.14-strike*2.054+recoil*.414
   const mark=markers[offense?0:1]
   mark.visible=!!units&&t<.7
   mark.position.set(w.x+side*front,.16,center)
   mark.material.color.set(color(k));mark.material.opacity=guard*(.51+.404*strike)
   mark.scale.setScalar(1.02+.17*strike)
   const size=visible>2?1.398:1.54
   for(let j=0;j<visible;j++){
    const lead=j===0
    const fallTime=.534+min(2,j)*.015+(b.mil ? .03 : 0)
    const down=j<lost?ramp(fallTime,fallTime+.104,t):0
    const fade=j<lost?ramp(fallTime+.068,fallTime+.154,t):0
    if(fade===1)continue
    const lunge=lead?strike:step*.19
    const shift=lead?front:[0,3.54,2.199,3.97][j]+.67*(1-start)+.234*recoil-lunge
    const x=w.x+side*(shift+down*.245),z=center+[0,.466,-1.746,-1.236][j]
    const yaw=-side*(1.212+.248*strike+.077*sin(6*t+j))
    const pace=(1-start)*sin(t*41+j)+sin(step*PI)*(t<own?1:-1)
    const stance=.038*guard+.178*lunge-.183*recoil
    const fall=lerp(stance,-1.408,down)
    const lift=.094*abs(pace)+.13*recoil
    man(x,z,color(k),.114+lift,size*(1-fade),yaw,fall,pace,j+Math.max(0,k),{
     strike:-.798*guard-1.145*lunge+.61*recoil,
     guard:-.51*guard-.272*lunge-.412*recoil
    })
   }
   // Com apenas máquinas na defesa, a primeira ocupa o lugar da linha de frente.
   for(let j=0;j<min(slots,2);j++){
    const scale=j<min(dead.slots,2-Number(slots>dead.slots))?1-ramp(.559,.697,t):1
    if(!scale)continue
    const atFront=!units&&!j
    const x=w.x+side*(atFront?1.54:1.289+2*j)
    machine(x,atFront?center:w.z-2.09,color(k),scale,side*recoil*.249)
   }
   const strikeZ=center
   const miss=offense?b.def===0:b.hit===0
   impact(offense?1:0,w.x+side*(units?1.37:.99),units?2.114:1.71,strikeZ,(t-other)/.099,miss)
  }
  squad(e.who,-1);squad(e.to,1)
  if(before.mil&&e.to!==-1){
   const wave=b.mil?pulse(t,militiaAt,.042):0
   man(w.x,w.z-1.812+wave*.28,militia,.114,1.217,0,.11*wave,0,1,{strike:-1.61*wave,guard:-.457*wave})
  }
  impact(2,w.x,1.65,center,b.mil?(t-militiaAt)/.107:-1)
  // Os demais grupos da praça permanecem como observadores, fora das duas filas.
  let reserve=0
  for(const p of g.players){
   if(p.id===e.who||p.id===e.to||!(before.units[p.id]+before.slots[p.id]))continue
   const x=w.x+(reserve++?1:-1)*3.732
   if(before.units[p.id])man(x,w.z-1.923,color(p.id),.114,1.16,0,0,0,p.id)
   else machine(x,w.z-1.923,color(p.id),.76,0)
  }
 }
 return {play,hide:()=>{fx.visible=false}}
}

