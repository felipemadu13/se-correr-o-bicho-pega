import {winners,zebraWinner} from './game.js'

export function musicScene(game,menu,rolling=false){
 if(menu)return 'opening'
 if(game.finished)return winners(game).some(p=>p.id===0)?'prize':'map'
 if(game.draw){
  if(rolling||game.draw.step!=='result')return 'studio'
  if(zebraWinner(game.draw)===0)return 'prize'
 }
 return 'map'
}
const cues={
 opening:{track:'avenida',volume:.43,offset:0,title:'Avenida de Maio'},
 map:{track:'noite',volume:.43,offset:0,title:'Depois da Meia-Noite'},
 prize:{track:'avenida',volume:.39,offset:13.7,title:'Avenida de Maio'},
 capture:{track:'virada',volume:.36,offset:0,title:'Avenida de Maio • Virada'},
 studio:{track:'estudio',volume:.25,offset:0,title:'Avenida de Maio • No ar'}
}
const levels={click:.21,ball:.54,stripe:.6,coin:.49,hire:.45,move:.28,hit:.56,settle:.35,roll:.18}
const pref='lagoa1987.mix'
export function createMusic(onError){
 let context,voice,scene='opening',celebrateUntil=0,mapOffset=0,pending,roll,masterBus,effectsBus,compressor
 const config={sound:true,enabled:true,music:78,effects:82}
 try{
  const data=JSON.parse(localStorage.getItem(pref))
  // Pausar vale apenas nesta sessão. O botão geral de som e os volumes continuam salvos.
  for(const key of ['sound','music','effects'])if(typeof data?.[key]===typeof config[key])config[key]=data[key]
 }catch{}
 const save=()=>{try{localStorage.setItem(pref,JSON.stringify(config))}catch{}}
 const buffers=new Map()
 const running=()=>config.sound&&!document.hidden&&context?.state==='running'
 const playing=()=>config.enabled&&running()&&!!voice
 const waiting=()=>config.sound&&!document.hidden&&context?.state!=='running'
 const current=()=>scene==='map'&&context?.currentTime<celebrateUntil?'capture':scene
 const title=()=>cues[current()].title
 function load(id){
  if(!buffers.has(id)){
   const encoded=document.getElementById(id).textContent.trim()
   const binary=atob(encoded),bytes=new Uint8Array(binary.length)
   for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
   buffers.set(id,context.decodeAudioData(bytes.buffer))
  }
  return buffers.get(id)
 }
 function volumes(){
  if(!context)return
  masterBus.gain.cancelScheduledValues(context.currentTime)
  masterBus.gain.setTargetAtTime(config.enabled?config.music/80:0,context.currentTime,.035)
  effectsBus.gain.setTargetAtTime(config.effects/80,context.currentTime,.035)
 }
 function stopRoll(){
  if(!roll)return
  if(roll.gain){
   const now=context.currentTime
   roll.gain.gain.setTargetAtTime(0,now,.026)
   roll.source.stop(now+.15)
  }
  roll=null
 }
 async function fx(id,{pan=0,amount=1}={}){
  if(!config.sound||document.hidden||!context||!levels[id]||!config.effects)return
  if(id==='roll')stopRoll()
  const item={}
  if(id==='roll')roll=item
  try{
   const buffer=await load(id)
   if(!config.sound||document.hidden||(id==='roll'&&roll!==item))return
   const now=context.currentTime,source=context.createBufferSource(),gain=context.createGain()
   source.buffer=buffer;gain.gain.value=levels[id]*amount
   if(pan&&context.createStereoPanner){
    const stereo=context.createStereoPanner();stereo.pan.value=pan
    source.connect(gain).connect(stereo).connect(effectsBus)
   }else source.connect(gain).connect(effectsBus)
   Object.assign(item,{source,gain})
   if(id==='hit'||id==='roll'){
    const m=config.enabled?config.music/80:0
    masterBus.gain.cancelScheduledValues(now)
    masterBus.gain.setTargetAtTime(m*.43,now,.035)
    masterBus.gain.setTargetAtTime(m,now+.24,.2)
   }
   source.start()
  }catch{buffers.delete(id);onError()}
 }
 async function mix(){
  if(!running()||!config.enabled)return
  const cue=cues[current()]
  if(pending===cue||voice?.cue===cue)return
  pending=cue
  try{
   const buffer=await load(cue.track)
   if(!running()||!config.enabled||cues[current()]!==cue||voice?.cue===cue)return
   const now=context.currentTime
   const source=context.createBufferSource(),gain=context.createGain()
   source.buffer=buffer;source.loop=true;source.connect(gain).connect(masterBus)
   gain.gain.setValueAtTime(0,now)
   gain.gain.setTargetAtTime(cue.volume,now,voice ? .18 : .055)
   if(voice){
    if(voice.cue===cues.map&&cue!==cues.opening)mapOffset=(now-voice.started)%voice.source.buffer.duration
    voice.gain.gain.setTargetAtTime(0,now,.13);voice.source.stop(now+.85)
   }
   const offset=cue===cues.map?mapOffset:cue.offset
   source.start(now,offset)
   voice={source,gain,cue,started:now-offset}
  }catch{buffers.delete(cue.track);config.enabled=false;volumes();onError()}
  finally{if(pending===cue)pending=null}
 }
 function sync(){
  if(!config.sound||document.hidden){
   if(context?.state==='running')context.suspend()
   return
  }
  try{
   if(!context){
    context=new AudioContext({sampleRate:48000})
    masterBus=context.createGain();effectsBus=context.createGain()
    compressor=context.createDynamicsCompressor()
    compressor.threshold.value=-9;compressor.ratio.value=4;compressor.knee.value=6
    masterBus.connect(compressor);effectsBus.connect(compressor);compressor.connect(context.destination)
    volumes()
    context.onstatechange=()=>{if(context.state==='running')mix()}
    // A abertura já está disponível antes dos modelos. Os efeitos chegam depois.
    load('avenida').catch(()=>buffers.delete('avenida'))
   }
   if(context.state==='running')mix()
   else context.resume().then(mix).catch(err=>{if(err.name!=='NotAllowedError')onError()})
  }catch{onError()}
 }
 function update(next,event){
  if(scene!==next||event){
   if(next==='opening')mapOffset=0
   scene=next
   celebrateUntil=event==='capture'&&playing()?context.currentTime+6.86:0
  }
  if(running()&&voice?.cue!==cues[current()])mix()
 }
 function unlock(event){
  if(!waiting()||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return
  if(event.target.closest?.('[data-do="music"],[data-do="sound"]'))return
  sync()
 }
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('pointerup',unlock,true)
 document.addEventListener('touchend',unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 window.addEventListener('focus',()=>{if(waiting())sync()})
 document.addEventListener('DOMContentLoaded',()=>{
  if(context&&config.sound)for(const id of Object.keys(levels))load(id).catch(()=>buffers.delete(id))
 },{once:true})
 sync()
 return {
  playing,waiting,title,update,sync,fx,stopRoll,config,
  setVolume(bus,n){config[bus]=n;volumes();save()},
  setSound(value){config.sound=value;if(!value)stopRoll();save();sync()},
  toggle(){config.enabled=!playing();volumes();sync()}
 }
}
