import {chromium} from 'playwright-core'
import {game,order,owner} from './game.js'
import {musicScene} from './music.js'
import {statSync,readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'

// Exercita o HTML distribuído em um perfil descartável, sem tocar nos saves locais.
const launcher=readFileSync(new URL('../Jogar com som.cmd',import.meta.url),'utf8')
const policy=launcher.match(/--autoplay-policy=[\w-]+/)?.[0]
assert.equal(policy,'--autoplay-policy=no-user-gesture-required')
const executablePath='C:/Program Files/Google/Chrome/Application/chrome.exe'
const url=new URL('../Jogar.html',import.meta.url).href
const auto=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader',policy]})
try{
 const page=await auto.newPage()
 await page.addInitScript(()=>{
  // Uma pausa gravada por versões antigas não deve silenciar uma nova sessão.
  if(!localStorage.getItem('lagoa1987.mix'))localStorage.setItem('lagoa1987.mix',JSON.stringify({enabled:false,sound:true,music:67,effects:82}))
  const connect=AudioBufferSourceNode.prototype.connect
  AudioBufferSourceNode.prototype.connect=function(dest){
   const meter=this.context.createAnalyser()
   dest.connect(meter)
   window.intro={meter,source:this}
   return connect.call(this,dest)
  }
 })
 await page.goto(url)
 // Sem clique ou tecla: exige sinal real depois do controle de volume.
 await page.waitForFunction(()=>{
  if(!window.intro||intro.source.context.currentTime<.35)return false
  const pcm=new Float32Array(1024)
  intro.meter.getFloatTimeDomainData(pcm)
  return pcm.some(v=>Math.abs(v)>.005)
 },null,{timeout:15000})
 assert.match(await page.locator('[data-do="music"]').getAttribute('title'),/Avenida de Maio/)
 assert.equal(await page.evaluate(()=>window.lagoaMusic.config.music),67)
 console.log('Abertura com sinal de áudio antes de qualquer interação, mesmo após pausa antiga OK')
 await page.evaluate(()=>window.lagoaMusic.setSound(false))
 await page.reload()
 await page.locator('[data-do="music"]').waitFor()
 assert(await page.evaluate(()=>!window.lagoaMusic.config.sound&&!window.intro))
 console.log('Som geral desligado continua salvo OK')
}finally{await auto.close()}
const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--autoplay-policy=document-user-activation-required']})
try {
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(16000)
 const sizes=['Avenida-de-Maio','Depois-da-Meia-Noite','Estudio/virada','Estudio/estudio'].map(n=>statSync(new URL('../Trilha/'+n+'.mp3',import.meta.url)).size)
 await page.addInitScript(sizes=>{
  const decode=AudioContext.prototype.decodeAudioData
  const start=AudioBufferSourceNode.prototype.start
  window.effects=0;window.tracks=[]
  AudioContext.prototype.decodeAudioData=async function(data){
   const id=sizes.indexOf(data.byteLength)
   const audio=await decode.call(this,data)
   audio.trackId=id
   return audio
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer.trackId<0)window.effects++
   else window.tracks.push({id:this.buffer.trackId,node:this,offset:args[1]})
   return start.apply(this,args)
  }
 },sizes)
 const click=k=>page.locator('[data-do="'+k+'"]:visible').first().click()
 const expectTrack=async(id,state='running')=>{
  await page.waitForFunction(([id,state])=>{
   const t=window.tracks.at(-1)
   return t&&t.id===id&&t.node.context.state===state&&t.node.loop&&t.node.buffer.duration>8
  },[id,state])
 }
 await page.goto(url)
 await page.getByText('Ouvir trilha',{exact:true}).waitFor()
 await page.keyboard.press('Enter')
 await expectTrack(0)
 assert.equal(await page.evaluate(()=>window.tracks.length),1)
 console.log('Abertura via Enter quando há bloqueio OK')
 await click('count:2')
 await expectTrack(0)
 await click('start')
 await expectTrack(1)
 await click('pause')
 await click('music')
 await page.waitForFunction(()=>window.tracks.at(-1).node.context.state==='running'&&!window.lagoaMusic.config.enabled&&!window.lagoaMusic.playing())
 const before=await page.evaluate(()=>window.effects)
 await click('close')
 assert(await page.evaluate(()=>window.effects)>before)
 await click('pause')
 await click('music')
 await expectTrack(1)
 await click('sound')
 await expectTrack(1,'suspended')
 await click('sound')
 await expectTrack(1)
 await click('home')
 await expectTrack(0)
 console.log('Abertura, disputa, som geral e pausa independente OK')

 const restore=async g=>{
  if(await page.locator('[data-do="pause"]:visible').count()){await click('pause');await click('home')}
  await page.evaluate(s=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(s)),g)
  await page.reload()
  await click('continue')
  await expectTrack(g.draw?3:1)
 }
 const g=game(2,0,42)
 g.areas[0].units=[3,1]
 // Seleciona uma semente que realmente conquiste a área no primeiro ataque.
 for(let seed=1;seed<10000;seed++){
  g.seed=seed
  const test=structuredClone(g)
  order(test,0,'attack',0,1,1)
  if(owner(test.areas[0])===0)break
 }
 await restore(g)
 await click('attack')
 await expectTrack(2)
 await expectTrack(1)
 assert(await page.evaluate(()=>window.tracks.at(-1).offset>0))
 console.log('Conquista e retomada do tema territorial OK')
 await click('pause');await click('home')
 const last=game(2,0,55)
 last.players[0].pv=12
 last.players[1].pv=12
 last.deck=[0,1]
 last.draw={order:[0,1],bets:[2,2],guesses:[-1,-1],cards:[],step:'guess'}
 last.pot=4
 await restore(last)
 await click('guess:1')
 await expectTrack(0)
 await click('advance')
 await page.getByText('Você venceu!').waitFor()
 await expectTrack(0)
 await click('home')
 last.players[1].pv=35
 last.final=true
 await restore(last)
 await click('guess:0')
 await page.getByRole('heading',{name:/acertou!/i}).waitFor()
 await click('advance')
 await page.getByRole('dialog',{name:/venceu!/}).waitFor()
 await expectTrack(1)
 assert.equal(musicScene({draw:{step:'result',cards:[],guesses:[0,1]}},false),'map')
 assert.deepEqual(errors,[])
 console.log('Bicho, vitória e derrota OK')
}finally{await browser.close()}
