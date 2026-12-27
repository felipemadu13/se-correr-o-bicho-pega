import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {game} from './game.js'

const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',chromium.executablePath()].find(s=>s&&existsSync(s))
const browser=await chromium.launch({executablePath:exe,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,400))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Recurso externo: '+r.url())})
 const click=name=>page.locator('[data-do="'+name+'"]').first().click()
 const shot=async label=>{
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  if(process.env.GRAPHICS_SHOTS)await page.screenshot({path:join(process.env.GRAPHICS_SHOTS,label+'.jpg'),quality:92})
 }
 const zoom=n=>page.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('[data-do="in"]').click()},n)
 const state=()=>page.evaluate(()=>localStorage.getItem('lagoa1987.tbs1'))
 await page.goto(new URL('../Jogar.html',import.meta.url).href)
 await click('lighting')
 await shot('noite')
 await click('start')
 assert.equal(await page.locator('.label').count(),15)
 const original=await state()
 await zoom(8);await shot('perto-noite')
 await click('lighting')
 await shot('perto-dia')
 await page.keyboard.press('q');await page.keyboard.press('e')
 await click('center')
 assert.equal(await state(),original,'Câmera ou iluminação alterou o turno')
 await click('less');await click('slot')
 await zoom(6);await shot('maquina')
 await click('center')
 await click('area:3');await zoom(6);await shot('igreja')
 await click('center')
 await click('area:1');await zoom(5);await shot('farol')
 await click('lighting')
 await page.reload()
 await page.locator('[data-do="lighting"][aria-label="Ver de dia"]').waitFor()
 await click('continue')
 assert.equal(JSON.parse(await state()).areas[game(4).players[0].home].slots[0],1)
 await page.setViewportSize({width:390,height:844})
 await shot('celular')
 await click('lighting')
 await click('move');await click('area:2')
 await shot('mover')
 assert.equal(JSON.parse(await state()).areas[2].units[0],2)
 // Vila Nova muda de domínio ao entrar e sair o último capanga do jogador.
 await click('pause');await click('home')
 const district=game(4,0,192)
 district.areas[6].units[0]=2
 for(const id of [8,9,10,11])district.areas[id].units[2]=1
 district.areas[12].units[2]=2
 await page.evaluate(g=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(g)),district)
 await page.setViewportSize({width:1440,height:900})
 await page.reload();await click('continue')
 await shot('dominio-dia')
 await click('lighting');await shot('dominio-noite');await click('lighting')
 await click('area:6');await click('move');await click('area:9')
 const vilaNova=page.locator('[data-do="area:9"]')
 assert.match(await vilaNova.getAttribute('class'),/war/)
 await shot('dominio-disputa')
 await click('move');await click('area:6')
 assert.doesNotMatch(await vilaNova.getAttribute('class'),/war/)
 await shot('dominio-retomado')
 // Limite visual por praça, incluindo milícia e quatro famílias, sem tocar em perfis de uso normal.
 const crowded=game(4,0,192)
 for(const b of crowded.areas){b.units=[6,3,5,2];b.slots=[1,2,1,2];b.mil=true}
 await click('pause');await click('home')
 await page.evaluate(g=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(g)),crowded)
 await page.setViewportSize({width:1366,height:768})
 await page.reload();await click('continue')
 assert.equal(await page.locator('.label.war').count(),15)
 await shot('cheio')
 await zoom(7);await shot('disputa')
 assert.equal(await page.evaluate(()=>document.querySelector('#city').getContext('webgl2').isContextLost()),false)
 assert.deepEqual(errors,[])
 console.log('OK: jogo offline, 15 bairros, iluminação, zoom, rotação, máquina, retomada, movimento reduzido e lotação máxima.')
}finally{await browser.close()}
