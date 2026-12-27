import {build} from 'esbuild'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {arquivos} from './acoes-bicheiros.js'
const read=f=>fs.readFileSync(f,'utf8'),data=f=>fs.readFileSync(f).toString('base64')
const embedded=(id,file)=>'<script type="application/octet-stream" id="'+id+'">'+data(file)+'</script>'
const studio=['click','hire','move','hit','coin','roll','stripe','ball','settle','estudio','virada']
const glbs=fs.readdirSync('modelos').filter(f=>f.endsWith('.glb')).sort()
const pecas=Object.fromEntries(glbs.map(f=>[f.slice(0,-4),data('modelos/'+f)]))
const atores=arquivos.map((file,i)=>embedded('bicheiro-'+i,'bicheiros-3d/'+file+'.glb')).join('')
const show=atores+'<script id="pecas-3d" type="application/json">'+JSON.stringify(pecas)+'</script>'+embedded('globo','Globo.glb')+studio.map(id=>embedded(id,'../Trilha/Estudio/'+id+'.mp3')).join('')
// Inicie a trilha antes de carregar os modelos e antes da criação da cena 3D.
const prelude=(await build({stdin:{resolveDir:process.cwd(),contents:
 "import {createMusic} from './music.js'; window.lagoaMusic=createMusic(()=>window.dispatchEvent(new Event('lagoa-audio-error')))"},
 bundle:true,write:false,format:'iife',minify:true,target:'es2020'})).outputFiles[0].text
const opening=embedded('avenida','../Trilha/Avenida-de-Maio.mp3')+'<script>'+prelude.replaceAll('</script','<\\/script')+'</script>'
const music=embedded('noite','../Trilha/Depois-da-Meia-Noite.mp3')
const js=(await build({entryPoints:['main.js'],bundle:true,write:false,format:'iife',minify:true,legalComments:'inline',target:'es2020'})).outputFiles[0].text
let css=read('style.css')+read('tv.css')+read('cidade.css')+read('retratos.css')+read('confronto.css')
for(let [face,f,w] of [['Title','anton',400],['Label','barlow-condensed',700],['Body','barlow',600],['Body','barlow',800],['Stamp','special-elite',400]]){
 css+='@font-face{font-family:'+face+';font-weight:'+w+';src:url(data:font/woff2;base64,'+data('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2')+') format("woff2");font-display:swap}'
}
const licenses=['three','@fontsource/anton','@fontsource/barlow','@fontsource/barlow-condensed','@fontsource/special-elite'].map(m=>read('node_modules/'+m+'/LICENSE')).join('\n')
fs.writeFileSync('../Jogar.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Se Correr o Bicho Pega • Lagoa de Maio</title><style>'+css+'</style><body><canvas id="city"></canvas><div id="map"></div><div id="hud"></div><div id="popup"></div><div id="notice" role="status"></div>'+opening+show+music+'<script>'+js.replaceAll('</script','<\\/script')+'</script><!--'+licenses.replaceAll('--','—')+'--></body></html>')

if(process.platform==='win32'){
 const compiler=process.env.SystemRoot+'/Microsoft.NET/Framework64/v4.0.30319/csc.exe'
 if(fs.existsSync(compiler))execFileSync(compiler,[
  '/nologo','/target:winexe','/platform:anycpu','/optimize+','/codepage:65001',
  '/reference:System.Windows.Forms.dll','/resource:../Jogar.html,Jogar.html','/out:../Jogar.exe','Jogar.cs'
 ],{stdio:'inherit',windowsHide:true})
}
