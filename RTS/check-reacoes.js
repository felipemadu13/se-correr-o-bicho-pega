import {chromium} from 'playwright-core'
import {game} from './game.js'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const page=await browser.newPage({viewport:{width:1200,height:790},offline:true,reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
 const click=k=>page.locator('[data-do="'+k+'"]').first().click()
 const live=async k=>{
  const c=page.locator('canvas[data-reaction="'+k+'"][data-live]')
  await c.waitFor({timeout:30000})
  const frame=await c.evaluate(c=>c.toDataURL())
  await page.waitForTimeout(545)
  assert.notEqual(await c.evaluate(c=>c.toDataURL()),frame)
  if(process.env.ELENCO)await page.screenshot({path:join(process.env.ELENCO,'reacao'+k+'.jpg'),quality:92})
  console.log('Movimento',k)
 }
 await page.goto(process.env.GAME_URL||new URL('../Jogar.html',import.meta.url).href)
 await page.locator('.portrait canvas[data-live]').waitFor()
 await click('start');await click('store');await live(4);await click('close')
 await click('pause');await click('home')
 for(const winner of [0,1]){
  const g=game(2,0,4381);g.players[winner].pv=70;g.finished=true;g.final=true
  await page.evaluate(s=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(s)),g)
  await page.reload()
  await click('continue')
  await live(winner===0?2:3)
  await click('home')
 }
 assert.deepEqual(errors,[])
 console.log('OK: seleção, negociação e resultados em perfil temporário sem rede.')
}finally{await browser.close()}
