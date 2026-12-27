import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {game} from './game.js'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(20000)
 const url=new URL('../Jogar.html',import.meta.url).href
 const click=key=>page.locator('[data-do="'+key+'"]:visible').last().click()
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lagoa1987.tbs1')))
 const g=game(2,8,290)
 g.players[0].money=70;g.market=[16,5,22];g.stock=g.stock.filter(c=>!g.market.includes(c))
 g.areas[2].units[1]=3
 await page.goto(url)
 await page.evaluate(g=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(g)),g)
 await page.reload();await click('continue')
 await click('store')
 await click('buy:22:-1')
 await click('buy:5:-1')
 await page.setViewportSize({width:390,height:844})
 assert(await page.locator('.dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
 await page.getByText('Conversão disponível',{exact:false}).waitFor()
 await click('buy:16:-1')
 assert.equal((await state()).players[0].money,40)
 assert.equal((await state()).players[0].honor,1)
 await page.locator('.review-panel').waitFor()
 assert.equal(await page.locator('.dialog:visible').count(),0)
 await click('review')
 await page.getByText(/Das suas empresas/).waitFor()
 assert.equal((await state()).players[0].paidBusiness.prestige,1)
 await click('bet:0');await click('advance')
 await click('pause')
 await page.locator('input[data-volume="effects"]').fill('40')
 await page.locator('input[data-volume="music"]').fill('50')
 await click('close')
 await page.reload();await click('continue')
 await click('pause')
 assert.equal(await page.locator('input[data-volume="effects"]').inputValue(),'40')
 assert.equal(await page.locator('input[data-volume="music"]').inputValue(),'50')
 assert.deepEqual(errors,[])
 console.log('OK: compras, saldo, prestígio, conversão disponível, renda no sorteio, tela móvel e volumes salvos.')
}finally{await browser.close()}
