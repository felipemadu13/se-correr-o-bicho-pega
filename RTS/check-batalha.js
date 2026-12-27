import {chromium} from 'playwright-core'
import {game,order,endTurn} from './game.js'
import assert from 'node:assert/strict'

const key='lagoa1987.tbs1'
function fixture(){
 const g=game(2,0,42,0)
 g.players[1].boss=4
 g.players[1].team=1
 g.areas[0].units=[3,2]
 for(let seed=1;seed<8000;seed++){
  g.seed=seed
  const a=structuredClone(g)
  assert.equal(order(a,0,'attack',0,1,1),undefined)
  const b=a.visuals.at(-1).battle
  if(b.hit===2&&b.def===1)return [g,a]
 }
 throw Error('Não foi encontrado um combate com as perdas esperadas')
}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
const errors=[]
async function open(initial,reducedMotion='no-preference'){
 const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,reducedMotion})
 page.on('pageerror',e=>{errors.push(e);console.log(e.message.slice(0,180))})
 page.setDefaultTimeout(26000)
 await page.addInitScript(([key,g])=>localStorage.setItem(key,JSON.stringify(g)),[key,initial])
 await page.goto(new URL('../Jogar.html',import.meta.url).href)
 const click=name=>page.locator('[data-do="'+name+'"]').first().click()
 const shot=async name=>{if(process.env.TV_SHOTS)await page.screenshot({path:process.env.TV_SHOTS+'/'+name+'.jpg',quality:92})}
 const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const scene=page.locator('#confronto')
 const phase=p=>page.locator('#confronto[data-phase="'+p+'"]:visible').waitFor()
 const pause=async()=>{await page.keyboard.press('Space');await page.locator('[aria-label="Continuar cena"]').waitFor()}
 const end=async()=>{await page.keyboard.press('Escape');await scene.waitFor({state:'hidden'})}
 await click('continue')
 return {page,click,shot,save,scene,phase,pause,end}
}
try{
 const [g,post]=fixture()
 console.log('Semente',g.seed)
 const {page,click,shot,save,scene,phase,pause,end}=await open(g)
 await click('attack')
 await phase('attack')
 await pause()
 await shot('acao')
 console.log(await scene.innerText())
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(450)
 await shot('celular')
 await page.locator('[data-scene="advance"]').click()
 await phase('result')
 await pause()
 console.log(await scene.innerText())
 await shot('resultado-celular')
 await page.setViewportSize({width:1366,height:768})
 await page.waitForTimeout(420)
 await shot('resultado')
 assert.match(await scene.innerText(),/−2 capangas/)
 assert.match(await scene.innerText(),/−1 capanga/)
 await end()
 assert.deepEqual(await save(),post)
 await click('score')
 await page.locator('[data-do^="replay:"]:visible').first().click()
 await phase('ready')
 await phase('reply')
 await shot('defesa')
 await phase('result')
 await scene.waitFor({state:'hidden'})
 await click('pause')
 await click('home')
 assert.deepEqual(await save(),post)
 await click('continue')
 await page.waitForTimeout(550)
 assert.equal(await scene.isVisible(),false)
 await page.close()
 console.log('Ataque, defesa, perdas, reprise e retomada OK')

 // No último ataque, a cena do jogador ainda deve preceder as jogadas rivais.
 {
  const f=structuredClone(g);f.players[0].orders=1
  const expected=structuredClone(f)
  order(expected,0,'attack',0,1,1)
  assert(expected.review)
  assert.equal(expected.visuals[0].who,0)
  const t=await open(f)
  await t.click('attack');await t.phase('ready');await t.pause()
  assert.deepEqual(await t.save(),expected)
  await t.end()
  await t.page.locator('.review-panel').waitFor()
  assert.deepEqual(await t.save(),expected)
  await t.page.close()
  console.log('Ataque como última ação e passagem automática da vez OK')
 }
 // O alvo explícito é a milícia. O ataque não pode atingir o outro jogador.
 {
  const f=structuredClone(g);f.areas[0].mil=true
  const expected=structuredClone(f);order(expected,0,'attack',0,1,-1)
  const t=await open(f)
  await t.click('attack');await t.click('target:-1')
  await t.phase('ready')
  await t.page.locator('[data-scene=advance]').click()
  await t.phase('result');await t.pause()
  assert.match(await t.scene.innerText(),/Desmobilizada/)
  await t.end()
  assert.deepEqual(await t.save(),expected)
  await t.page.close()
 }
 // O escudo protege do ataque normal. A milícia pode continuar causando perdas.
 {
  const f=structuredClone(g);f.areas[0].mil=true;f.players[1].shield=true
  let expected
  do{f.seed++;expected=structuredClone(f);order(expected,0,'attack',0,1,1)}while(!expected.visuals[0].battle.mil)
  const t=await open(f)
  await t.click('attack');await t.click('target:1')
  await t.phase('attack');await t.pause()
  assert.match((await t.scene.innerText()).toLowerCase(),/escudo/)
  await t.page.locator('[data-scene=pause]').click()
  await t.phase('militia');await t.pause()
  assert.match((await t.scene.innerText()).toLowerCase(),/milícia atinge/)
  await t.shot('milicia')
  await t.page.locator('[data-scene=advance]').click();await t.phase('result');await t.end()
  assert.deepEqual(await t.save(),expected)
  await t.page.close()
 }
 console.log('Milícia, escolha de alvo e escudo OK')
 {
  const f=structuredClone(g);f.areas[0].units[1]=0;f.areas[0].slots[1]=2
  const t=await open(f,'reduce')
  await t.page.setViewportSize({width:720,height:360})
  await t.click('attack');await t.phase('result');await t.pause()
  assert.match(await t.scene.innerText(),/−2 máquinas/)
  assert.equal(await t.scene.evaluate(el=>el.classList.contains('still')),true)
  await t.shot('reduzido')
  await t.end();await t.page.close()
 }
 {
  const f=structuredClone(g);f.areas[0].units=[1,4]
  const expected=structuredClone(f)
  endTurn(expected)
  assert.ok(expected.visuals.some(v=>v.battle&&v.to===0))
  const t=await open(f)
  await t.click('endturn');await t.phase('ready');await t.pause()
  assert.match((await t.scene.innerText()).toLowerCase(),/defesa · você/)
  await t.shot('rival')
  await t.end()
  await t.page.locator('[data-do=review]').waitFor()
  await t.page.locator('.review-panel [data-do^="replay:"]').first().click()
  await t.phase('ready');await t.end()
  await t.page.locator('[data-do=review]').waitFor()
  assert.deepEqual(await t.save(),expected)
  await t.click('review')
  await t.page.getByRole('dialog',{name:'Deu zebra?'}).waitFor()
  await t.page.close()
 }
 console.log('Máquinas, redução de movimento, ataque rival, reprise e sorteio OK')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
