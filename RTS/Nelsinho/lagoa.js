import * as T from 'three'
import {rand} from './volume.js'

// A paisagem ao fundo fica fora do arquivo GLB. A cidade é desenhada uma vez por enquadramento.
function paisagem(aspect){
 const W=Math.min(3200,Math.round(1440*aspect)),H=Math.round(W/aspect)
 const tela=()=>Object.assign(document.createElement('canvas'),{width:W,height:H})
 const source=tela(),dest=tela(),out=dest.getContext('2d'),c=source.getContext('2d')
 const R=rand(7189),h=1000,w=aspect*h
 c.scale(H/h,H/h)
 const fill=(color,...rect)=>{c.fillStyle=color;c.fillRect(...rect)}
 const gradient=(y,high,colors)=>{
  const g=c.createLinearGradient(0,y,0,high)
  colors.forEach(([p,v])=>g.addColorStop(p,v));return g
 }
 function dot(color,x,y,r){
  c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function bloom(color,x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  fill(g,x-r,y-r,r*2,r*2)
 }
 function line(color,weight,coords){
  c.strokeStyle=color;c.lineWidth=weight;c.beginPath()
  c.moveTo(...coords[0]);for(const p of coords.slice(1))c.lineTo(...p);c.stroke()
 }
 function path(color,coords){
  c.fillStyle=color;c.beginPath();c.moveTo(...coords[0])
  for(const p of coords.slice(1))c.lineTo(...p)
  c.closePath();c.fill()
 }
 fill(gradient(0,780,[[0,'#091428'],[.26,'#21223f'],[.57,'#634465'],[.76,'#c37167'],[1,'#fe975a']]),0,0,w,h)
 const mx=w*.22,my=171,rad=Math.min(83,w*.103)
 bloom('#733c7588',mx,my,385)
 bloom('#ff706277',mx,my,rad*2.7)
 bloom('#3996ba73',.82*w,356,427)
 for(let i=0;i<w*.071;i++)dot('#e3bcac68',R()*w,R()*390,1.2*R()+.4)
 dot(gradient(my-rad,my+rad,[[0,'#eab09c'],[.52,'#d88483'],[1,'#a05972']]),mx,my,rad)
 c.save();c.clip()
 for(let j=0;j<130;j++)dot('#aa567117',mx+2*rad*(R()-.5),my+2*rad*(R()-.5),R()*12)
 c.restore()
 for(let j=0;j<90;j++){
  const x=w*R(),y=85+R()*424
  c.save();c.translate(x,y);c.rotate(-.07);c.scale(1,.044+R()*.1)
  bloom(j%2?'#2319347b':'#df88934a',0,0,41+R()*287);c.restore()
 }
 function palm(x,y,scale,mirror,color){
  c.save();c.translate(x,y);c.scale(scale*mirror,scale)
  path(color,[[-106,610],[-43,208],[-9,34],[-5,-12],[6,-9],[3,32],[-22,225],[-64,610]])
  for(let j=0;j<12;j++){
   const sign=j%2?1:-1,u=Math.floor(j/2),length=54+151*Math.sin((u+1)*.48)+R()*44
   const rise=196-u*39+R()*38,fall=98+R()*93
   const frond=t=>[sign*length*t,-rise*t+fall*t*t]
   const pts=Array.from({length:20},(_,k)=>frond(k/19))
   line(color,3,pts)
   for(let k=0;k<61;k++){
    const t=k/68+.02,[a,b]=frond(t),f=(.28+Math.sin(Math.PI*t))*(.81+.42*R())
    const dx=sign*f*(17+R()*26),dy=(k%2?55:29)*f
    path(color,[[a,b-1],[a+dx*.55,b+dy*.32],[a+dx,b+dy],[a+dx*.33,b+dy*.35],[a-sign*4,b+4]])
   }
  }
  c.restore()
 }
 for(let i=0;i<11;i++)palm(R()*w,422+83*R(),.12+R()*.22,1,'#3d3652')
 for(let layer=0;layer<4;layer++){
  const scale=[.43,.72,1.14,2.14][layer],horizon=[451,510,621,778][layer]
  const wall=['#44304f','#37273e','#201c30','#151523'][layer]
  const roof=['#312742','#2b223e','#11182a','#0d0e1c'][layer]
  for(let x=-79;x<w;){
   const bw=scale*(33+77*R()),y=horizon+Math.sin(x*.013+layer)*23+scale*62*(R()-.5)
   fill(wall,x,y,bw,h-y+10)
   fill('#0f122333',x,y,bw*.21,h-y+10)
   fill(roof,x-3*scale,y-3*scale,bw+6*scale,6*scale)
   if(R()>.62)path(roof,[[x-5*scale,y],[x+bw*.3,y-17*scale],[x+bw*1.08,y]])
   if(R()>.65)fill(roof,x+14*scale,y-19*scale,14*scale,20*scale)
   if(R()>.6){
    const tx=x+.73*bw
    fill(roof,tx,y-39*scale,1.5*scale,42*scale)
    fill(roof,tx-9*scale,y-37*scale,19*scale,1.7*scale)
   }
   for(let j=0;j<2;j++)for(let wx=x+9*scale;wx<x+bw-10*scale;wx+=20*scale){
    const wy=y+(11+j*31)*scale,lit=R()>.643
    fill(lit?(R()>.44?'#ffbe70':'#e56e45'):roof,wx,wy,9*scale,13*scale)
    if(lit){
     fill('#6b3d36',wx+4*scale,wy,scale,13*scale)
     bloom('#ff984768',wx+4*scale,wy+6*scale,26*scale)
    }
   }
   x+=bw-1
  }
 }
 palm(w*.113,206,.86,1,'#151527')
 palm(w*.914,356,.61,-1,'#171628')
 palm(w*.982,334,.72,-1,'#141321')
 const px=w*.898
 fill('#101428',px,247,10,521)
 for(const y of [267,285]){
  fill('#101428',px-32,y,71,5)
  for(const dx of [-26,29])fill('#101428',px+dx,y-7,5,8)
 }
 for(let j=0;j<4;j++){
  const y=261+j*11
  c.beginPath();c.strokeStyle='#101425';c.lineWidth=j===2?3.4:1.6
  c.moveTo(-10,256+j*18);c.quadraticCurveTo(.48*w,400+j*50,px+(j%2?29:-24),y);c.lineTo(w+10,y-18-j*2);c.stroke()
 }
 for(let i=0;i<Math.round(42*aspect);i++){
  const x=w*R(),y=575+R()*293,r=R()**2*7+1
  const col=i%5?'#ffae60':'#81b6da'
  dot(col+'bb',x,y,r);bloom(col+'82',x,y,6*r)
 }
 fill(gradient(263,h,[[0,'#18132500'],[.56,'#090e1933'],[1,'#090a14fd']]),0,0,w,h)
 out.filter='blur('+(.0027*H)+'px)';out.drawImage(source,-9,-9,W+18,H+18);out.filter='none'
 out.save();out.scale(W,H)
 const vignette=out.createRadialGradient(.49,.43,.19,.49,.43,.712)
 vignette.addColorStop(0,'#0e0b1c00');vignette.addColorStop(.7,'#0b092440');vignette.addColorStop(1,'#070716bc')
 out.fillStyle=vignette;out.fillRect(0,0,1,1);out.restore()
 const tex=new T.CanvasTexture(dest)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
export function lagoa(scene){
 const base=new T.Group()
 const disk=(radius,y,depth,col,metalness)=>{
  const m=new T.Mesh(new T.CylinderGeometry(radius,radius,depth,108),new T.MeshStandardMaterial({color:col,metalness,roughness:.6}))
  m.position.y=y;base.add(m)
 }
 disk(2.31,-11.34,.163,0x282335,.05)
 disk(2.325,-11.439,.036,0x9d6334,.31)
 disk(2.33,-11.505,.098,0x201d2c,.13)
 const shadow=document.createElement('canvas')
 shadow.width=shadow.height=160
 const g=shadow.getContext('2d'),f=g.createRadialGradient(80,80,0,80,80,80)
 f.addColorStop(0,'#04010aff');f.addColorStop(.45,'#050214b4');f.addColorStop(1,'#04010a00')
 g.fillStyle=f;g.fillRect(0,0,160,160)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false})
 for(const s of [-1,1]){
  const sh=new T.Mesh(new T.PlaneGeometry(1.31,2.04),shade)
  sh.rotation.x=-Math.PI/2;sh.position.set(s*.605,-11.256,.22+s*.172);base.add(sh)
 }
 scene.add(base)
 let previous=0
 return (aspect,full)=>{
  base.visible=full
  if(Math.abs(previous-aspect)<.005)return
  previous=aspect;scene.background?.dispose()
  scene.background=paisagem(aspect)
 }
}
