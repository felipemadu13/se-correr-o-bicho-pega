import assert from 'node:assert/strict'
import {wards,HEX_RADIUS,inside} from './map.js'
import {perimeters} from './fronteiras.js'
import {streetPlan} from './paisagem.js'

const roads=streetPlan()
const paths=new Set()
for(const {a,b,curve} of roads){
 const key=[a.id,b.id].sort().join()
 assert(!paths.has(key))
 paths.add(key)
 assert(a.links.includes(b.id))
 const points=curve.getSpacedPoints(100)
 assert(Math.hypot(points[0].x-a.x,points[0].y-a.z-.85)<5.43)
 assert(Math.hypot(points.at(-1).x-b.x,points.at(-1).y-b.z-.85)<5.43)
 for(const {x,y} of points)assert(inside(x,y,a)||inside(x,y,b),'Ligação fora dos bairros')
}
for(const w of wards)for(const id of w.links)assert(paths.has([w.id,id].sort().join()))

// Todas as formas de domínio possíveis para uma família, inclusive ilhas,
// furos, concavidades e a perda do bairro que conectava dois territórios.
const cellArea=3*Math.sqrt(3)*HEX_RADIUS**2/2
for(let mask=0;mask<2**wards.length;mask++){
 const teams=wards.map(w=>mask&(1<<w.id)?0:-1)
 const owned=wards.filter(w=>teams[w.id]===0)
 const loops=perimeters(teams,0)
 let count=0,area=0
 for(const line of loops){
  for(let i=0;i<line.length;i++){
   const [x,z]=line[i],[u,v]=line[(i+1)%line.length]
   assert(Math.abs(Math.hypot(x-u,z-v)-HEX_RADIUS)<.00001)
   area+=(x*v-u*z)/2;count++
  }
 }
 assert.equal(count,owned.reduce((n,w)=>n+6-w.links.filter(id=>teams[id]===0).length,0))
 assert(Math.abs(area-owned.length*cellArea)<.001)
}
assert.deepEqual(perimeters(wards.map(()=>1),1).map(l=>l.length).sort((a,b)=>a-b),[6,30])
console.log('OK: '+roads.length+' ligações entre praças, orla, lagoa e 32.768 combinações de domínio.')
