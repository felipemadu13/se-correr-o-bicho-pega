import assert from 'node:assert/strict'
import {wards,inside,HEX_RADIUS} from './map.js'
import {shops,sets,animals,zebra} from './cards.js'
import {game,order,tick,endTurn,completeReview,stake,guess,options,advance,scores,owner,forces,income} from './game.js'
const fresh=(boss=0)=>game(2,boss,1234)
const ok=(...args)=>assert.equal(order(...args),undefined)
const finishDraw=g=>{if(g.draw.step==='note')stake(g,0);if(g.draw.step==='guess')guess(g,options(g.draw)[0]);advance(g)}
const seen=new Set()
function visit(id){
 if(seen.has(id))return
 seen.add(id);const w=wards[id];assert(inside(w.x,w.z,w))
 for(const j of w.links){assert(wards[j].links.includes(id));visit(j)}
}
visit(0);assert.equal(seen.size,15)
for(const w of wards){
 assert.equal(w.poly.length,6)
 assert(w.links.length>0&&w.links.length<=6)
 for(let i=0;i<6;i++){
  const a=w.poly[i],b=w.poly[(i+1)%6]
  assert(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-HEX_RADIUS)<.000002,'Lados regulares')
  assert(Math.abs(Math.hypot(a[0]-w.x,a[1]-w.z)-HEX_RADIUS)<.000002,'Raio regular')
 }
 for(const b of wards.filter(b=>b!==w)){
  const shared=w.poly.filter(a=>b.poly.some(v=>a[0]===v[0]&&a[1]===v[1]))
  assert.equal(w.links.includes(b.id),shared.length===2,'Movimento exige lado compartilhado')
  assert(!inside(w.x,w.z,b),'Hexágonos não podem se sobrepor')
 }
}
assert(!wards.some(w=>inside(0,0,w)),'Lagoa central preservada')
assert.equal(animals.filter((n,i)=>zebra(i)).length,10)
assert.equal(shops.length,27)
assert.deepEqual(sets({cards:[22,23,24,20,0,5,9]}),[5])
{
 const g=fresh(),p=g.players[0],before=structuredClone(g)
 for(let n=0;n<100;n++)tick(g,1000)
 assert.deepEqual(g,before,'Tempo decorrido não pode avançar a partida ou a IA')
 assert(order(g,1,'hire',g.players[1].home),'Rival não age fora do turno')
 assert(order(g,0,'move',0,3,12));assert.equal(p.orders,3)
 ok(g,0,'slot',0);ok(g,0,'move',0,2,2)
 assert.equal(g.areas[2].units[0],2,'Movimento resolve na mesma ação')
 assert.equal(g.moves.length,0);assert.equal(forces(g,0),3);assert.equal(income(g,p),6)
 g.areas[2].units[1]=3;assert.equal(owner(g.areas[2]),-2)
 p.honor=3;ok(g,0,'extra',0);assert(order(g,0,'extra',0))
 ok(g,0,'attack',2,1,1);assert.equal(g.fights.length,0)
 assert.equal(p.orders,1);assert(!g.review)
 const cash=p.money
 ok(g,0,'move',2,1,0)
 assert.equal(p.orders,0);assert(g.review);assert.equal(g.draw,null)
 assert.equal(p.money,cash,'Ações não pagam renda automaticamente')
 assert(order(g,0,'move',2,1,0));assert(endTurn(g))
 completeReview(g);assert(g.draw);assert.equal(g.cycle,1)
 const frozen=structuredClone(g);tick(g,10000);assert.deepEqual(g,frozen,'Bicho aguarda uma decisão sem prazo')
 assert(endTurn(g));assert(order(g,0,'hire',0))
 finishDraw(g);assert.equal(g.cycle,2);assert.equal(g.active,0);assert.equal(p.orders,3);assert.equal(p.extra,false)
}
function okEnd(g){
 assert.equal(endTurn(g),undefined)
 assert(g.review);assert.equal(g.draw,null)
 const frozen=structuredClone(g);tick(g,10000);assert.deepEqual(g,frozen)
 assert(endTurn(g));assert(order(g,0,'hire',0))
 completeReview(g);assert.equal(g.review,null);assert(g.draw)
}
for(const c of shops){
 let g=fresh(),p=g.players[0];p.money=100
 g.market=[c.id];g.areas[0].units[1]=1
 ok(g,0,'buy',0,c.id+1,1)
 assert(p.cards.includes(c.id));assert.equal(p.orders,2)
 if([3,22].includes(c.id))assert.deepEqual(g.areas[0].units,[4,0])
 if(c.id===20||c.id===26){g.players[1].cards=[1];ok(g,0,'acquire',0,2,1);assert(p.cards.includes(1));assert.equal(g.players[1].money,15)}
}
{
 const g=fresh();g.players[0].pv=12;g.players[1].pv=12
 okEnd(g);g.deck=[0,1,...g.deck.filter(c=>c>1)];g.draw.bets[1]=2
 stake(g,5);assert(options(g.draw).includes(1));guess(g,1)
 assert.equal(g.draw.step,'result');assert(g.final)
 const frozen=structuredClone(g);tick(g,999);assert.deepEqual(g,frozen)
 advance(g);assert(g.finished);assert.equal(scores(g)[0].p.id,0)
}
{
 const g=fresh();okEnd(g)
 const restored=JSON.parse(JSON.stringify(g))
 finishDraw(g);finishDraw(restored);okEnd(g);okEnd(restored);assert.deepEqual(g,restored)
}
let total=0
for(let players=2;players<=4;players++)for(let seed=1;seed<=24;seed++){
 const g=game(players,seed%9,seed)
 for(let round=0;round<1000&&!g.finished;round++){
  if(g.draw)finishDraw(g);else okEnd(g)
  assert(g.players.every(p=>p.orders>=0&&p.orders<=3&&p.money>=0&&p.honor>=0))
  assert(g.areas.every(b=>[...b.units,...b.slots].every(n=>Number.isInteger(n)&&n>=0)))
  const pool=[...g.market,...g.stock,...g.players.flatMap(p=>p.cards)]
  assert.equal(pool.length,27);assert.equal(new Set(pool).size,27)
 }
 assert(g.finished,'Partida deve terminar: '+players+' jogadores, seed '+seed)
 assert(g.players.some(p=>p.pv>=15));total++
}
console.log('OK: turnos, ausência de avanço por tempo, ações imediatas, IA sequencial, Bicho sem prazo, retomada e '+total+' partidas completas.')
