import assert from 'node:assert/strict'
import {game,order,forces,completeReview,advance,stake,guess,options,scores,price,odds} from './game.js'
import {shops} from './cards.js'

// Referência impressa do projeto, folhas 3-1, 3-2 e 3-3. Preço, pontos, renda, prestígio por rodada.
const expected=[
 [19,3,5,0],[7,1,2,0],[6,0,3,0],[9,1,0,0],[10,0,5,0],[12,2,0,1],[25,5,5,0],[8,0,4,0],[14,0,1,2],
 [7,1,2,0],[16,0,2,2],[16,0,2,2],[9,1,0,0],[15,1,0,0],[20,3,0,0],[9,2,0,0],[9,3,0,0],[9,3,0,0],
 [12,2,0,0],[10,2,0,0],[35,0,0,0],[38,0,10,3],[9,1,0,0],[15,3,0,0],[21,5,3,0],[8,2,1,0],[35,0,0,0]
]
const ok=(...args)=>assert.equal(order(...args),undefined)
function payout(g){
 g.review={logs:[]};completeReview(g)
 if(g.draw.step==='note')stake(g,0)
 if(g.draw.step==='guess')guess(g,options(g.draw)[0])
 advance(g)
}
function setup(id){
 const g=game(2,8,91),p=g.players[0]
 p.money=100;g.players[1].boss=1;g.market=[id]
 g.stock=g.stock.filter(i=>i!==id)
 g.areas[0].units=[5,5]
 return g
}
for(const [id,[cost,pv,money,honor]] of expected.entries()){
 const g=setup(id),p=g.players[0],r=g.players[1]
 ok(g,0,'buy',0,id+1,1)
 assert.equal(p.money,100-cost+(id===23?5:0),shops[id].name)
 assert.equal(p.orders,2)
 assert.equal(scores(g).find(s=>s.p===p).parts[3],pv)
 assert.equal(p.honor,id===15?3:id===16?1:0)
 if(id===3||id===22)assert.deepEqual(g.areas[0].units,[8,2])
 if(id===12){
  g.active=1;g.seed=1000;ok(g,1,'attack',0,1,0)
  assert.equal(g.areas[0].units[0],5);assert.equal(p.shield,false)
  g.seed=1000;ok(g,1,'attack',0,1,0)
  assert.ok(g.areas[0].units[0]<5);g.active=0
 }
 if(id===13){
  g.seed=1;ok(g,0,'attack',0,1,1)
  assert.equal(g.areas[0].units[1],4)
 }
 if([14,17].includes(id)){
  ok(g,0,'move',0,1,2)
  assert.equal(p.orders,2)
  ok(g,0,'move',2,1,0)
  assert.equal(p.orders,1)
 }
 if(id===18)assert.equal(r.ban,true)
 if(id===19){
  g.market=[1];assert.equal(price(p,1),2)
  ok(g,0,'buy',0,2);assert.equal(p.money,88);assert.equal(p.discount,0)
  assert.equal(price(p,2),6)
 }
 if(id===20||id===26){
  r.cards=[14,15];r.taxi=true
  ok(g,0,'acquire',0,15,1)
  assert.deepEqual(r.cards,[15]);assert.equal(p.taxi,true);assert.equal(r.taxi,false)
  assert.equal(r.money,28);assert.equal(p.money,45);assert.equal(p.bid,0)
  assert.ok(order(g,0,'acquire',0,16,1))
 }
 if(id===22)assert.ok(order(g,0,'convert',0,1,1))
 if(id===23)assert.equal(r.money,3)
 for(let j=0;j<2;j++){
  const prev=p.money,prestige=p.honor,units=forces(g,0)
  payout(g)
  assert.equal(p.money-prev,units+money+(id===19?2:0),shops[id].name)
  assert.equal(p.honor-prestige,honor,shops[id].name)
  if(id===14)assert.equal(p.taxi,true)
  if(id===17)assert.equal(p.free,0)
  if(id===18)assert.equal(g.last.bets[1]===0,j===0)
  if(id===22){
   assert.ok(order(g,0,'convert',0,1,1),'Conversão não pode renovar')
   assert.deepEqual(g.areas[0].units,[8,2]);assert.equal(p.orders,3)
  }
 }
}
{
 const g=setup(23),r=g.players[1];r.money=4
 const before=forces(g,1)
 ok(g,0,'buy',0,24)
 assert.equal(forces(g,1),before-2);assert.equal(r.money,4);assert.equal(g.players[0].money,85)
}
{
 const g=setup(22);g.areas[0].units[1]=0
 ok(g,0,'buy',0,23)
 assert.ok(order(g,0,'convert',0,1,1))
 g.areas[0].units[1]=2;ok(g,0,'convert',0,1,1)
 assert.deepEqual(g.areas[0].units,[7,0])
}
{
 const g=setup(0);g.deck=Array.from({length:25},(_,i)=>i)
 g.draw={order:[0,1]}
 assert.deepEqual(odds(g),[.35,.5,.15])
 g.players[0].boss=0;assert.deepEqual(odds(g),[0,15/24,9/24])
 for(let count=2;count<=4;count++)for(let size=count;size<=25;size++){
  g.deck=g.deck.slice(0,size)
  g.draw.order=Array.from({length:count},(_,i)=>i)
  assert(Math.abs(odds(g).reduce((v,x)=>v+x,0)-1)<1e-9)
  g.deck=Array.from({length:25},(_,i)=>i)
 }
}
console.log('OK: 27 negócios, preços, pontos, renda, prestígio, efeitos, transferência, duas rodadas e chances condicionais.')

