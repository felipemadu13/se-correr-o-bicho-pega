// Grade axial de hexágonos regulares, com uma lagoa no centro.
// IDs estáveis preservam personagens, estilos e referências dos bairros.
export const HEX_RADIUS=10.5
const map=[
 ['Vila do Sol',-2,0],
 ['Farol',-2,1],
 ['Mercado',-1,0],
 ['Santa Luzia',-1,1],
 ['Porto Branco',-1,2],
 ['Caju',-1,-1],
 ['Mirante',0,-1],
 ['Gávea',1,-2],
 ['Morro Alto',2,-2],
 ['Vila Nova',1,-1],
 ['Praia Brava',2,-1],
 ['São Jorge',1,0],
 ['Barra Sul',1,1],
 ['Estação',0,2],
 ['Botafogo',0,1]
]
const offsets=[[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]]
const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
const point=(a,b)=>[Number((a*Math.sqrt(3)*HEX_RADIUS/2).toFixed(6)),b*HEX_RADIUS/2]
export const wards=map.map(([name,q,r],id)=>{
 const [x,z]=point(2*q+r,3*r)
 return {name,id,q,r,x,z,poly:offsets.map(([a,b])=>point(2*q+r+a,3*r+b))}
})
for(const w of wards){
 // Um vizinho por aresta, na ordem de poly. -1 indica a lagoa ou o mar.
 w.sides=w.poly.map((_,i)=>{
  const [dq,dr]=directions[(i+5)%6]
  return wards.find(b=>b.q===w.q+dq&&b.r===w.r+dr)?.id??-1
 })
 // Conservar a ordem usada pela IA e pelos salvamentos anteriores.
 w.links=w.sides.filter(id=>id>=0).sort((a,b)=>a-b)
}
export const homes=[0,8,12,4]
// Quatro famílias começam com três saídas e distâncias 2, 3 e 4 até as bases rivais.
export const startingHomes=count=>count===4?[1,10,12,5]:homes
export const colors=['#ffce41','#ff5047','#43455c','#fff8de']
export const militiaColor=0x777466
export function inside(x,z,w){
 let yes=false
 for(let i=0,j=w.poly.length-1;i<w.poly.length;j=i++){
  let [a,b]=w.poly[i],[c,d]=w.poly[j]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
 }
 return yes
}
