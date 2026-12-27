import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {game} from './game.js'

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
const key='lagoa1987.tbs1',errors=[]
try{
 const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 page.setDefaultTimeout(25000)
 page.on('pageerror',e=>errors.push(e.message))
 const click=id=>page.locator('[data-do="'+id+'"]:visible').last().click()
 const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
 const load=async g=>{
  if(await page.locator('[data-do="pause"]:visible').count()){await click('pause');await click('home')}
  await page.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[key,g])
  await page.reload();await click('continue')
 }
 const shot=async label=>{if(process.env.TV_SHOTS)await page.screenshot({path:process.env.TV_SHOTS+'/'+label+'.jpg',quality:88})}
 await page.goto(new URL('../Jogar.html',import.meta.url).href)
 assert.equal(await page.locator('[data-do="moveRule"]').count(),0)
 assert.match(await page.locator('.chosen').innerText(),/Descobre a primeira bola do globo e ganha 3 pontos por acerto/)
 await shot('abertura');await click('start')
 assert.equal((await state()).players[0].home,1)
 await shot('hud');assert.equal(await page.locator('[data-do="allocate"]').count(),0)
 assert.equal(await page.locator('footer .action').count(),5)
 await click('move');await click('area:2')
 assert(await page.locator('[data-do="move"]').isEnabled())
 await page.reload();await click('continue');await click('area:2')
 await click('move');await click('area:1')
 assert.equal((await state()).players[0].orders,1)
 await click('hire')
 await page.locator('.review-panel').waitFor()
 const last=await state()
 assert.equal(last.players[0].orders,0);assert.equal(last.draw,null);assert(last.review)
 assert.equal(await page.locator('[data-do="endturn"]:visible').count(),0)
 await shot('turno')
 await page.reload();await click('continue')
 await page.locator('.review-panel').waitFor()
 assert.deepEqual(await state(),last)
 await click('review')
 if(await page.locator('[data-do="bet:0"]').count())await click('bet:0')
 await click('advance')
 assert.equal((await state()).players[0].orders,3)
 const t=game(2,6,123);t.players[0].honor=2
 await load(t);await click('trade');await shot('troca');await click('confirmTrade')
 assert.equal((await state()).players[0].pv,1)
 const s=game(2,7,88);s.players[0].money=60;s.players[0].cards=[0,5,9];s.market=[15,22,16]
 await load(s);await click('store');await click('buy:15:-1');await click('finishBuy');await click('close')
 assert.deepEqual((await state()).players[0].paidColors,[0])
 await page.setViewportSize({width:1366,height:768})
 const old=game(4,2,2);delete old.rules;old.players[0].home=0;old.areas[1].units[0]=0;old.areas[0].units[0]=3
 await load(old);assert.equal((await state()).players[0].home,0)
 await click('mil');await shot('eurico');assert((await state()).areas[0].mil)
 const tied=game(3,1,2);tied.players.forEach((p,i)=>p.pv=i===2?15:9)
 tied.players[2].stamp=3;tied.players[2].money=0;tied.areas[tied.players[2].home].units[2]=0;tied.final=true;tied.finished=true
 await load(tied)
 await page.getByRole('heading',{name:'Vitória compartilhada'}).waitFor()
 await shot('empate')
 assert.deepEqual(errors,[])
 console.log('OK: movimento repetido, fim automático, retomada, Tieta, Ceará, base antiga, milícia e empate.')
}finally{await browser.close()}

