import * as T from 'three'
import {randomStream} from './materiais.js'
import {landmarks} from './marcos.js'

const pi=Math.PI,glass=0x234456,cream=0xffedce,wood=0x673d2a,metal=0x37444b
export const districts=[
 ['suburb',0xd3c59e,0xeda959,0x63aaa1,0xe38a62,0xf4cf92],
 ['coast',0xeee0af,0xf7efcf,0x65bcc1,0xf3b75d],
 ['market',0xd2b395,0xe3aa56,0xd77b60,0x87b2ad],
 ['historic',0xe1c69e,0xe7ac56,0x70bbb9,0xd77e79],
 ['port',0xbdb8a8,0x9aafa7,0xb07549,0xe6b869],
 ['orchard',0xbead72,0xba785b,0xc4b6a1,0x9aaba6],
 ['lookout',0x7fa157,0xe4cd9f,0xd3b582,0xe2d9b8],
 ['cliff',0x91a965,0xf1dfb6,0xe6c5a2,0xf8ead4],
 ['hill',0xb58962,0xb96d45,0xd78855,0x71aaa3,0xf0c369],
 ['suburb',0xcbc196,0x8dc7c1,0xf1c66a,0xe39783],
 ['beach',0xf0dca6,0xfff5dc,0xe8e4d8,0xb9d6d6],
 ['stadium',0x91a96d,0xebe1ba,0xcbb68a,0xe7d7b5],
 ['modern',0x9fb895,0xdcddd6,0xfaf2dc,0x9fbaca],
 ['rail',0xb8a892,0xdaa966,0xc88b6f,0xc3c8b2],
 ['bay',0xb3bf92,0xf2e4bf,0xead9bb,0xbed0cd]
]

