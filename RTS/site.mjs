// Gera a entrada para o GitHub Pages a partir da edição independente já testada.
// Rode na pasta RTS depois de npm run build. A cópia offline fica em dist/.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {arquivos} from './acoes-bicheiros.js'

const html=readFileSync('../Jogar.html','utf8')
if(!html.includes('id="pecas-3d" type="application/json">{'))throw Error('Execute npm run build antes de gerar o site.')
const sources={
 avenida:'Trilha/Avenida-de-Maio.mp3', noite:'Trilha/Depois-da-Meia-Noite.mp3',
 globo:'RTS/Globo.glb'
}
arquivos.forEach((name,i)=>sources['bicheiro-'+i]='RTS/bicheiros-3d/'+name+'.glb')
function asset(file,text){
 const data=readFileSync('../'+file)
 if(data.toString('base64')!==text)throw Error('Arquivo diferente da versão offline: '+file)
 return file+'?v='+createHash('sha256').update(data).digest('hex').slice(0,12)
}
const files={}
let page=html.replace(/<script type="application\/octet-stream" id="([^"]+)">([^<]+)<\/script>/g,(_,id,data)=>{
 files[id]=asset(sources[id]||'Trilha/Estudio/'+id+'.mp3',data)
 return '<script type="application/octet-stream" id="'+id+'"></script>'
})
const models={}
page=page.replace(/<script id="pecas-3d" type="application\/json">([^<]+)<\/script>/,(_,json)=>{
 for(const [name,data] of Object.entries(JSON.parse(json)))models[name]=asset('RTS/modelos/'+name+'.glb',data)
 return '<script id="pecas-3d" type="application/json"></script>'
})

// O jogo lê os mesmos elementos de dados nas duas edições. Só a entrega dos recursos muda.
async function start(files,models,opening,play){
 const progress=document.getElementById('loading')
 let count=0
 const total=Object.keys(files).length+Object.keys(models).length
 async function read(url){
  const res=await fetch(url)
  if(!res.ok)throw Error('Falha ao carregar '+url)
  const data=await res.blob()
  const text=await new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result.split(',')[1])
   reader.onerror=()=>reject(reader.error)
   reader.readAsDataURL(data)
  })
  progress.value=++count/total
  return text
 }
 try{
  const tracks=Object.entries(files).map(async ([id,url])=>{
   document.getElementById(id).textContent=await read(url)
   if(id==='avenida')opening()
  })
  const pieces=Object.entries(models).map(async ([key,url])=>[key,await read(url)])
  const [,entries]=await Promise.all([Promise.all(tracks),Promise.all(pieces)])
  document.getElementById('pecas-3d').textContent=JSON.stringify(Object.fromEntries(entries))
  play()
  document.getElementById('load-screen').remove()
 }catch(e){
  console.error(e)
  progress.hidden=true
  document.getElementById('load-info').textContent='Não foi possível carregar o jogo.'
  document.getElementById('retry').hidden=false
 }
}
const scripts=[]
page=page.replace(/<script>([\s\S]*?)<\/script>/g,(_,js)=>{scripts.push(js);return ''})
if(scripts.length!==2||!files.avenida||!files.noite||!models.Miliciano)throw Error('Estrutura do jogo inesperada')
const loader='<div id="load-screen" style="position:fixed;inset:0;z-index:9999;display:grid;place-content:center;text-align:center;gap:18px;background:#092f35;color:#fff1cc;font-family:Body,sans-serif"><b style="font:32px Title;color:#ffbf41">LAGOA DE MAIO</b><span id="load-info" role="status">Carregando a cidade…</span><progress id="loading" aria-label="Progresso" style="accent-color:#ffbf41;width:100%" max="1" value="0"></progress><a id="retry" href="Jogar.html" style="color:#ffbf41" hidden>Tentar novamente</a></div>'
const boot='<script>('+start.toString()+')('+JSON.stringify(files)+','+JSON.stringify(models)+',()=>{'+scripts[0]+'},()=>{'+scripts[1]+'})</script>'
page=page.replace('</body>',()=>loader+boot+'</body>')
mkdirSync('../dist',{recursive:true})
writeFileSync('../dist/Jogar.html',html)
writeFileSync('../Jogar.html',page)
