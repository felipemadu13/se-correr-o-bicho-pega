import * as T from 'three'
import {randomStream} from './materiais.js'

const pi=Math.PI,brass=0xe5a043,cream=0xffedcb,iron=0x24444a,wood=0x784126
const roof=new T.CylinderGeometry(.042,.5,1,8)
const rock=new T.DodecahedronGeometry(.5,0)
const lens=new T.SphereGeometry(.5,16,10)
const fruit=new T.LatheGeometry([[0,0],[.079,.007],[.138,.07],[.126,.168],[.06,.282],[0,.301]]
 .map(([x,y])=>new T.Vector2(x,y)),9)
const surf=new T.SphereGeometry(.5,14,16)

export function landmarks(kit,{tree,palm,canopy}){
 const {add,box,ball,cyl,mat,contact}=kit,rand=randomStream(2187)

 function lookout(x,z){
  // O tablado avança sobre uma encosta rochosa. A escada acompanha a face
  // voltada para a praça e a luneta aponta para o centro da lagoa.
  const deck=2.84
  for(let i=-3;i<=3;i++){
   const u=x+i*.89,h=2.26+rand()*.57
   add(rock,u,h*.37,z-.26,2.32,h*1.31,2.91,i%2?0x97816d:0x756957,i*.72,.14)
   add(rock,u,.4,z+.58,1.83,1.45,1.34,0x75705a,i*.67)
   add(ball,u,.76,z+1.04,.96,.76,.75,i%2?0x557e35:0x347443)
  }
  tree(x-2.66,z-.52,3.99)
  for(const s of [-1,1]){
   box(x+.52,deck-.23,z+1.38*s,5.94,.32,.17,wood)
   for(let j=-2;j<=3;j++){
    box(x+j,deck*.47,z+1.38*s,.17,deck*.94,.17,wood)
    box(x+j-.28,deck-.57,z+1.38*s,.114,.882,.144,0xb06e3e,0,0,.81)
   }
  }
  for(let j=0;j<30;j++)box(x-2.38+j*.2,deck-.075,z,.194,.15,3.19,j%3?0xbe7a42:0xd28e53)
  // Claros entre os balaústres e um vão de entrada no patamar.
  function railing(u,v,len,yaw){
   const n=Math.ceil(len/.54)
   for(let i=0;i<=n;i++){
    const d=len*(i/n-.5)
    box(u+d*Math.cos(yaw),deck+.43,v-d*Math.sin(yaw),.077,.88,.077,cream)
   }
   for(const h of [.22,.568,.91])box(u,deck+h,v,len+.09,h===.91?.119:.064,.115,h===.91?wood:cream,yaw)
  }
  railing(x+.52,z-1.53,5.87,0)
  railing(x+1.71,z+1.53,3.46,0)
  railing(x-1.81,z+1.53,1.24,0)
  for(const u of [-2.41,3.45])railing(x+u,z,3.06,pi/2)
  for(let j=0;j<14;j++){
   const u=x-3.94+j*.262,h=(j+1)*deck/14
   box(u,h/2,z+1.97,.265,h,.86,0x996044)
   box(u,h,z+1.97,.274,.075,.956,0xe5b378)
   if(j%2===1)box(u,h+.341,z+2.395,.072,.694,.072,iron)
  }
  box(x-2.19,2.263,z+2.395,4.611,.082,.094,iron,0,0,.659)
  // Coreto octogonal aberto, com duas águas de cobre patinado.
  const u=x-.76,v=z-.165
  for(let i=0;i<8;i++){
   const a=(i+.5)*pi/4
   const px=u+1.345*Math.sin(a),pz=v+1.345*Math.cos(a)
   add(cyl,px,deck+1.12,pz,.142,2.24,.142,cream)
   for(const h of [.143,2.073])add(cyl,px,deck+h,pz,.217,.278,.217,iron)
  }
  const top=deck+2.26
  add(cyl,u,top,v,3.27,.13,3.27,wood)
  add(roof,u,top+.48,v,3.88,1.04,3.88,0x1e756e)
  add(roof,u,top+.837,v,2.52,.876,2.52,0x329789)
  add(cyl,u,top+1.39,v,.09,.74,.09,brass)
  add(ball,u,top+1.704,v,.27,.29,.27,brass)
  add(lens,u,top-.31,v,.42,.57,.42,0xffe399,0,0,0,mat.glow)
  kit.lamp(u,top-.32,v,2.1)
  // Luneta de latão, ocular, articulação, objetiva e reflexo no vidro.
  const a=x+2.11,b=z+.74,az=pi/6,tilt=.142
  for(const [h,r,d,c] of [[.105,.8,.21,iron],[.31,.46,.26,brass],[.91,.235,1.28,iron],[1.46,.384,.43,brass]]){
   add(cyl,a,deck+h,b,r,d,r,c)
  }
  add(ball,a,deck+1.74,b,.69,.69,.69,iron)
  for(const [s,r,d,c] of [[-.95,.32,.35,iron],[-.65,.41,.35,brass],[.13,.55,1.37,0xe9ad43],
   [-.529,.607,.112,iron],[.693,.64,.115,iron],[1.014,.82,.56,brass],
   [1.293,.864,.117,iron],[1.36,.704,.04,0x3d9caa],[1.383,.408,.021,0x29495b]]){
   add(cyl,a+Math.sin(az)*s*Math.cos(tilt),deck+1.918-s*Math.sin(tilt),
    b+Math.cos(az)*s*Math.cos(tilt),r,d,r,c,az,pi/2+tilt,0,mat.iron)
  }
 }

 function cashewGrove(x,z){
  for(const s of [-1,1]){
   const u=x+s*2.22
   contact(u,z,4.95,3.9)
   add(cyl,u,.81,z,.39,1.76,.4,wood,0,0,s*.243)
   for(let j=-1;j<=1;j++){
    add(cyl,u+.49*j,1.85,z,.23,1.67,.22,wood,0,0,-j*.79)
    add(canopy,u+1.035*j,3.12-.521*Math.abs(j),z,2.82,2.105,2.6,
     j===1?0x559140:0x78a439,s*.49,0,0,mat.foliage)
   }
   for(let j=0;j<13;j++){
    const px=u-1.97+j*.318,py=2.13+rand()*.65-.16*Math.abs(px-u),pz=z+1.05+rand()*.22
    add(fruit,px,py,pz,1.31,1.4,1.31,j%3===0?0xffc336:0xea4820,0,0,(rand()-.5)*.62)
    add(ball,px+.022,py-.071,pz,.136,.185,.134,0x653b2b,0,0,.59)
   }
  }
  // Carrinho de frutas com toldo.
  box(x,.75,z+1.19,2.57,.85,1.061,0xac5a25)
  for(const s of [-1,1]){
   add(cyl,x+s*.902,.433,z+1.736,.726,.103,.726,iron,0,pi/2)
   box(x+s*1.196,1.539,z+1.61,.081,1.478,.081,wood)
  }
  for(let j=-4;j<=4;j++){
   box(x+.312*j,2.259,z+1.151,.312,.192,1.49,j%2?cream:0xe66527,0,.156)
   add(fruit,x+.283*j,1.172,z+1.477,1,1,1,j%2?0xf0af24:0xd73418)
  }
 }

 function pedra(x,z){
  // A mesa rochosa da Gávea tem paredões irregulares e topo quase plano.
  for(let j=-3;j<=3;j++){
   const u=x+j*.798,h=5.7-.42*Math.abs(j)+.35*Math.sin(j*2.4)
   const v=z+rand()*.36
   add(cyl,u,h*.48,v,1.94,h,2.69,j%2?0x8e8476:0xa19684,0,.08,-j*.031)
   add(rock,u,h*.94,v,2.21,.925,2.72,0x788053,.34*j)
   add(rock,u,1.19,v+.53,2.29,3.44,2.413,0x716c5a,.67*j)
  }
  for(let i=-3;i<=3;i++)tree(x+i*1.074,z+1.452,1.64+rand()*1.26)
 }

 function sun(x,z){
  const y=4.12
  box(x,y-.69,z,.077,1.27,.087,iron)
  for(let i=0;i<8;i++)box(x,y,z,.096,2.02,.11,brass,0,0,i*pi/8)
  add(cyl,x,y,z+.07,1.37,.159,1.37,0xc85e17,0,pi/2)
  add(cyl,x,y,z+.181,1.146,.124,1.146,0xffd044,0,pi/2,0,mat.glow)
 }
 function surfboards(x,z){
  for(const s of [-1,1]){
   const u=x+s*.329,yaw=-s*.237
   add(surf,u,1.33,z,.748,2.838,.236,s<0?0x178b9c:0xf0552e,0,0,yaw)
   add(surf,u,1.33,z+.024,.142,2.747,.226,cream,0,0,yaw)
  }
 }
 function clock(x,z){
  box(x,1.85,z,.135,3.7,.14,iron)
  for(const [r,d,c] of [[1.69,0,iron],[1.446,.066,brass],[1.336,.125,cream]])
   add(cyl,x,3.69,z+d,r,.27,r,c,0,pi/2)
  for(let i=0;i<12;i++){
   const a=i*pi/6
   box(x+Math.sin(a)*.554,3.69+Math.cos(a)*.554,z+.271,.046,.129,.03,iron,0,0,-a)
  }
  box(x-.124,3.82,z+.303,.084,.412,.062,iron,0,0,.784)
  box(x+.201,3.823,z+.308,.064,.53,.06,iron,0,0,-1.02)
 }
 function rowingClub(x,z){
  palm(x-2.99,z+.178,3.858)
  box(x,1.096,z,3.597,2.19,2.06,cream)
  for(let i=-1;i<=1;i++){
   box(x+i*1.14,.911,z+1.053,.98,1.772,.132,0x285564)
   for(let j=1;j<=4;j++)box(x+i*1.14,.348*j,z+1.128,.949,.046,.019,0x558f91)
  }
  for(const s of [-1,1])box(x,2.44,z+s*.61,4.02,.135,1.525,0xffffff,0,s*.432,0,mat.roof)
  for(const s of [-1,1]){
   const u=x+2.78+s*.328
   add(surf,u,1.923,z+.448,.822,4.112,.59,s===1?cream:iron,0,0,-.114)
   add(surf,u,1.792,z+.699,.55,2.93,.165,0xb87e4c,0,0,-.114)
  }
 }
 return {lookout,cashewGrove,pedra,sun,surfboards,clock,rowingClub}
}
