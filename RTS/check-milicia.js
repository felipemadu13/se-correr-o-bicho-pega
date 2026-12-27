import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {game,order} from './game.js'
import {existsSync} from 'node:fs'

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
const key='lagoa1987.tbs1',g=game(2,2,42)
const id=g.players[0].home
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},offline:true})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,g])
 await page.goto(new URL('../Jogar.html',import.meta.url).href)
 await page.locator('[data-do="continue"]').first().click()
 const model=existsSync(new URL('./modelos/Miliciano.glb',import.meta.url))?'modelo':'reserva'
 await page.locator('html[data-milicia="'+model+'"]').waitFor({timeout:30000,state:'attached'})
 await page.locator('html[data-capangas="5"]').waitFor({timeout:30000,state:'attached'})
 await page.locator('[data-do="mil"]').click()
 await page.waitForTimeout(900)
 const expected=structuredClone(g)
 assert.equal(order(expected,0,'mil',id),undefined)
 const save=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert.equal(save.areas[id].mil,true)
 assert.equal(save.players[0].money,expected.players[0].money)
 assert.equal(save.players[0].orders,expected.players[0].orders)
 for(let i=0;i<4;i++)await page.locator('[data-do="in"]').click()
 await page.waitForTimeout(900)
 if(process.env.TV_SHOTS)await page.screenshot({path:process.env.TV_SHOTS+'/miliciano-mapa.jpg',quality:92})
 await page.locator('[data-do="attack"]').click()
 await page.locator('#confronto:visible').waitFor({timeout:15000})
 await page.locator('#confronto[data-phase="reply"]:visible').waitFor({timeout:15000})
 await page.keyboard.press('Space')
 if(process.env.TV_SHOTS)await page.screenshot({path:process.env.TV_SHOTS+'/miliciano-combate.jpg',quality:92})
 assert.deepEqual(errors,[])
 console.log('OK: instalação, modelo da milícia, elenco das famílias, combate e página offline.')
}finally{await browser.close()}
