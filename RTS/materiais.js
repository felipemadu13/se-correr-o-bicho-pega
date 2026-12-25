import * as T from 'three'

// As texturas são calculadas uma única vez e compartilham a mesma semente em todos os dispositivos.
export function randomStream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

function texture(size,draw,grain=0){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d'),random=randomStream(76213)
 draw(g,size,random)
 if(grain){
  const im=g.getImageData(0,0,size,size)
  for(let i=0;i<im.data.length;i+=4){
   const noise=(random()+random()-1)*grain
   for(let j=0;j<3;j++)im.data[i+j]+=noise
  }
  g.putImageData(im,0,0)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// Cada pedra acompanha a curva da calçada. A rosa dos ventos fica embutida no piso.
function mosaic(g,n,random){
 const tau=2*Math.PI
 g.fillStyle='#776a59';g.fillRect(0,0,n,n)
 g.translate(n/2,n/2)
 const radius=n/2,rows=54,step=radius/rows
 for(let row=0;row<rows;row++){
  const r=(row+.5)*step,num=Math.max(6,Math.round(tau*r/step)),delta=tau/num
  const phase=random()
  for(let j=0;j<num;j++){
   const a=delta*(j+phase),u=row+.5
   let c=[228,212,180]
   const wave=u+1.82*Math.sin(12*a)
   if(u>51||u>38&&u<40||u>17&&u<19)c=[103,77,52]
   if(u>52||row===40||row===50||row===20)c=[246,229,191]
   if(u>41&&u<50)c=wave>44&&wave<47?[56,66,63]:[248,235,202]
   if(u>21&&u<37&&row%5===1)c=[209,188,149]
   if(u<17){
    const ray=Math.cos(8*a),tip=3+Math.pow(Math.max(0,(1+ray)/2),2)*(10+3*Math.cos(4*a))
    c=u<tip?(Math.sin(8*a)>0?[137,88,47]:[82,84,69]):[212,188,145]
    if(u<2.7)c=[253,209,124]
   }
   const v=(random()-.5)*31
   g.fillStyle='rgb('+c.map(k=>Math.round(k+v)).join(',')+')'
   g.beginPath()
   for(const [i,s] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    const t=a+(i*.477+.05*(random()-.5))*delta,d=r+(s*.476+.055*(random()-.5))*step
    g.lineTo(Math.cos(t)*d,Math.sin(t)*d)
   }
   g.closePath();g.fill()
   g.lineWidth=.52;g.strokeStyle='rgba(255,242,213,.43)';g.stroke()
  }
 }
}
function roof(g,n,random){
 const w=n/16,h=n/9
 for(let i=0;i<16;i++)for(let j=0;j<9;j++){
  const x=i*w,y=j*h,l=g.createLinearGradient(x,0,x+w,0)
  for(const [p,c] of [[0,'#73331f'],[.17,'#ac492a'],[.39,'#d66335'],[.62,'#f09457'],[.83,'#c3592b'],[1,'#8e3b1e']])l.addColorStop(p,c)
  g.fillStyle=l;g.fillRect(x,y,w,h+1)
  g.fillStyle='rgba(82,26,15,'+random()*.24+')';g.fillRect(x,y,w,h)
  g.fillStyle='#54200e88';g.fillRect(x,y,w,2)
  g.fillStyle='#ffdc9d8c';g.fillRect(x,y+h-2,w,1.7)
 }
}
function masonry(g,n,random){
 g.fillStyle='#897e71';g.fillRect(0,0,n,n)
 for(let i=0;i<16;i++)for(let j=-1;j<12;j++){
  const x=(j+(i%2)/2)*n/12,y=i*n/16,v=190+random()*63
  g.fillStyle='rgb('+v+','+v+','+v+')'
  g.fillRect(x+.6,y+.7,n/12-1,n/16-1.3)
  g.fillStyle='#ffffff70';g.fillRect(x+1,y+1,n/12-2,1)
 }
}
function plaster(g,n,random){
 g.fillStyle='#fff9f1';g.fillRect(0,0,n,n)
 const wash=g.createLinearGradient(0,0,0,n)
 for(const [p,c] of [[0,'#58312360'],[.2,'#bf876000'],[.76,'#cab69700'],[1,'#49271858']])wash.addColorStop(p,c)
 g.fillStyle=wash;g.fillRect(0,0,n,n)
 for(let i=0;i<550;i++){
  g.fillStyle=random()>.5?'#6e534009':'#ffffff12'
  g.fillRect(random()*n,random()*n,random()*11,random()*53)
 }
}
export function materials(){
 const matte=map=>new T.MeshLambertMaterial({map})
 const windows=new T.MeshPhongMaterial({
  map:texture(128,(g,n)=>{
   const sky=g.createLinearGradient(0,0,0,n)
   sky.addColorStop(0,'#b6d8e2');sky.addColorStop(.47,'#7c9ea7')
   sky.addColorStop(.52,'#45637a');sky.addColorStop(1,'#92b1ba')
   g.fillStyle=sky;g.fillRect(0,0,n,n)
   g.beginPath();g.moveTo(74,0);g.lineTo(102,0);g.lineTo(37,n);g.lineTo(9,n)
   g.fillStyle='#d2ecff33';g.fill()
  }),specular:0x6a9dba,shininess:22
 })
 const halo=new T.MeshBasicMaterial({
  map:texture(128,(g,n)=>{
   const r=n/2,l=g.createRadialGradient(r,r,0,r,r,r)
   l.addColorStop(0,'#ffca69fa');l.addColorStop(.21,'#ffad4597');l.addColorStop(.5,'#fc802438');l.addColorStop(1,'#e9751000')
   g.fillStyle=l;g.fillRect(0,0,n,n)
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,visible:false
 })
 const shadow=texture(96,(g,n)=>{
  const r=n/2,gradient=g.createRadialGradient(r,r,0,r,r,r)
  gradient.addColorStop(0,'#180e0bc7');gradient.addColorStop(.55,'#27180973');gradient.addColorStop(1,'#301e1300')
  g.fillStyle=gradient;g.fillRect(0,0,n,n)
 })
 const stone=texture(512,masonry,32),street=texture(256,(g,n)=>{g.fillStyle='#dddddd';g.fillRect(0,0,n,n)},50)
 const turf=texture(256,(g,n,random)=>{
  g.fillStyle='#e5e6da';g.fillRect(0,0,n,n)
  for(let j=0;j<4800;j++){
   g.fillStyle=j%2?'#5b643342':'#ffffd347'
   g.fillRect(random()*n,random()*n,1.3,2+random()*4)
  }
 },48)
 return {
  stone:matte(stone),floor:new T.MeshLambertMaterial({map:stone,vertexColors:true}),
  turf:new T.MeshLambertMaterial({map:turf,vertexColors:true,transparent:true,depthWrite:false}),
  street:new T.MeshLambertMaterial({map:street,vertexColors:true}),
  plaster:matte(texture(256,plaster,20)),roof:matte(texture(512,roof,24)),
  mosaic:matte(texture(1024,mosaic,25)),paint:matte(null),
  iron:new T.MeshPhongMaterial({shininess:35,specular:0x48443c}),
  foliage:new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),
  glow:new T.MeshBasicMaterial(),windows,halo,
  shade:new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 }
}
