import assert from 'node:assert/strict'
import {game,order,endTurn,completeReview,advance,stake,owner,forces,income,restoreRules,slotSpace,activeSlots,odds,winners,scores} from './game.js'
import {startingHomes} from './map.js'
import {sets,shops} from './cards.js'

function setup(...bosses){
 const g=game(bosses.length,bosses[0],21)
 g.players.forEach((p,i)=>p.boss=bosses[i])
 return g
}
const ok=(g,...args)=>assert.equal(order(g,...args),undefined)
const close=g=>{g.review={logs:[]};completeReview(g)}
function hit(g,seed,to=1,id=0){
 g.seed=seed;ok(g,0,'attack',id,1,to)
 return g.visuals.at(-1).battle
}
{
 const g=setup(2,1)
 ok(g,0,'mil',0)
 assert.equal(hit(g,1112,-1).hit,2)
 assert.equal(g.areas[0].mil,false)
 assert.equal(g.players[0].pv,0)
 assert.equal(g.players[0].orders,1)
 for(const b of g.areas.slice(0,4)){b.units[0]=1;b.mil=true}
 close(g);assert.equal(g.players[0].pv,2)
}
for(const i of [0,1]){
 const g=i?setup(1,2):setup(2,1),r=g.players[1-i],base=g.areas[r.home]
 base.units[r.id]=0;base.units[i]=2;base.mil=true
 close(g);assert.equal(g.players[i].pv,1);assert.equal(base.units[r.id],1)
}
{
 const g=setup(6,1);g.areas[0].units=[1,1];g.areas[0].mil=true
 const b=hit(g,10)
 assert.deepEqual([b.hit,b.def,b.mil],[0,0,1])
 assert.equal(b.defenderLoss.militia,1)
 assert.deepEqual(b.points,[0,0]);assert.equal(g.players[0].honor,0)
}
{
 const g=setup(6,1,0);g.areas[0].units=[3,1,2]
 const b=hit(g,1112)
 assert.equal(b.points[0],1);assert.equal(b.honor[0],0)
 const a=hit(g,1112,2)
 assert.equal(a.points[0],3);assert.equal(a.honor[0],1)
}
for(const n of [1,4]){
 const g=setup(4,1);g.areas[0].units=[4,n]
 assert.equal(hit(g,1121).points[0],n===1?3:6)
}
{
 const g=setup(1,8);g.areas[0].units=[1,1];g.areas[0].mark=1
 const b=hit(g,10)
 assert.equal(b.intervention,1);assert.equal(b.points[1],3)
 assert.equal(g.areas[0].mark,-1)
}
{
 const g=setup(1,5,8);g.areas[0].units=[1,0,0];g.areas[0].slots[1]=1;g.areas[0].mark=2
 const b=hit(g,255)
 assert.equal(b.intervention,-1);assert.deepEqual(b.defenseRoll,[])
 assert.equal(g.areas[0].mark,2);assert.equal(b.points[2],0)
 g.areas[0].units=[1,1,0];assert.equal(hit(g,10).points[2],3)
}
{
 const g=setup(3,1);g.areas[0].units=[6,5]
 hit(g,251);assert(g.players[0].repeat)
 ok(g,0,'move',0,1,1);assert(order(g,0,'repeat',0,1,1))
 hit(g,251);assert.equal(g.players[0].pv,4)
 assert(g.review);assert.equal(g.players[0].streak,0);assert(!g.players[0].repeat)
}
{
 const g=setup(7,1),[p,r]=g.players
 p.cards=[0,5,9,22,23];p.money=99;g.market=[20,24,25]
 r.cards=[26];r.bid=1;r.money=99
 ok(g,0,'buy',0,21);assert.equal(p.pv,5)
 g.active=1;ok(g,1,'acquire',0,1,0);assert.deepEqual(sets(p),[])
 g.active=0;ok(g,0,'buy',0,25);assert.equal(p.pv,10)
 assert.deepEqual(p.paidColors,[0,5])
}
{
 const g=setup(3,1),p=g.players[0];p.money=8
 assert(order(g,0,'allocate',0,2,1));assert.equal(p.orders,3);assert.equal(p.money,8)
 p.money=9;ok(g,0,'hire',0,2);ok(g,0,'slot',0,1)
 assert.equal(p.orders,1);assert.equal(p.money,0);assert.equal(income(g,p),8)
 p.money=100;assert(order(g,0,'slot',0,3));assert(!g.review)
 ok(g,0,'slot',0,2);assert.equal(slotSpace(g.areas[0]),0)
 assert(g.review);assert.equal(g.draw,null)
}
{
 const g=setup(3,1),p=g.players[0];g.areas[0].slots[0]=3
 ok(g,0,'move',0,3,1)
 assert.equal(owner(g.areas[0]),-1);assert.equal(income(g,p),3)
 assert(order(g,0,'hire',0));ok(g,0,'move',1,1,0)
 assert.equal(activeSlots(g.areas[0],0),3)
}
{
 const g=setup(3,1);g.rules=2;g.limitMoves=true;g.walked=[3];g.players[0].honor=2
 restoreRules(g);assert.equal(g.limitMoves,undefined)
 ok(g,0,'move',0,3,1);ok(g,0,'move',1,3,3)
 assert.equal(g.players[0].orders,1);assert(!g.review)
 assert(order(g,0,'move',3,4,4));assert(!g.review)
 ok(g,0,'move',3,3,4)
 assert(g.review);assert.equal(g.players[0].honor,2)
 assert.equal(g.visuals[2].after[4].units[0],3)
 const saved=structuredClone(g);assert(endTurn(g));restoreRules(g);assert.deepEqual(g,saved)
}
{
 const g=setup(3,1);g.players[0].orders=1;g.players[0].free=1
 ok(g,0,'move',0,1,1);assert(!g.review)
 ok(g,0,'move',1,1,0);assert(g.review)
 const old=setup(0,1);old.players[0].orders=0;restoreRules(old);assert(old.review)
}
{
 const g=setup(6,0);close(g);stake(g,0);assert.equal(g.players[1].honor,0)
 advance(g);close(g);stake(g,0);assert.equal(g.players[1].honor,0)
 const blocked=setup(1,0);blocked.players[0].ban=true;close(blocked);assert.equal(blocked.players[1].honor,0)
 const h=setup(1,3);close(h);h.deck=[1,3,5];h.players[0].pv=6;stake(h,1)
 assert.deepEqual(odds(h,1),[1,0,0]);assert.equal(h.draw.guesses[1],0)
}
{
 const g=setup(1,3,2);g.players.forEach((p,i)=>p.pv=i===2?15:9)
 g.players[2].stamp=2;g.players[2].money=1;g.areas[g.players[2].home].units[2]=0
 assert.deepEqual(scores(g).map(s=>s.total),[39,39,15])
 assert.deepEqual(winners(g).map(p=>p.id),[0,1])
}
{
 const g=setup(3,1),[p,r]=g.players;p.money=100;g.market=[22]
 ok(g,0,'buy',0,23);assert.equal(shops[22].recurring,false)
 close(g);stake(g,0);advance(g)
 r.money=90;r.bid=1;g.active=1;ok(g,1,'acquire',0,23,0)
 assert(p.conversion&&!r.conversion)
 g.active=0;g.areas[0].units[1]=4;ok(g,0,'convert',0,1,1)
 assert.equal(g.areas[0].units[1],1);assert(order(g,0,'convert',0,1,1))
}
{
 assert.deepEqual(startingHomes(4),[1,10,12,5])
 const g=game(4,7,1);delete g.rules
 const p=g.players[0];p.home=0;p.cards=[0,5,9,20,22];p.collections=1
 g.areas[0].slots[0]=9;restoreRules(g)
 assert.deepEqual(p.paidColors,[0]);assert(p.conversion);assert.equal(p.home,0)
 assert.equal(g.areas[0].slots[0],9);assert.equal(slotSpace(g.areas[0]),0)
 const before=structuredClone(g);restoreRules(g);assert.deepEqual(g,before)
}
console.log('OK: combate, poderes, milícia, reservas, redes, transferência, máquinas, circulação, IA, empate e migração.')

