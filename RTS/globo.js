import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {zebra} from './cards.js'
import {randomStream} from './materiais.js'

const V=T.Vector3, R=.175, tau=2*Math.PI
const rand=randomStream(1987)
function tinta(n,cover){
 const c=document.createElement('canvas')
 c.width=512;c.height=256
 const g=c.getContext('2d')
 const stripe=!cover&&zebra(n)
 g.fillStyle=cover||(stripe?'#ff9c13':['#00b6ad','#f34a36','#14a49b','#f34a36'][n%4])
 g.fillRect(0,0,512,256)
 if(stripe){
  g.fillStyle='#152537'
  for(let x=-64;x<600;x+=64){
   g.beginPath();g.moveTo(x,0);g.lineTo(x+52,0);g.lineTo(x-17,128);g.lineTo(x+46,256);g.lineTo(x+6,256);g.lineTo(x-30,128);g.fill()
  }
 }
 for(let x of [128,384]){
  g.beginPath();g.arc(x,128,56,0,tau);g.fillStyle='#fff6db';g.fill()
  g.lineWidth=3;g.strokeStyle='#173d42';g.stroke()
  g.font='bold 72px Arial';g.textAlign='center';g.fillStyle='#102631'
  g.fillText(cover?'?':String(n+1).padStart(2,'0'),x,153)
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map:t,roughness:.32,metalness:.08})
}

// O estúdio reutiliza a mesma cena nas rodadas seguintes. Só a apresentação usa essa simulação.
export function globo(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,45)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(room,.04).texture
 scene.environmentIntensity=1.15
 room.dispose();pmrem.dispose()
 for(const [x,y,z,c,p] of [[-4,5,4,0xffe7c0,2.25],[3,3,-4,0xffbd60,3.3],[4,1,3,0x99eaff,.84]]){
  const key=new T.DirectionalLight(c,p)
  key.position.set(x,y,z);scene.add(key)
 }
 const rotor=new T.Group()
 scene.add(rotor)
 const model=Uint8Array.from(atob(document.getElementById('globo').textContent),c=>c.charCodeAt(0))
 let dirty=true
 new GLTFLoader().parse(model.buffer,'',({scene:mesh})=>{
  for(const ob of [...mesh.children]){
   if(/^(Tambor|Manivela)/.test(ob.name))rotor.add(ob)
   else scene.add(ob)
  }
  dirty=true
 },err=>console.error('Globo',err))
 const shape=new T.SphereGeometry(R,32,20)
 // As cores decorativas não indicam quais bolas são zebras enquanto estão no globo.
 const covers=['#00b6ad','#f34a36','#ffb01e'].map(color=>tinta(null,color))
 const bolas=Array.from({length:25},(_,n)=>{
  const obj=new T.Mesh(shape,covers[n%covers.length]);scene.add(obj)
  obj.visible=false
  return {n,obj,v:new V(),p:obj.position}
 })
 const hero=new T.Mesh(shape,bolas[0].obj.material)
 scene.add(hero)
 const delta=new V(),normal=new V(),vel=new V()
 let balls=[],last=0,current=null,width=0,height=0,spin=0,time=0,wasMoving=false
 function sim(dt,drive){
  // Gravidade, atrito com o tambor, colisões entre esferas de mesma massa.
  for(const b of balls){
   const {p,v,obj}=b
   v.y-=dt*6.8;p.addScaledVector(v,dt)
   if(p.length()>.965-R){
    normal.copy(p).normalize()
    p.copy(normal).multiplyScalar(.965-R)
    const outward=v.dot(normal)
    if(outward>0)v.addScaledVector(normal,-1.52*outward)
    vel.set(0,-p.z,p.y).multiplyScalar(spin)
    v.lerp(vel,Math.min(.32,dt*10))
    if(drive&&p.y<-.45&&rand()<dt*8){
     v.set((rand()-.5)*3,2.6+rand()*2.4,(rand()-.5)*3)
    }
   }
   obj.rotation.x+=v.z*dt/R;obj.rotation.z-=v.x*dt/R
  }
  for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
   const a=balls[i],b=balls[j]
   delta.subVectors(b.p,a.p)
   const len=delta.length()
   if(len>=2*R||!len)continue
   delta.divideScalar(len)
   const q=(2*R-len)*.5
   b.p.addScaledVector(delta,q);a.p.addScaledVector(delta,-q)
   const dv=vel.subVectors(b.v,a.v).dot(delta)
   if(dv<0){a.v.addScaledVector(delta,.8*dv);b.v.addScaledVector(delta,-.8*dv)}
  }
 }
 function frame(host,g,shown,drive,reduced,now,phase){
  if(!host)return
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  if(canvas.parentNode!==host){host.append(canvas);dirty=true}
  if(width!==w||height!==h){
   width=w;height=h;renderer.setSize(w,h,false)
   camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true
  }
  const b=g.draw,remaining=new Set(b.step==='guess'?g.deck.slice(shown):[...g.deck,...b.cards.slice(shown)])
  if(current!==b){
   current=b;spin=0;last=now;time=0
   for(const a of bolas){
    a.obj.visible=remaining.has(a.n)
    const k=a.n
    a.p.set((k%3-1)*.36,(Math.floor(k/9)-1)*.36,(Math.floor(k/3)%3-1)*.36)
    a.v.set(0,0,0)
    a.obj.rotation.set(rand()-.5,rand()-.5,rand()-.5)
   }
   balls=bolas.filter(t=>t.obj.visible)
   for(let i=0;i<90;i++)sim(.01,false)
   dirty=true
  }
  if(balls.length!==remaining.size){
   for(const a of bolas)a.obj.visible=remaining.has(a.n)
   balls=bolas.filter(t=>t.obj.visible);dirty=true
  }
  if(wasMoving!==drive){wasMoving=drive;dirty=true}
  if(reduced&&!dirty)return
  const dt=Math.min(.08,(now-last)/1000);last=now
  if(!reduced){
   time+=dt
   spin+=((drive?5.5:.22)-spin)*Math.min(1,dt*5)
   rotor.rotation.x+=dt*spin
   const steps=Math.ceil(dt*110)
   for(let i=0;i<steps;i++)sim(dt/steps,drive)
  }
  const range=Math.max(5.27,6.4/camera.aspect)
  camera.position.set(.95+(reduced?0:Math.sin(time*.37)*.32),.55,range)
  camera.lookAt(.04,-.36,0)
  // A bola sorteada passa pela frente da lente antes de encaixar no placar.
  hero.visible=false
  for(const a of balls)a.obj.visible=true
  if(drive&&phase>0&&phase<1&&b.cards[shown]!=null){
   const a=bolas[b.cards[shown]],t=Math.min(1,phase*2.7)
   a.obj.visible=false
   a.face??=tinta(a.n)
   hero.material=a.face;hero.visible=true
   const rise=1-Math.pow(1-t,3),exit=Math.max(0,(phase-.68)/.32)**2
   hero.position.copy(a.p).lerp(delta.set(.37,-.04,1.85),rise)
   hero.position.y+=.31*Math.sin(Math.PI*t)-1.45*exit
   hero.lookAt(camera.position);hero.rotateZ((1-t)*2.2)
   hero.scale.setScalar((1+rise*1.93)*(1-.65*exit))
  }
  renderer.render(scene,camera);dirty=false
 }
 return {frame}
}
