import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {game,endTurn,completeReview,odds} from './game.js'
import {join} from 'node:path'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',e=>{if(['warning','error'].includes(e.type()))console.log(e.text().slice(0,170))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Recurso externo')})
 page.setDefaultTimeout(16000)
 const click=key=>page.locator('[data-do="'+key+'"]:visible').last().click()
 const shot=async n=>{
  await page.waitForTimeout(500)
  if(process.env.TV_SHOTS)await page.screenshot({path:join(process.env.TV_SHOTS,n+'.jpg'),quality:91})
 }
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lagoa1987.tbs1')))
 await page.goto(new URL('../Jogar.html',import.meta.url).href)
 const load=async s=>{
  if(await page.locator('[data-do="pause"]:visible').count()){await click('pause');await click('home')}
  await page.evaluate(g=>localStorage.setItem('lagoa1987.tbs1',JSON.stringify(g)),s)
  await page.reload();await click('continue')
 }
 const g=game(4,0,92)
 endTurn(g);completeReview(g);g.deck=Array.from({length:25},(_,n)=>n)
 g.draw.bets=[-1,2,1,5];g.players[0].pv=0
 await load(g)
 await page.locator('#drum canvas').waitFor()
 await shot('bet')
 await click('bet:2')
 const checkNeutral=async()=>{
  assert.doesNotMatch(await page.locator('#tvdata').innerHTML(),/sem chance|impossível|impossible|unlikely|zero-chance|probabilidade|%/i)
  const choices=await page.locator('.predictions button').evaluateAll(nodes=>nodes.map(b=>[b.className,b.title,b.getAttribute('aria-label'),b.disabled]))
  assert.deepEqual(choices,[0,1,2,3,4].map(i=>{
   const label=i===1?'1 zebra':i+' zebras'
   return ['forecast',label,label,false]
  }))
 }
 const checkGuesses=async()=>{
  await checkNeutral()
  assert.deepEqual(await page.locator('.forecast').allTextContents(),['0','1','2','3','4'])
  assert.doesNotMatch(await page.locator('#tvdata').innerHTML(),/%|chances calculadas|impossible|restam|restantes|pista do Nelsinho|Avestruz/i)
  assert.equal(await page.locator('#rack .orb').count(),1)
  assert.equal(await page.locator('#rack .empty').count(),3)
  assert.equal(await page.locator('#rack .orb').textContent(),'01AvestruzZebra')
  assert.deepEqual((await state()).deck,g.deck)
 }
 await checkGuesses()
 await shot('palpites')
 assert.equal((await state()).draw.step,'guess')
 await page.setViewportSize({width:390,height:844});await checkGuesses();await shot('palpites-celular')
 await page.reload();await click('continue');await checkGuesses()
 const preview=await page.locator('#rack .orb').elementHandle()
 await click('guess:2')
 assert(await preview.evaluate(e=>e.isConnected&&e.parentElement.firstElementChild===e))
 await page.waitForTimeout(950);await shot('spinning')
 const paid=await state()
 assert.equal(paid.draw.step,'result')
 assert.deepEqual(paid.draw.cards,[0,1,2,3])
 assert.deepEqual(paid.deck,g.deck.slice(4))
 assert.equal(paid.players[0].money,g.players[0].money-2+12)
 await page.locator('[data-do="advance"]').waitFor();await shot('win-phone')
 assert(await preview.evaluate(e=>e.isConnected))
 assert.deepEqual(await page.locator('#rack .orb span').allTextContents(),['01','02','03','04'])
 await page.setViewportSize({width:1366,height:768});await shot('win')
 await page.reload();await click('continue')
 assert.deepEqual(await state(),paid)
 await click('advance');await shot('city')
 assert.equal((await state()).cycle,2)
 await click('store');await shot('store');await click('close')
 await click('move');await shot('direction')
 await click('pause');await click('home');await shot('intro')
 await load(g);await click('bet:2');await click('guess:2')
 await click('skip');assert.deepEqual(await state(),paid)
 await click('advance')
 await page.emulateMedia({reducedMotion:'reduce'})
 const ordinary=structuredClone(g)
 ordinary.players[0].boss=4
 await load(ordinary);await click('bet:2')
 assert.equal(await page.locator('#rack .empty').count(),4)
 assert.doesNotMatch(await page.locator('#tvdata').innerHTML(),/%|restam|restantes|bola revelada/i)
 await click('guess:2');await click('advance')
 const lisa=structuredClone(g)
 lisa.deck=[1,0,...g.deck.slice(2)]
 await load(lisa);await click('bet:2')
 assert.equal(await page.locator('#rack .orb').textContent(),'02ÁguiaLisa')
 await click('guess:2')
 assert.deepEqual(await page.locator('#rack .orb span').allTextContents(),['02','01','03','04'])
 await click('advance')
 // Mesmo quando 3 e 4 não podem sair, toda escolha livre tem a mesma apresentação.
 const few=structuredClone(g)
 few.deck=[1,3,5,7,0,2]
 await load(few);await click('bet:2')
 assert.deepEqual(odds(await state()).slice(3),[0,0])
 await checkNeutral()
 await shot('sorteio-sem-dicas')
 await page.setViewportSize({width:390,height:844})
 await checkNeutral()
 await shot('sorteio-sem-dicas-celular')
 await click('guess:4');assert.equal((await state()).draw.guesses[0],4)
 await click('advance')
 await page.setViewportSize({width:1366,height:768})
 await load(g);await click('bet:0')
 assert.equal(await page.locator('[data-do="skip"]').count(),0)
 await click('advance');assert.equal((await state()).cycle,2)
 const two=game(2,0,1)
 endTurn(two);completeReview(two)
 await load(two);await click('bet:0')
 await page.getByText('Sorteio cancelado').waitFor()
 assert.equal((await state()).players[0].money,two.players[0].money)
 assert.deepEqual(errors,[])
 console.log('OK: TV, bola do Nelsinho lisa e listrada, demais personagens, palpites sem contagem nem porcentagens, resultado, retomada, pular, passar, cancelamento e movimento reduzido.')
}finally{await browser.close()}
