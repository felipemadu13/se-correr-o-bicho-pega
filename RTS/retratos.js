import {estudio} from './estudio.js'
import {angles} from './bicheiros.js'
import fotos from './retratos.json'

export const retrato=(i,reaction=-1)=>`<canvas data-reaction="${reaction}" class="face cor-${i}" data-busto="${i}" width="256" height="256" aria-hidden="true"></canvas>`
export const movimentos=['Repouso','Seleção','Vitória','Derrota','Negociação']

// Os nove cartões usam retratos renderizados do modelo. O ator em destaque
// ganha o esqueleto articulado sem bloquear os turnos nem abrir outros contextos WebGL.
export function galeria(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const cache=new Map(),pictures=new Map()
 let studio,worker,busy,waiting=null,serial=0,highlight=0
 function draw(c,image){
  const ctx=c.getContext('2d')
  ctx.clearRect(0,0,c.width,c.height)
  ctx.drawImage(image,0,0,c.width,c.height)
 }
 function still(c,i,type=0){
  const key=i*2+type
  let img=pictures.get(key)
  if(!img){
   img=new Image();img.src='data:image/webp;base64,'+fotos[i][type]
   pictures.set(key,img)
  }
  const paint=()=>{if(c.isConnected&&!c.dataset.live)draw(c,img)}
  if(img.complete&&img.naturalWidth)paint()
  else img.addEventListener('load',paint,{once:true})
 }
 function next(){
  if(busy!==undefined||waiting===null)return
  const i=waiting;waiting=null
  if(cache.has(i))return
  if(!worker){
   const url=URL.createObjectURL(new Blob([__GERADOR__],{type:'text/javascript'}))
   worker=new Worker(url);URL.revokeObjectURL(url)
   worker.onmessage=async({data})=>{
    try{
     if(data.error)throw Error(data.error)
     studio??=estudio()
     const actor=await studio.load(data.bytes)
     cache.set(data.i,actor)
     if(cache.size>2){
      const first=cache.keys().next().value
      cache.get(first).dispose();cache.delete(first)
     }
    }catch(err){failure(data.i,err)}
    finally{busy=undefined;next()}
   }
   worker.onerror=e=>{failure(busy,e);busy=undefined;worker.terminate();worker=null}
  }
  busy=i
  worker.postMessage(i)
 }
 const failures=new Set()
 function failure(i,e){console.error(e);failures.add(i)}
 function request(i){
  if(cache.has(i)){
   const actor=cache.get(i)
   cache.delete(i);cache.set(i,actor)
   waiting=null
  }else if(i!==busy){waiting=i;next()}
  else waiting=null
 }
 function small(c){
  const i=+c.dataset.busto,button=c.closest('button')
  still(c,i)
  let over=false,yaw=angles[i],turn=0
  const play=clip=>{
   if(reduced.matches||!c.isConnected)return
   const myTurn=++turn,priority=++highlight
   request(i)
   let zero,last=-100
   function show(t){
    if(turn!==myTurn||!c.isConnected)return
    if(failures.has(i)||highlight!==priority||reduced.matches||document.querySelector('[data-modelo]')||(!over&&clip===0)){
     delete c.dataset.live;still(c,i);return
    }
    const actor=cache.get(i)
    if(actor&&t-last>=74&&!document.hidden){
     zero??=t;last=t
     const d=(t-zero)/1000,len=actor.animations[clip].duration
     if(d>=len&&!over){delete c.dataset.live;still(c,i);return}
     const n=d>=len?0:clip
     draw(c,studio.draw(actor,i,{mode:3,w:256,city:false,yaw,clip:n,t:(n===clip?d:d-len)%actor.animations[n].duration}))
     c.dataset.live='1'
    }
    if(!actor&&i!==busy&&waiting!==i){delete c.dataset.live;still(c,i);return}
    requestAnimationFrame(show)
   }
   requestAnimationFrame(show)
  }
  if(!button){
   const reaction=Number(c.dataset.reaction)
   if(reaction>0)play(reaction)
   return
  }
  let delay=0
  button.onpointerenter=e=>{
   if(e.pointerType==='touch'||reduced.matches)return
   over=true;delay=setTimeout(()=>play(0),147)
  }
  button.onpointermove=e=>{
   if(!over||reduced.matches)return
   const r=button.getBoundingClientRect()
   yaw=angles[i]+(e.clientX-r.left)/r.width-.5
  }
  button.onpointerleave=()=>{
   clearTimeout(delay);over=false;turn++;delete c.dataset.live
   yaw=angles[i];still(c,i)
  }
  if(button.classList.contains('portrait'))requestAnimationFrame(()=>{if(!c.closest('[inert]'))play(1)})
 }
 function large(c){
  ++highlight
  const id=++serial,i=+c.dataset.modelo,box=c.closest('.bio')
  const control=s=>box.querySelector(s)
  const clips=[...box.querySelectorAll('[data-clip]')]
  const zoom=control('[data-zoom]'),pause=control('[data-pause]'),status=control('[data-status]')
  let yaw=angles[i],mode=0,clip=reduced.matches?0:1,playing=!reduced.matches,drag,dirty=true
  let elapsed=0,last=0,painted=-100,loaded=false
  still(c,i,1);request(i)
  function sync(){
   clips.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===clip)))
   pause.textContent=playing?'Pausar':'Reproduzir'
   pause.setAttribute('aria-label',pause.textContent+' animação')
   zoom.textContent=['Ver rosto','Corpo inteiro','Ver retrato'][mode]
  }
  function choose(j,run=true){
   clip=j;playing=run;elapsed=0;last=0;dirty=true;sync()
  }
  function turn(delta){yaw=(yaw+delta)%(Math.PI*2);dirty=true}
  c.onpointerdown=e=>{
   if(drag||e.button!==0)return
   c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}
  }
  c.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   turn((e.clientX-drag.x)*Math.PI*1.73/c.clientWidth);drag.x=e.clientX
  }
  c.onlostpointercapture=()=>{drag=null}
  c.onkeydown=e=>{
   if(e.key==='Home'){yaw=angles[i];turn(0)}
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowLeft'?-.31:.31)
   else return
   e.preventDefault()
  }
  for(const b of box.querySelectorAll('[data-giro]'))b.onclick=()=>turn(Number(b.dataset.giro)*Math.PI/6)
  zoom.onclick=()=>{
   mode=(mode+1)%3;c.width=c.height=mode===1?512:640
   dirty=true;sync()
   if(!loaded)still(c,i,1)
   else paint(cache.get(i))
  }
  pause.onclick=()=>{playing=!playing;last=0;sync()}
  control('[data-replay]').onclick=()=>choose(clip)
  clips.forEach((b,k)=>b.onclick=()=>choose(k))
  function paint(actor){
   draw(c,studio.draw(actor,i,{mode,yaw,clip,w:c.width,t:elapsed}))
   dirty=false
   if(!loaded){
    loaded=true;c.dataset.live='1';status.hidden=true
   }
  }
  function animate(now){
   if(!c.isConnected||serial!==id)return
   if(failures.has(i)){status.textContent='Falha ao carregar o modelo 3D.';return}
   const actor=cache.get(i)
   if(actor&&!document.hidden){
    if(playing){
     elapsed+=last?Math.min(.083,(now-last)/1000):0
     if(elapsed>=actor.animations[clip].duration)choose(0)
    }
    if(dirty||playing&&now-painted>=32){paint(actor);painted=now}
    last=now
   }
   requestAnimationFrame(animate)
  }
  sync();requestAnimationFrame(animate)
 }
 return root=>{
  for(const c of root.querySelectorAll('[data-busto]'))small(c)
  const c=root.querySelector('[data-modelo]')
  if(c)large(c)
 }
}
