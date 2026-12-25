import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {elenco} from './bicheiros.js'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
const out='../.oficina/animados/'
mkdirSync(out,{recursive:true})
try{
 const page=await browser.newPage({offline:true})
 page.on('pageerror',e=>console.log(e));page.on('console',e=>console.log(e.text().slice(0,400)))
 const code=(await build({stdin:{contents:`
 import {estudio} from './estudio.js'
 import {elenco} from './bicheiros.js'
 const app=estudio(),sheet=document.createElement('canvas')
 const ctx=sheet.getContext('2d')
 const w=514,h=564
 sheet.width=w*3;sheet.height=h*3
 const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 window.init=async ([a,b])=>{
  document.fonts.add(await new FontFace('Title','url(data:font/woff2;base64,'+a+')').load())
  document.fonts.add(await new FontFace('Label','url(data:font/woff2;base64,'+b+')').load())
 }
 const encode=c=>c.toDataURL('image/jpeg',.946).split(',')[1]
 const enc=frame=>{const c=mk(frame.width,frame.height);c.getContext('2d').drawImage(frame,0,0);return c.toDataURL('image/webp',.91).split(',')[1]}
 window.cast=async ([id,data,clip,mode])=>{
  const raw=atob(data),buf=new Uint8Array(raw.length)
  for(let j=0;j<buf.length;j++)buf[j]=raw.charCodeAt(j)
  const actor=await app.load(buf.buffer)
  const x=(id%3)*w,y=Math.floor(id/3)*h
  const image=app.draw(actor,id,{w:w*1.5,h:h*1.5,clip,t:[.362,1.54,2.25,1.7,2.12][clip],mode})
  ctx.fillStyle='#151424';ctx.fillRect(x,y,w,h)
  ctx.drawImage(image,x+2,y+2,w-4,h-4)
  const fade=ctx.createLinearGradient(0,y+h-136,0,y+h)
  fade.addColorStop(0,'#100e1c00');fade.addColorStop(1,'#100d19ee')
  ctx.fillStyle=fade;ctx.fillRect(x+2,y+h-136,w-4,134)
  ctx.fillStyle='#f7bf70';ctx.fillRect(x+24,y+h-67,31,3)
  ctx.font='35px Title';ctx.fillStyle='#fff1d6';ctx.letterSpacing='1px'
  ctx.fillText(elenco[id].name.toUpperCase(),x+23,y+h-20)
  ctx.textAlign='right';ctx.font='16px Label';ctx.letterSpacing='3px';ctx.fillStyle='#f7c782'
  ctx.fillText('0'+(id+1),x+w-24,y+h-24);ctx.textAlign='left'
  const thumb=enc(app.draw(actor,id,{mode:3,w:256,city:false,t:.382}))
  const turn=enc(app.draw(actor,id,{mode:0,w:512,t:.382}))
  actor.dispose()
  return [thumb,turn]
 }
 window.poster=()=>encode(sheet)
 `,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
 await page.addScriptTag({content:code})
 await page.evaluate(a=>window.init(a),['anton/files/anton-latin-400-normal','barlow-condensed/files/barlow-condensed-latin-700-normal'].map(s=>readFileSync('node_modules/@fontsource/'+s+'.woff2').toString('base64')))
 const clip=Number(process.argv[2]||0),mode=Number(process.argv[3]||0)
 const thumbs=[]
 for(const {i,name} of elenco){
  const file=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll(' ','-')+'.glb'
  const data=readFileSync('../Personagens/'+file).toString('base64')
  thumbs.push(await page.evaluate(a=>window.cast(a),[i,data,clip,mode]))
 }
 const jpeg=Buffer.from(await page.evaluate(()=>window.poster()),'base64')
 writeFileSync(out+'cast'+clip+mode+'.jpg',jpeg)
 if(!clip&&!mode){
  writeFileSync('../Personagens/Personagens-3D.jpg',jpeg)
  writeFileSync('retratos.json',JSON.stringify(thumbs))
 }
}finally{await browser.close()}
