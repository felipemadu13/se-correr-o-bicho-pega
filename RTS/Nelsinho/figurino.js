import {PI,tau,sin,cos,sqrt,abs,min,max,lerp,sgn,mix,gauss as G,step,rand,spline,blend,batch} from './volume.js'
const gold=0xf2b34d,ink=0x26171d,pearl=0xffe5ce,both=[-1,1]
export function figurino(b,p,bindBody){
 const {egg,tube,rod,loft,grid}=b,{i,skin,lady,coat,trim,pants}=p
 const black=mix(coat,0x13091d,.62),button=i===1||i===7?pearl:gold
 function box(type,c,pos,size,rotation=[0,0,0]){egg(type,c,pos,size,rotation,2)}
 if(lady&&i!==8){
  for(const s of both){
   const x=.421*s,z=.098*s
   loft('pele',skin,[[-10.988,.214,.235,x,z],[-10.349,.207,.197,x,z-.053],[-9.521,.295,.327,x,z-.094],[-9.111,.312,.366,x,z-.063],[-8.474,.283,.287,x,z-.026],[-8.132,.307,.303,x,z+.034],[-7.759,.33,.318,x,z+.014],[-6.213,.404,.432,x,z],[-5.59,.394,.43,x,z]],1,32,48)
   loft('couro',i===3?0x970824:ink,[[-11.25,.264,.524,x,z+.307],[-11.174,.305,.59,x,z+.239],[-11.034,.289,.564,x,z+.19],[-10.87,.268,.416,x,z+.077],[-10.722,.232,.289,x,z-.022]],.864,32,23)
   egg('ouro',gold,[x,-11.008,z+.72],[.106,.052,.048])
  }
  const hem=i===3?-7.049:-9.841
  loft('tecido',i===3?coat:pants,[[hem,1.052,.702],[hem+.073,1.051,.704],[hem+.271,1.02,.694],[-5.7,1.106,.657],[-5.14,1.175,.658],[-4.78,1.062,.663],[-4.442,.868,.589],[-4.21,.801,.535]],.883,64,68,([x,y,z,k],a)=>[x,y,z+.031*cos(a*12)*step(-5.46,hem,y),.91+.084*cos(a*12)])
  loft('seda',trim,[[hem+.027,1.058,.747],[hem+.061,1.066,.748]],.88,64,3)
 }
 b.bind((x,y)=>['peito','cabeca',step(-1.53,-.76,y)])
 loft('pele',skin,[[-2.094,.555,.416,0,0,.67],[-1.621,.503,.423,0,-.052,.79],[-1.197,lady?.327:.437,.39,0,-.077,.92],[-1.001,lady?.309:.417,.399,0,-.088,.84],[-.65,.426,.423,0,-.095,.67],[-.292,.462,.46,0,-.126,.75]],.929,48,39)
 b.bind(bindBody)
 const broad=i===2||i===7,waist=lady?.832:.949
 const rows=[[-4.43,waist+.032,.578],[-4.2,waist,.594],[-3.867,waist-.025,broad?.731:.55],[-3.427,waist+.033,broad?.771:.616],[-2.954,lady?1.041:1.118,broad?.803:.712],[-2.497,1.18,lady?.844:.791],[-2.089,1.253,.738],[-1.738,1.371,.61],[-1.515,1.333,.531],[-1.388,.957,.471],[-1.194,.503,.4]]
 function fabric(a,y){
  const [,w,d]=spline(rows,y),sn=sgn(sin(a),.88),cs=sgn(cos(a),.88)
  const bulge=lady?.08*G((y+2.42)/.413)*G((abs(sn)-.39)/.312):0
  const folds=.018*cos(22*a+2*y)+.027*G((y+4.042)/.317)*sin(19*y+14*sn)+.012*cos(8*a+3*y)
  return [(w+folds*.31)*sn,y,(d+bulge+folds)*cs,.918+.071*cos(a*19+6*y)]
 }
 function front(x,y,lift=.03){
  const [,w]=spline(rows,y),a=Math.asin(sgn(min(.996,abs(x)/w),1/.88))*Math.sign(x)
  return [x,y,fabric(a,y)[2]+lift]
 }
 const opened=i===5?-.014:i===4?.051:.079
 const neckline=y=>max(.04,(y+2.093)*.521+opened*G((y+1.812)/.283))
 grid('tecido',coat,104,64,(u,v)=>{
  const a=tau*(u-.5),y=-4.382+v*3.178-.074*G((cos(a)-.031)/.24)*v**8
  return fabric(a,y)
 },true)
 const insert=i===5||i===8
 const edge=(s,t)=>{
  const y=lerp(-2.12,-1.195,t)
  return front(s*min(.439,neckline(y)*step(0,.2,t)),y,.021)
 }
 grid(insert?'seda':'pele',insert?trim:skin,36,37,(u,t)=>{
  const [x,y]=edge(2*u-1,t)
  return [...front(x,y,.023),.882+.118*sin(PI*u)]
 })
 for(const s of both)tube('seda',mix(coat,trim,.29),Array.from({length:28},(_,j)=>[...edge(s,j/27),.018]),1,45,7)
 const curve=(type,col,fn,n,rad)=>tube(type,col,Array.from({length:n},(_,j)=>[...fn(j/(n-1)),rad]),1,n*2,6)
 const onCloth=(col,A,B,rad=.009,lift=.04)=>curve('seda',col,t=>front(...blend(A,B,t),lift),26,rad)
 function panel(s,col,A,B,C,D,extra=.046){
  const at=(u,v)=>front(...blend(blend(A,B,u),blend(C,D,u),v).map((x,k)=>k?x:s*x),extra+.045*sin(u*PI))
  grid('tecido',col,16,31,(u,v)=>[...at(u,v),.857+.14*sin(PI*u)])
  curve('seda',mix(col,gold,.26),t=>at(.94,t),28,.006)
 }
 for(const s of both){
  if(lady){
   panel(s,mix(coat,trim,.216),[.012,-3.664],[.052,-3.64],[.544,-1.873],[1.084,-1.946])
   panel(s,mix(coat,trim,.27),[.535,-1.887],[.874,-2.024],[.414,-1.172],[.825,-1.477],.082)
  }else{
   panel(s,mix(coat,trim,.157),[.272,-1.849],[.506,-2.28],[.42,-1.182],[.774,-1.418])
   onCloth(trim,[s*.508,-2.28],[s*.774,-1.416],.012,.079)
  }
  if(i===1||i===4||i===7){
   for(let j=0;j<(i===4?2:3);j++){
    const a=.322+.153*j
    onCloth(i===4?black:trim,[s*a,-4.21],[s*(a+.199),-2.094],j===0?.013:.007)
   }
   if(i===1){
    panel(s,mix(coat,ink,.154),[.609,-2.963],[.996,-2.938],[.65,-2.392],[1.067,-2.366],.05)
    onCloth(trim,[s*.632,-2.484],[s*1.03,-2.464],.021,.13)
   }
  }
  if(i===2){
   for(let j=0;j<8;j++){
    const x=s*[.37,.721,.43,.696,.472,.865,.278,.177][j],y=-[2.268,2.72,2.985,3.342,3.629,2.184,3.915,2.656][j]
    const size=j%3===0?.204:.133
    curve('seda',0x38704e,t=>front(x+.061*sin(t*3.9),y-.284*t,.027),9,.016)
    for(let k=0;k<5;k++){
     const a=tau*k/5+2*j
     grid('seda',k%2?0xe64125:0xfe712a,7,8,(u,v)=>{
      const w=.41*(2*u-1)*sin(PI*v)**.65
      return [...front(x+(cos(a)*v+sin(a)*w)*size,y+(sin(a)*v-cos(a)*w)*size,.04+.009*sin(u*PI)),.764+.229*v]
     })
    }
    egg('ouro',gold,front(x,y,.057),[.043,.047,.027])
   }
  }
  if(i===6){
   for(let k=0;k<4;k++){
    const x=.177+.218*k
    curve('seda',trim,t=>front(s*(x+.08*sin(t*PI)),lerp(-4.172,-2.39,t),.042),21,.019)
    for(let j=0;j<7;j++){
     const y=-4.07+j*.252
     egg('esmalte',trim,front(s*(x+.08*sin((y+4.172)/1.782*PI)),y,.062),[.059,.079,.021],[0,.37*s,s*.49])
    }
   }
  }
 }
 if(!lady)onCloth(black,[.001,-4.251],[.001,-2.124],.022,.026)
 for(let j=0;j<(lady?2:6);j++){
  const y=lady?-3.693-j*.276:-2.261-j*.361
  egg(lady?'ouro':'esmalte',button,front(0,y,.067),[.049,.052,.026])
 }
 if(i!==1){
  const depth=i===5?.668:i===3||i===8?1.427:1.082
  const chain=t=>front((t*2-1)*.413,-1.362-depth*sqrt(max(0,1-(2*t-1)**2)),.13)
  curve('ouro',gold,chain,59,.015)
  if(i===5){
   for(let j=1;j<26;j++)egg('esmalte',pearl,chain(.5+.5*sin((j/26-.5)*PI)),[.056,.056,.056])
  }else{
   egg('ouro',gold,chain(.5),[.116,.161,.055])
   const [x,y,z]=chain(.5)
   egg('ouro',i===8?0x16bf9c:i===3||i===6?0xc81743:0xf8c865,[x,y,z+.046],[.084,.119,.037])
  }
 }
 b.bind('raiz')
 loft('couro',ink,[[-4.46,waist+.027,.618],[-4.438,waist+.038,.626],[-4.234,waist+.04,.635],[-4.213,waist+.041,.629]],.872,54,9)
 box('ouro',gold,[0,-4.342,.645],[.41,.237,.054])
 box('couro',ink,[0,-4.342,.673],[.302,.164,.022])
 box('ouro',gold,[.14,-4.342,.696],[.169,.025,.012])
}


