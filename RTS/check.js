import {game,endTurn,completeReview} from './game.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling'],headless:true})
const dir=pathToFileURL(process.cwd()+'/../Jogar.html').href
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.log('ERROR',e))
 page.on('console',e=>{if(e.type()!=='log')console.log(e.text().slice(0,250))})
 page.setDefaultTimeout(15000)
 const click=async name=>{await page.locator('[data-do="'+name+'"]').first().click()}
 const shot=async file=>{if(!process.env.TV_SHOTS)return;await page.waitForTimeout(700);await page.screenshot({path:process.env.TV_SHOTS+'/'+file+'.jpg',quality:87})}
 await page.setViewportSize({width:1366,height:768})
 await page.goto(dir)
 await shot('menu')
 console.log((await page.locator('body').innerText()).slice(0,250))
 await click('pick');await click('pick:4');await click('start')
 await shot('match')
 const stable=await page.locator('.cash').innerText()
 await page.waitForTimeout(1200)
 if(await page.locator('.cash').innerText()!==stable)throw new Error('Renda mudou sem encerrar turno')
 if(await page.locator('[data-do="speed"]').count())throw new Error('Controle RTS ainda presente')
 await click('move');await click('area:2')
 await click('store');await shot('shop');await click('close')
 await click('pause');await click('home');await click('continue')
 await page.setViewportSize({width:390,height:844});await shot('mobile')
 await click('score');await click('close')
 await click('endturn')
 await page.locator('.review-panel').waitFor()
 if(await page.getByRole('dialog',{name:'Deu zebra?'}).count())throw new Error('Sorteio abriu antes da revisão')
 await page.locator('[data-do="review"]:enabled').waitFor({timeout:30000})
 await click('review')
 await page.getByRole('dialog',{name:'Deu zebra?'}).waitFor().catch(async e=>{console.log((await page.locator('body').innerText()).slice(-3000));throw e})
 await page.waitForTimeout(700)
 if(await page.getByRole('dialog',{name:'Deu zebra?'}).count()!==1)throw new Error('Sorteio avançou sozinho')
 if(await page.locator('[data-do="bet:0"]').count())await click('bet:0')
 await click('advance')
 if(!/rodada\s*2/i.test(await page.locator('.time').innerText()))throw new Error('Rodada não avançou')
 await page.setViewportSize({width:1366,height:768})
 await click('pause');await click('home')
 const g=game(2,0,55);g.players[1].think=10000;g.players[1].pv=12;g.players[0].pv=12
 g.deck=[0,1,...g.deck.filter(c=>c>1)];endTurn(g);completeReview(g)
 await page.evaluate(s=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(s)),g)
 await page.reload();await click('continue');await click('bet:2')
 await click('guess:1');await click('skip');await shot('draw');await click('advance')
 await page.getByText('Você venceu!').waitFor();await click('home')
 await page.getByText('Iniciar partida').waitFor()
 console.log('ok')
}finally{await browser.close()}


