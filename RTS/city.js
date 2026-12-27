import * as T from 'three'
import {wards,inside,colors,militiaColor} from './map.js'
import {owner} from './game.js'
import {elenco} from './higgsfield.js'
import {arena} from './arena.js'
import {attackAt,replyAt,militiaAt,resultAt} from './confronto.js'
import {board} from './tabuleiro.js'

const pi=Math.PI
export function city(canvas,onAction=()=>{}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const world=new T.Scene(),camera=new T.OrthographicCamera(-80,80,50,-50,1,600)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 world.background=new T.Color(0x103c4d)
 const sun=new T.DirectionalLight(0xffe3bb,2.51)
 sun.position.set(-69,80,46);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-53,right:53,bottom:-49,top:49,near:35,far:185})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.000135
 const fill=new T.DirectionalLight(0xc5e8ff,.5)
 fill.position.set(42,49,-73)
 const sky=new T.HemisphereLight(0xe0f1ff,0xf2c298,1.52)
 world.add(sun,fill,sky)
 const {rings,mat,pad,territories,animate}=board(world,()=>{renderer.shadowMap.needsUpdate=true;redraw=true})
 const teams=wards.map(()=>-1)
 let night=false
 function setNight(on){
  night=on
  sun.color.set(on?0xa7c6fa:0xffe3bb);sun.intensity=on?1.4:2.51
  fill.color.set(on?0xffaf67:0xc5e8ff);fill.intensity=on?.33:.5
  sky.color.set(on?0x889bec:0xe0f1ff);sky.groundColor.set(on?0xe3966b:0xf2c298)
  sky.intensity=on?.86:1.52
  mat.windows.emissive.set(on?0xffb955:0x000000)
  mat.halo.visible=on
 }
 const block=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,48)
 const o=new T.Object3D()
 const figures=elenco(world,()=>{redraw=true}),duel=arena(world,camera)
 let ix=0
 const parts=[
  [pad,0,.009,0,1.62,1,1.46,0xffffff,mat.shade],
  [cyl,0,.052,0,1.126,.089,1.126,0x182931,mat.iron],
  [cyl,0,.102,0,1.1,.057,1.1,null,mat.glow],
  [cyl,0,.127,0,.894,.031,.894,0x39444a,mat.iron]
 ].map(([geo,x,y,z,w,h,d,c,material])=>{
  let mesh=new T.InstancedMesh(geo,material,180)
  mesh.frustumCulled=false;mesh.receiveShadow=material===mat.iron;mesh.castShadow=mesh.receiveShadow
  world.add(mesh);return {x,y,z,w,h,d,c,mesh}
 })
 function man(x,z,c,y=0,s=1,yaw=0,fall=0,stride=0,variant=0,pose){
  if(ix>=180)return
  figures.place(x,y+.14*s,z,s,yaw,fall,stride,c,variant,pose)
  for(let a of parts){
   o.position.set(x,y+s*a.y,z);o.rotation.set(0,0,0);o.scale.set(s*a.w,s*a.h,s*a.d);o.updateMatrix()
   a.mesh.setMatrixAt(ix,o.matrix);a.mesh.setColorAt(ix,new T.Color(a.c||c))
  }
  ix++
 }
 // Gabinete, frisos, roletes, bandeja e alavanca. Até quatro máquinas por praça.
 const brass=0xe0a348,coal=0x253136
 const cabinet=[
  [0,.18,0,1.69,.24,1.34,coal],[0,1.61,0,1.51,2.76,1.19,null],
  [0,2.97,0,1.66,.14,1.32,brass],[0,2.714,.623,1.38,.308,.085,coal],
  [0,2.71,.679,1.19,.163,.038,0xffd668],[0,2.028,.623,1.388,.886,.1,brass],
  [0,2.028,.69,1.277,.771,.06,coal],[0,1.371,.72,1.546,.139,.376,coal],
  [0,.711,.616,1.067,.491,.094,coal],[0,.513,.76,1.146,.123,.372,brass],
  [.826,1.76,0,.175,.293,.258,coal],[.898,2.034,0,.069,.668,.076,brass],
  [.898,2.368,0,.177,.177,.189,0xcb3022]
 ]
 for(const k of [-1,0,1]){
  cabinet.push([k*.399,2.026,.725,.364,.591,.081,0xffefc5],
   [k*.399,2.024,.779,.176,.213,.033,k?0xcc3725:0x438574],
   [k*.367,1.479,.774,.227,.099,.17,k?0xe04725:brass])
 }
 const slots=new T.InstancedMesh(block,mat.iron,60*cabinet.length)
 slots.frustumCulled=false;slots.receiveShadow=true;slots.castShadow=true;world.add(slots)
 let W,H,dx=0,dz=0,zoom=1,angle=0,scale=1,home=true,focus=-1
 const tmp=new T.Vector3(),ray=new T.Raycaster(),sea=new T.Plane(new T.Vector3(0,1,0),0)
 let pitch=.71,detail=0
 function frame(menu,crowded){
  home=menu
  if(W!==innerWidth||H!==innerHeight){
   W=innerWidth;H=innerHeight
   renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(3600000/(W*H))))
   renderer.setSize(W,H,false)
  }
  const mobile=W<760
  const left=menu&&!mobile?(W<=1100?Math.max(357,W*.37):Math.max(405,Math.min(620,W*.35))):0
  const top=menu?0:mobile?103:77,foot=menu?0:mobile?211:151
  const a=menu?-.225+(reduced.matches?0:.065*Math.sin(performance.now()*.00025)):angle,cs=Math.cos(a),sn=Math.sin(a)
  // Conservar a posição do centro ao girar. Inclinar só quando há espaço para ver os rostos.
  detail=menu?0:T.MathUtils.smoothstep(zoom,1.4,7.5)
  const high=mobile?.908:.669
  pitch=menu?.605:T.MathUtils.lerp(high,crowded?.608:.436,detail)
  const base=menu?(mobile?Math.max(W/105,H/106):Math.min((W-left)/104,H/72)):
   Math.min((W-21)/94,(H-top-foot)/(84*high+10))
  scale=Math.max(1.63,base*(menu?1:zoom))
  // No zoom intermediário, enquadrar o marco e a praça juntos. No zoom
  // máximo a formação de capangas volta a ocupar o centro da tela.
  const room=(H-top-foot)/(2*scale)
  const overview=!mobile?1.94*(1-T.MathUtils.smoothstep(zoom,1,1.65)):0
  const aim=focus<0?0:5.2*pitch+2.34+skyline[focus]*Math.max(0,cs)+54/scale
  const lift=menu?0:overview+Math.max(0,Math.min(3.1,aim-room,room-7.01*pitch))
  const u=-left/2/scale,v=((foot-top)/2/scale-lift)/pitch
  const x=(menu?-3:dx)+cs*u+sn*v,z=(menu?0:dz+detail*1.19)+cs*v-sn*u
  const range=194,depth=range*Math.sqrt(1-pitch*pitch),height=detail*1.91
  Object.assign(camera,{left:-W/2/scale,right:W/2/scale,top:H/2/scale,bottom:-H/2/scale})
  camera.position.set(x+sn*depth,height+range*pitch,z+cs*depth);camera.lookAt(x,height,z)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function project(x,z,y=0){
  tmp.set(x,y,z).project(camera);return [(tmp.x+1)*W/2,(1-tmp.y)*H/2]
 }
 // Distância extra para a placa deixar livres as silhuetas dos pontos de referência.
 const skyline=[2.88,3.84,2.34,3.46,2.38,2.12,4.08,3.9,4.51,1.97,2.1,2.41,3.68,2.27,1.78]
 function label(w){
  const [x,y]=project(w.x,w.z)
  const tall=skyline[w.id]*Math.max(0,Math.cos(angle))*Math.min(1,scale/9)
  const top=y-(5.2*pitch+2.34+tall)*scale
  return [x,zoom===1&&dz===0&&angle===0?Math.max(W<760?133:125,top):top]
 }
 function locate(x,z){
  ray.setFromCamera({x:2*x/W-1,y:1-2*z/H},camera)
  let q=ray.ray.intersectPlane(sea,tmp)
  return wards.find(w=>inside(q.x,q.z,w))?.id??-1
 }
 let visualGame=null,visualSeen=0,queue=[],current=null,elapsed=0,lastTime=0
 let stopped=false,skipTo=null,replaying=false
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
 // As animações usam as mesmas posições da formação parada.
 function formation(w,area,p,r){
  const limit=Math.floor(8/Math.max(1,area.units.filter(n=>n>0).length))
  const sizes=area.units.map(n=>Math.min(n,limit))
  const k=sizes.slice(0,p).reduce((a,b)=>a+b,0)+r%Math.max(1,sizes[p])
  const row=Math.floor(k/4),width=Math.min(4,sizes.reduce((a,b)=>a+b,0)-row*4)
  const full=sizes.reduce((a,b)=>a+b,0)>4
  return [w.x+((k%4)-(width-1)/2)*(full?2.08:2.29),w.z+(full?1.29+row*2.49:2.2)]
 }
 // Setas no espaço do mapa. A direção continua correta quando a câmera gira.
 const arrows=new T.Group()
 const head=new T.Shape()
 head.moveTo(-.81,-.58);head.lineTo(0,.75);head.lineTo(.81,-.58);head.lineTo(0,-.20);head.closePath()
 const arrowGeo=new T.ShapeGeometry(head).rotateX(-pi/2)
 const arrowMat=new T.MeshBasicMaterial({color:0xffdb55,depthTest:false,transparent:true})
 for(let i=0;i<18;i++){
  const arrow=new T.Mesh(arrowGeo,arrowMat)
  arrow.renderOrder=20;arrows.add(arrow)
 }
 world.add(arrows)
 const pulse=new T.Mesh(new T.RingGeometry(.94,1,64).rotateX(-pi/2),
  new T.MeshBasicMaterial({color:0xffcd63,transparent:true,depthWrite:false}))
 const burst=new T.InstancedMesh(new T.TetrahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffc045}),26)
 burst.frustumCulled=false
 world.add(pulse,burst)
 function signal(sel,preview,event,t,time,g){
  const a=wards[sel]
  let i=0
  if(preview&&!home){
   for(const k of a.links){
    const w=wards[k],yaw=Math.atan2(a.x-w.x,a.z-w.z)
    for(let j=0;j<3;j++){
     const arrow=arrows.children[i++],d=(j+2.2+(reduced.matches?0:.23*Math.sin(time*6)))*.15
     arrow.position.set(a.x+(w.x-a.x)*d,.39+Math.sin(d*pi)*1.17,a.z+(w.z-a.z)*d)
     arrow.rotation.y=yaw
     arrow.scale.setScalar(.98*(1+.07*j));arrow.visible=true
    }
   }
  }
  for(;i<18;i++)arrows.children[i].visible=false
  pulse.visible=!!event
  burst.visible=event?.type==='attack'||event?.type==='repeat'
  if(!event)return
  const w=wards[event.type==='move'?event.to:event.id]
  pulse.position.set(w.x,.21,w.z)
  pulse.scale.setScalar(2+5*Math.sqrt(t))
  pulse.material.color.set(burst.visible?0xff783f:colors[g.players[event.who].team])
  pulse.material.opacity=.88*(1-t)
  if(burst.visible){
   const u=Math.min(1,Math.max(0,(t-.12)/.78))
   for(let k=0;k<26;k++){
    const az=k*2.4,d=(4+k%5)*u
    o.position.set(w.x+Math.sin(az)*d,1+u*(12+k%7)-17*u*u,w.z+2+Math.cos(az)*d)
    o.scale.set(.8,2.7,.8).multiplyScalar((1-u)*Math.min(1,u*13))
    o.rotation.set(k,u*8,az);o.updateMatrix();burst.setMatrixAt(k,o.matrix)
   }
   burst.instanceMatrix.needsUpdate=true
  }
 }
 function finishQueue(g){
  queue=[];current=null;visualGame=null;replaying=false;stopped=false;skipTo=null
 }
 function resetView(g){
  finishQueue()
  visualGame=g
  visualSeen=g.visuals?.at(-1)?.num||0
  // A retomada exibe o quadro salvo. As jogadas já resolvidas não são executadas de novo.
  redraw=true
 }
 let redraw=false
 function replay(g,num){
  const e=g.visuals?.find(v=>v.num===num&&v.battle)
  if(!e||current||queue.length)return false
  resetView(g);queue=[e];replaying=true
  return true
 }
 function control(key){
  if(!current?.battle)return
  if(key==='pause')stopped=!stopped
  if(key==='result'){skipTo=resultAt+.008;stopped=false}
  if(key==='end'){skipTo=1;stopped=false}
 }
 const duration=e=>e.battle?(e.who===0||e.to===0||replaying?5.82:4.27):(e.who ? .8 : 1.15)

 function render(g,sel,time,hover,paused=false,preview=false){
  const changed=redraw||visualGame!==g||current||queue.length||(g.visuals?.at(-1)?.num||0)>visualSeen
  if(visualGame!==g)resetView(g)
  redraw=false
  for(const e of g.visuals||[])if(e.num>visualSeen){queue.push(e);visualSeen=e.num}
  const dt=Math.min(.15,Math.max(0,time-lastTime));lastTime=time
  if(!paused){
   if(!current&&reduced.matches){
    const plain=queue[0]
    while(queue.length&&!queue[0].battle)queue.shift()
    if(plain&&!plain.battle)onAction(plain)
   }
   if(!current&&queue.length){
    current=queue.shift();elapsed=0;stopped=false;skipTo=null
    if(!current.battle||reduced.matches)onAction(current)
   }
   if(current){
    const len=duration(current),prev=elapsed/len
    if(skipTo!=null){elapsed=skipTo*len;skipTo=null}
    else if(!stopped){
     elapsed+=dt
     if(current.battle&&!reduced.matches){
      for(const beat of [attackAt,replyAt,militiaAt]){
       if(prev<beat&&elapsed/len>=beat&&(beat!==militiaAt||current.battle.mil))onAction(current)
      }
     }
    }
    if(reduced.matches&&!current.battle)elapsed=len
    if(reduced.matches&&current.battle)elapsed=Math.max(elapsed,len*resultAt)
    if(elapsed>=len){current=null;stopped=false;replaying=false}
   }
  }
  const event=current,progress=event?Math.min(1,elapsed/duration(event)):1
  const duelEvent=event?.battle?event:null
  const display=event?(duelEvent&&progress<resultAt?event.before:event.after):(queue[0]?.before||g.areas)
  duel.hide()

  ix=0;let j=0
  if(!paused||home)animate(reduced.matches?0:time,night)
  const tint=new T.Color()
  for(const w of wards){
   const b=display[w.id],own=owner(b)
   teams[w.id]=!home&&own>=0?g.players[own].team:-1
   const col=rings[w.id].material.color
   col.set(own===-1?0x806446:own===-2?0xe55429:colors[g.players[own].team])
   rings[w.id].material.emissive.copy(col).multiplyScalar(night&&own!==-1?.45:0)
   if(!home&&!duelEvent&&w.id===hover)col.lerp(tint.set(0xfff8d7),.55)
   if(!changed&&!event)continue
   if(duelEvent?.id===w.id)continue
   let k=0,machineIndex=0
   const troopFamilies=g.players.filter(p=>b.units[p.id]>0).length
   const machineFamilies=g.players.filter(p=>b.slots[p.id]>0).length
   const troopLimit=Math.max(2,Math.floor(8/Math.max(1,troopFamilies)))
   const machineLimit=Math.max(1,Math.floor(4/Math.max(1,machineFamilies)))
   const machineCount=b.slots.reduce((sum,n)=>sum+Math.min(n,machineLimit),0)
   const visible=b.units.reduce((sum,n)=>sum+Math.min(n,troopLimit),0)
   const size=visible>4?1.51:1.8
   for(let p of g.players){
    let c=colors[p.team],n=b.units[p.id]
    if(event?.type==='move'&&event.to===w.id&&event.who===p.id)n=Math.max(0,n-event.n)
    const old=duelEvent?n:event?.before[w.id].units[p.id]??n
    const lost=event&&event.type!=='move'?Math.max(0,old-n):0
    for(let r=0;r<Math.min(n,troopLimit);r++,k++){
     let [x,z]=formation(w,b,p.id,r)
     if(event&&!duelEvent&&old>r&&(event.id===w.id||event.to===w.id)){
      const [a,d]=formation(w,event.before[w.id],p.id,r)
      const settle=1-progress*progress*(3-2*progress)
      x+=(a-x)*settle;z+=(d-z)*settle
     }
     man(x,z,c,.114,size,[.16,0,-.14,.09][k%4],0,0,r+p.id)
    }
    for(let r=0;r<Math.min(lost,troopLimit);r++){
     const [x,z]=formation(w,event.before[w.id],p.id,n+r)
     man(x,z,c,.114,size*(1-Math.max(0,progress-.75)*4),0,-Math.min(1,Math.max(0,(progress-.15)/.55))*pi/2,0,n+r+p.id)
    }
    for(let r=0;r<Math.min(b.slots[p.id],machineLimit);r++,machineIndex++){
     const offset=visible>0&&visible<=4&&visible%2===machineCount%2&&machineCount<4?1.04:0
     machine(w.x+offset+(machineIndex-(machineCount-1)*.5)*2.134,w.z-1.86,c)
    }
   }
   if(b.mil)man(w.x+4.94,w.z-.3,militiaColor,.114,1.45,0,0,0,-1)
  }
  function machine(cx,cz,c,size=1,tilt=0){
   const sn=Math.sin(tilt),cs=Math.cos(tilt)
   for(const [x,y,z,w,h,d,col] of cabinet){
    o.position.set(cx+(x*cs-y*sn)*size,(x*sn+y*cs)*size+.063,cz+z*size)
    o.scale.set(w*size,h*size,d*size);o.rotation.set(0,0,tilt);o.updateMatrix()
    slots.setMatrixAt(j,o.matrix);slots.setColorAt(j++,tint.set(col??c))
   }
  }
  if(duelEvent)duel.play(g,event,reduced.matches ? .86 : progress,man,machine)
  if(event?.type==='move'){
   const a=wards[event.id],b=wards[event.to],yaw=Math.atan2(b.x-a.x,b.z-a.z)
   for(let r=0;r<Math.min(8,event.n);r++){
    const old=event.before[event.id].units[event.who],present=event.before[event.to].units[event.who]
    const [x,z]=formation(a,event.before[event.id],event.who,old-event.n+r)
    const [X,Z]=formation(b,event.after[event.to],event.who,present+r)
    const t=progress*progress*(3-2*progress),stride=Math.sin(progress*pi*12+r)
    man(x+(X-x)*t,z+(Z-z)*t,colors[g.players[event.who].team],.11+Math.abs(stride)*.23,1.8,yaw,0,stride,present+r+event.who)
   }
  }
  if(changed||event){
   figures.finish()
   slots.count=j;slots.instanceMatrix.needsUpdate=true;if(slots.instanceColor)slots.instanceColor.needsUpdate=true
   for(let {mesh} of parts){
    mesh.count=ix;mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   renderer.shadowMap.needsUpdate=true
  }
  territories(teams,home?-1:sel,home||paused?-1:hover)
  signal(sel,preview&&!duelEvent,duelEvent?null:event,progress,time,g)
  renderer.render(world,camera)
  if(duelEvent)return {event,progress,stopped,replaying,short:reduced.matches}
 }
 function pan(x,z){dx=Math.max(-60,Math.min(60,dx-(Math.cos(angle)*x+Math.sin(angle)*z/pitch)/scale));dz=Math.max(-50,Math.min(50,dz-(Math.cos(angle)*z/pitch-Math.sin(angle)*x)/scale))}
 function change(f,id){
  zoom=Math.max(1,Math.min(8,zoom*f))
  if(id!=null&&zoom>1){focus=id;dx=wards[id].x;dz=wards[id].z}
  if(zoom===1){focus=-1;dx=-4.54;dz=angle=0}
 }
 return {frame,project,label,render,finishQueue,resetView,replay,control,locate,pan,change,setNight,rotate:a=>angle+=a,animating:(g)=>!!current||queue.length>0||(visualGame===g&&(g.visuals||[]).some(e=>e.num>visualSeen))}
}