// Acessórios têm pivô próprio. A palma e os dedos continuam presos ao punho.
export const aderecos=['bola','sinete','anel','rubi','alianca','bengala','leque','chope','taca']
export function empunhar(m,actor,e,at,finger){
 const {i,skin}=actor,{tube,egg,rod,loft,grid}=m
 const drink=i===7,radius=drink?.24:.108
 for(let k=0;k<4;k++){
  const y=.635-.119*k,f=1-.054*k
  finger([[-.134,y-.095,.028,.09],[-.219,y,.045,.08],[-.246,y+.051,.154,.07],[-.156,y+.036,.204+radius*.326,.066],[-.027,y,.174+radius*.534,.06]],f,k===2)
 }
 egg('pele',skin,at(.128,.344,.011),[.136,.19,.148])
 finger([[.131,.291,.033,.099],[.223,.384,.099,.094],[.244,.559,.146,.083],[.199,.618,.201,.076],[.103,.628,.248,.069]],1,false,false)
 m.bind(aderecos[i])
 const pos=(x,y,z)=>at(x,.46+y,.159+z)
 const ball=(type,c,x,y,z,a,b=a,d=a)=>egg(type,c,pos(x,y,z),[a,b,d])
 const shaft=(c,a,b,w=.028,type='ouro',t=w)=>rod(type,c,pos(0,a,0),pos(0,b,0),w,t,36)
 if(i===5){
  shaft(0x391820,-6.94,.111,.057,'couro',.077)
  shaft(gold,.018,.228,.096);shaft(gold,-6.94,-6.818,.062)
  ball('ouro',gold,0,.228,0,.284,.093,.117)
  ball('ouro',0xb11c36,0,.303,0,.086,.046,.075)
 }else if(i===6){
  const edge=(a,t,z)=>pos(t*sin(a),t*cos(a),z)
  for(let k=0;k<16;k++){
   const a=lerp(-1.094,1.094,k/16),step=2.188/16
   rod('ouro',gold,edge(a,.05,.012),edge(a,1.555,.012),.011,.006)
   grid('seda',k%2?0xb4184a:0x711548,8,14,(u,v)=>[...edge(a+u*step,.568+.95*v+.022*sin(u*PI),.047*sin(u*PI)),.767+.22*cos(u*PI)])
   const tip=edge(a+.5*step,1.417,.057)
   egg('ouro',gold,tip,[.024,.038,.017])
   rod('ouro',gold,edge(a,1.49,.008),edge(a+step,1.49,.009),.012)
  }
  shaft(gold,-.273,.35,.051)
 }else if(i===7){
  shaft(0xe37c14,.136,.68,.231,'esmalte',.227)
  shaft(gold,-.118,.149,.081);shaft(gold,.139,.196,.245)
  shaft(pearl,.636,.739,.246,'esmalte')
  for(let j=0;j<12;j++)ball('esmalte',pearl,.167*cos(j*tau/12),.731,.168*sin(j*tau/12),.088,.053+.018*sin(j),.086)
  tube('ouro',0xe2a259,[[-.186,.515],[-.409,.471],[-.443,.311],[-.371,.161],[-.215,.095]].map(([x,y])=>[...pos(x,y,0),.047]))
 }else if(i===8){
  shaft(gold,-.248,.547,.024);shaft(gold,-.286,-.246,.211)
  shaft(0xaa1534,.468,.946,.036,'esmalte',.48)
  shaft(gold,.938,.966,.497,'ouro',.499)
  shaft(0xe33743,.959,.965,.469,'esmalte')
  const lime=pos(-.427,1.011,.056)
  for(const [size,c,d] of [[.183,0x6c9626,.029],[.151,0xc7d64a,.036],[.122,0xe0df5d,.041]])
   egg('esmalte',c,lime,[size,size,d],[.194,-.394,0])
  rod('ouro',gold,pos(.071,.827,0),pos(.351,1.336,0),.012)
  ball('esmalte',0xa9122f,.284,1.195,0,.081)
 }else{
  ball('ouro',gold,-.175,-.083,.096,.094,.064,.028)
  ball('ouro',i===3?0xb0112c:i===1?0x138767:gold,-.167,-.083,.123,.066,.043,.022)
 }
}
export function bagagem(p,e){
 if(p.i!==1&&p.i!==3)return []
 const b=batch('Bolsa','punhoE'),{egg,tube,rod}=b
 // A orientação do pulso em repouso deixa a alça na dobra dos dedos.
 const at=(x,y,z)=>[e[0]+x,e[1]+y,e[2]+z]
 const bag=p.i===3,c=bag?0x481428:0x753521
 const box=(type,col,x,y,z,w,h,d)=>egg(type,col,at(x,y,z),[w,h,d],[0,0,0],2)
 tube('ouro',gold,[[-.357,1.263],[-.21,.822],[0,.745],[.21,.822],[.357,1.263]].map(([x,y])=>[...at(x,y,.229),.024]),1,34,9)
 const w=bag?1.164:1.635,h=bag?.771:1.093
 box('couro',c,0,1.24+h/2,.206,w,h,.403)
 box('couro',mix(c,0x130d19,.244),0,1.468,-.015,w*.992,.412,.062)
 box('ouro',gold,0,1.673,-.072,.173,.162,.074)
 for(const s of both)egg('ouro',gold,at(s*.355,1.264,.212),[.06,.06,.06])
 return b.finish()
}