// Uma folha arqueada com folíolos presos à nervura.
function frond(){
 const points=[],colors=[],n=12
 const mid=t=>.41*Math.sin(t*pi)-t*t*.38
 const start=t=>[0,mid(t),t*1.68]
 for(let j=0;j<n;j++){
  const t=j/n,u=(j+.95)/n
  for(let s of [-1,1]){
   const tip=a=>[s*(.04+.275*Math.sin(pi*a)),mid(a)-.075-.065*Math.sin(pi*a),a*1.68+.19*(1-a)]
   points.push(...start(t),...tip(t),...tip(u),...start(t),...tip(u),...start(u))
   for(const k of [1,.56,.85,1,.92,1])colors.push(k,k,k*.8)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return g
}
const leaf=frond(),canopy=new T.IcosahedronGeometry(.5,2)
const panel=new T.CylinderGeometry(.008,.834,.351,1,1,true,0,pi/5)
const rng=randomStream(1968),pos=canopy.getAttribute('position'),color=[]
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
 const s=1+.21*Math.cos(32*x+9*y)*Math.sin(13*z+26*y)
 pos.setXYZ(i,x*s,y*s,z*s)
 const v=.63+y*.76+rng()*.215
 color.push(v*(.88+rng()*.32),v,v*.89)
}
canopy.setAttribute('color',new T.Float32BufferAttribute(color,3));canopy.computeVertexNormals()

export function scenery(kit){
 const {add,box,cyl,ball,mat,rand,contact,block,cone}=kit
 const pick=a=>a[Math.floor(rand()*a.length)]
 const plaster=(x,y,z,w,h,d,c)=>add(block,x,y,z,w,h,d,c,0,0,0,mat.plaster)
 const pane=(x,y,z,w,h,d,lit=true)=>add(block,x,y,z,w,h,d,lit?0x658699:0x385262,0,0,0,lit?mat.windows:mat.paint)
 function palm(x,z,h){
  const lean=rand()*.25-.125
  contact(x,z,1.34,1.19)
  for(let i=0;i<8;i++){
   const t=(i+.5)/8,r=.24-.11*t
   add(cyl,x+lean*t*h,t*h,z,r,h*.126,r,i%3===0?0x846347:0xa0825c,0,0,-lean)
  }
  x+=lean*h
  const a=rand()*pi
  for(let j=0;j<12;j++){
   const len=(.78+rand()*.33)*h/3.1
   add(leaf,x,h,z,len,len,len,j%2?0x528228:0x82ab35,a+j*2.4,(j%3-1)*.41,0,mat.foliage)
  }
  for(const k of [-1,1])add(ball,x+.091*k,h-.13,z,.23,.3,.231,0x74481f)
 }
 function tree(x,z,h){
  const green=pick([0x609244,0x5a962c,0x68913b,0x438447,0x377659]),r=h*.65
  contact(x,z,r*1.67,r*1.37)
  add(cyl,x,h*.3,z,.247,h*.6,.247,0x72523b)
  for(let i=0;i<6;i++){
   const angle=i*2.4,u=i===0?0:r*.31,d=i===0?1:.54+rand()*.31
   add(canopy,x+Math.sin(angle)*u,h*(i===0?.79:.5+rand()*.24),z+Math.cos(angle)*u,r*d,r*d*1.05,r*d,green,angle,0,0,mat.foliage)
  }
 }
 function car(x,z,angle){
  const paint=pick([0xd9a339,0xbb4935,0xe9dbc5,0x4e9598])
  const part=(u,v,y,w,h,d,c)=>box(x+u*Math.cos(angle)+v*Math.sin(angle),y,z-u*Math.sin(angle)+v*Math.cos(angle),w,h,d,c,angle)
  part(0,0,.171,.68,.285,1.51,paint);part(0,-.08,.398,.603,.236,.88,glass)
  part(0,-.08,.524,.643,.062,.85,paint);part(0,-.12,.408,.626,.24,.042,paint)
  for(const s of [-1,1]){
   part(0,.744*s,.114,.68,.065,.098,0xc3c4b4)
   part(s*.212,.764,.23,.146,.092,.045,0xffefa9)
   for(const t of [-1,1])add(cyl,x+s*.327*Math.cos(angle)+t*.482*Math.sin(angle),.039,z-s*.327*Math.sin(angle)+t*.482*Math.cos(angle),.27,.085,.27,0x222324,angle,0,pi/2)
  }
 }
 function waterTank(x,z,h){
  add(cyl,x,h+.33,z,.74,.65,.74,0x377184)
  for(const j of [.11,.52,.65])add(cyl,x,h+j,z,.79,.058,.79,0x255268)
  add(cone,x,h+.75,z,.79,.16,.79,0x2d6276)
 }
 function house(x,z,w,d,floors,paint,style='tile',base=0){
  const h=1.42*floors+.15+base,front=z+d*.5
  contact(x,z,w*1.72,d*1.78)
  plaster(x,h/2,z,w,h,d,paint)
  box(x,base+.124,z,w+.046,.224,d+.049,0xa48c77)
  if(base>0){
   add(block,x,base*.5,z,w+.11,base,d+.79,0x95816a,0,0,0,mat.stone)
   box(x,base,z,w+.126,.104,d+.81,cream)
   const steps=Math.ceil(base/.184)
   for(let j=0;j<steps;j++){
    const t=(j+1)/steps
    box(x+w*(.36-.61*t),base*t-.068,front+.59,.244,.143,.465,0xe3c396)
   }
  }
  for(let i=0;i<floors;i++){
   const y=base+i*1.42
   if(i>0)box(x,y+.035,z,w+.12,.105,d+.145,cream)
   for(let s of [-1,1]){
    const a=x+s*w*.236
    if(s<0&&!i){
     box(a,y+.592,front,.54,1.18,.125,cream)
     box(a,y+.56,front+.064,.432,1.12,.066,wood)
     pane(a,y+.985,front+.106,.357,.159,.02)
     for(let j=0;j<3;j++)box(a,y+.215+.211*j,front+.102,.325,.151,.018,0x865136)
     add(ball,a+.129,y+.52,front+.11,.056,.056,.062,0xd09044)
     box(a,y+.088,front+.16,.68,.16,.29,0xc8af8c)
    }else{
     box(a,y+.85,front,.65,.813,.125,cream)
     pane(a,y+.85,front+.061,.54,.689,.04,i%3!==2)
     box(a,y+.85,front+.089,.046,.69,.052,cream)
     box(a,y+1.02,front+.088,.53,.051,.052,cream)
     box(a,y+.44,front+.089,.79,.084,.213,cream)
    }
    pane(x+s*w*.5,y+.852,z,.064,.73,d*.41,s>0||i%2===1)
    box(x+s*w*.5,y+.46,z,.129,.098,d*.46,cream)
    box(x+s*w*.5,y+.852,z,.091,.73,.064,cream)
    pane(a,y+.824,z-d*.5,.57,.741,.055,s<0||i%2===0)
   }
  }
  if(style==='tile'){
   // A cumeeira fica no eixo X, com duas águas e telhas cerâmicas.
   const pitch=.39,half=d*.5+.196,rise=half*Math.tan(pitch)
   box(x,h+.08,z,w+.148,.147,d+.137,cream)
   for(let s of [-1,1]){
    box(x,h+.134+rise*.5,z+s*half*.5,w+.36,.122,half/Math.cos(pitch),0xffffff,0,s*pitch,0,mat.roof)
    for(let j=0;j<4;j++)box(x+s*(w*.5-.036),h+.14+rise*(j+.5)/4,z,.069,rise/4+.02,d*(1-j/4),paint)
   }
   add(cyl,x,h+rise+.167,z,.19,w+.39,.19,0xb75936,0,0,pi/2)
  }else{
   box(x,h+.084,z,w+.18,.168,d+.19,cream)
   box(x,h+.178,z,w-.118,.033,d-.129,0xb7aaa0)
   waterTank(x-.294,z-.19,h+.2)
   if(style==='slab'){
    box(x+.563,h+.83,z,.036,1.4,.04,metal)
    for(const j of [-1,1])box(x+.563+j*.159,h+1.639,z,.439,.037,.032,metal,0,0,j*.55)
   }
  }
 }
 function tower(x,z,h,c){
  contact(x,z,3.6,3.1);plaster(x,h/2,z,2.42,h,1.96,c)
  for(let y=.55;y<h-.37;y+=1.01){
   pane(x,y+.18,z,2.465,.52,2.01,Math.floor(y)%2===1)
   box(x,y-.12,z,2.658,.118,2.14,cream)
   for(let k of [-1,0,1])box(x+k*.817,y+.18,z,.139,.59,2.091,c)
  }
  box(x,h+.09,z,2.59,.18,2.1,cream)
  box(x+.349,h+.362,z,.94,.52,1.1,c);waterTank(x-.53,z-.17,h+.17)
 }
 function parasol(x,z,col){
  add(cyl,x,.86,z,.065,1.72,.065,wood)
  for(let i=0;i<10;i++){
   add(panel,x,1.53,z,1,1,1,i%2?cream:col,i*pi/5)
  }
  add(ball,x,1.74,z,.115,.11,.115,wood)
  contact(x,z,1.83,1.81)
 }
 function lighthouse(x,z){
  add(cyl,x,.21,z,2.34,.42,2.34,0x95816e)
  for(let i=0;i<5;i++){
   const r=1.695-i*.133
   add(cyl,x,.439+.751*(i+.5),z,r,.77,r,i%2?0xce4d35:0xfff1d3)
   pane(x,.799+.751*i,z,.224,.35,r+.016)
  }
  add(cyl,x,4.27,z,1.83,.215,1.83,metal)
  add(cyl,x,4.76,z,.974,.893,.974,0xffc152,0,0,0,mat.glow)
  kit.lamp(x,4.76,z,3.8)
  for(let i=0;i<8;i++)add(cyl,x+Math.sin(i*pi/4)*.524,4.74,z+.524*Math.cos(i*pi/4),.062,.82,.062,metal)
  add(cone,x,5.46,z,1.59,.64,1.59,0xb43222)
  add(ball,x,5.82,z,.19,.266,.19,metal)
 }
 function church(x,z){
  plaster(x,1.73,z,3.13,3.46,2.15,0xf4da99)
  for(const k of [-1,1])box(x+.771*k,3.79,z,1.92,.134,2.398,0xffffff,0,0,-k*.471,mat.roof)
  for(const k of [-1,1]){
   const a=x+1.41*k
   plaster(a,2.22,z+.58,1.152,4.44,1.172,cream)
   for(const h of [.22,2.94,4.39])box(a,h,z+.58,1.337,.15,1.334,0xe2ba70)
   pane(a,3.688,z+1.18,.52,.883,.049)
   add(cone,a,5.06,z+.58,1.55,1.273,1.55,0x487972)
   box(a,5.91,z+.58,.061,.816,.071,metal);box(a,6.028,z+.58,.45,.071,.071,metal)
  }
  box(x,1.045,z+1.237,1.41,2.09,.366,0xcd9656)
  box(x,.97,z+1.435,1.135,1.924,.111,wood)
  for(const k of [-1,1])for(let i=0;i<3;i++)box(x+k*.266,.376+i*.599,z+1.5,.433,.487,.064,0x8c5130)
  add(cyl,x,2.755,z+1.161,.864,.183,.864,cream,0,pi/2)
  add(cyl,x,2.755,z+1.225,.67,.083,.67,0x386270,0,pi/2)
  for(let j=0;j<4;j++)box(x,2.755,z+1.281,.042,.67,.047,cream,0,0,j*pi/4)
 }
 function warehouse(x,z){
  plaster(x,1.016,z,4.76,2.032,2.28,0xfaf6e9)
  box(x,2.088,z,5.12,.168,2.51,0x64757a)
  for(let i=-1;i<=1;i++){
   box(x+i*1.41,.86,z+1.157,1.168,1.726,.083,metal)
   for(let j=0;j<5;j++)box(x+i*1.41,.27+j*.302,z+1.205,1.084,.048,.024,0x779096)
  }
   const a=x+3.18
   box(a,2.135,z+.75,.472,4.27,.61,0xe7a331)
   box(a,4.416,z+.75,4.132,.25,.353,0xffb329)
   box(a+.65,4.183,z+.75,.787,.884,.847,glass)
   box(a-1.53,3.692,z+.75,.046,1.473,.047,metal)
   box(a-1.53,2.858,z+.75,.217,.257,.246,metal)
 }
 function stadium(x,z){
  box(x,2.295,z-1.603,.062,2.69,.062,metal)
  box(x+.784,3.07,z-1.603,1.532,1.032,.058,cream)
  box(x+.784,3.07,z-1.603,.236,1.051,.074,0xd13729)
  box(x+.784,3.07,z-1.603,1.539,.221,.075,0xd13729)
  for(let i=0;i<4;i++){
   box(x,.19+.32*i,z-.49-i*.293,5.28,.355,.36,i%2?cream:0x33817a)
  }
  box(x,.074,z+.593,5.95,.136,2.245,0x58964c)
  for(const k of [-1,1,0])box(x+k*2.78,.153,z+.594,.04,.018,2.132,cream)
  for(const k of [-1,1]){
   box(x,.153,z+.586+k*1.057,5.58,.018,.042,cream)
   box(x+k*3.247,1.593,z,.086,3.192,.086,metal)
   box(x+k*3.247,3.38,z,.961,.654,.264,metal)
   for(let j=-1;j<=1;j++)box(x+k*3.247+j*.278,3.42,z+.154,.218,.446,.062,cream,0,0,0,mat.glow)
  }
 }
 function market(x,z){
  for(const k of [-1,0,1]){
   const a=x+k*2.33
   box(a,.62,z,1.923,1.24,1.58,0x88563d)
   for(const j of [-1,1])box(a+j*.88,1.119,z,.096,2.24,.093,wood)
   for(let j=-3;j<=3;j++){
    const color=j%2?cream:[0xbd4833,0x38847e,0xe5a122][k+1]
    box(a+j*.3,2.16,z,.3,.129,2.106,color,0,.198)
    box(a+j*.3,1.846,z+1.018,.3,.204,.067,color)
   }
   for(let j=-2;j<=2;j++)add(ball,a+j*.327,1.29,z+.694,.391,.328,.432,pick([0xf5b741,0x87ac47,0xd85431]))
  }
 }
 function tram(x,z){
  for(let k=-3;k<=3;k++)box(x+k,.09,z,.21,.12,1.719,wood)
  for(let s of [-1,1])box(x,.163,z+s*.519,7.37,.12,.09,metal)
  box(x,1.363,z,4.51,1.778,1.562,0xe39829)
  pane(x,1.691,z,4.527,.776,1.6)
  box(x,2.348,z,4.955,.213,1.966,0x3f675d)
  for(let i=-3;i<=3;i++)box(x+i*.659,1.67,z,.107,.86,1.638,0xf8cb7b)
  for(const s of [-1,1])add(cyl,x+s*1.32,.479,z,.597,1.41,.597,metal,0,pi/2)
  box(x-.83,2.972,z,.071,2.162,.071,metal,0,0,1.042)
 }
 const landmark=landmarks(kit,{tree,palm,canopy})
 function build(w){
  const [kind,,...palette]=districts[w.id],x=w.x,z=w.z
  const green=['lookout','cliff','orchard','bay'].includes(kind)
  const coastal=['beach','coast','bay','modern'].includes(kind)
  for(const s of [-1,1]){
   if(green)tree(x+s*6.718,z-2.34,3.2+rand()*1.47)
   else if(coastal&&s<0)palm(x-6.78,z-2.381,3.24)
   else house(x+s*6.852,z-2.511,1.888,2.129,kind==='hill'?2:1,pick(palette),s>0||kind==='hill'?'slab':'tile')
   const tx=x+s*(6.77+rand()*.81),tz=z+1.05+rand()*.64
   if(coastal||kind==='suburb'||kind==='market')palm(tx,tz,2.73+rand()*.94)
   else tree(tx,tz,2.24+rand())
   if(coastal)parasol(x+s*5.51,z+4.53,s>0?0xe15c32:0x228989)
   else if(green||kind==='suburb')tree(x+s*5.612,z+4.67,1.859)
  }
  const rear=z-6.771
  kit.marco?.(w.id)
  switch(kind){
   case 'coast':lighthouse(x,rear);break
   case 'beach':
    tower(x-1.56,rear,3.57,palette[0]);palm(x+2.82,rear,3.83)
    landmark.surfboards(x+1.19,rear+.61);break
   case 'modern':
    tower(x-1.56,rear,6.23,palette[0]);tower(x+1.57,rear,4.18,palette[1]);break
   case 'historic':church(x,rear);break
   case 'port':warehouse(x,rear);break
   case 'rail':tram(x,rear+.348);landmark.clock(x+2.97,rear+.53);break
   case 'stadium':stadium(x,rear);break
   case 'market':market(x,rear+.404);break
   case 'orchard':landmark.cashewGrove(x,rear);break
   case 'lookout':landmark.lookout(x,rear-.13);break
   case 'cliff':landmark.pedra(x,rear-.38);break
   case 'bay':landmark.rowingClub(x,rear);break
   case 'hill':
    for(let j=-2;j<=2;j++)house(x+1.979*j,rear+.53*Math.abs(j),1.815,1.895,[1,2,3,2,1][j+2],palette[j+2],'slab',.31+(2-Math.abs(j))*1.06)
    break
   default:
    for(let j=-1;j<=1;j++)house(x+2.562*j,rear+Math.abs(j)*.47,2.284,2.069,j===0||w.id===9&&j>0?2:1,palette[j+1],j===1?'slab':'tile')
    if(w.id===0)landmark.sun(x,rear+.34)
  }
  kit.marco?.(null)
  for(const k of [-1,1]){
   const a=x+4.713*k,b=z-4.872
   if(w.sides[k>0?0:5]>=0)continue
   if(coastal)palm(a,b,3.52+rand())
   else if(kind!=='hill')tree(a,b,2.696+rand()*.77)
  }
  return kind
 }
 return {build,car,tree,palm}
}
