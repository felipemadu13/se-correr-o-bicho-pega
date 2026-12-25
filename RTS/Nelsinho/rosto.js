import {penteado} from './estilos.js'
import {batch,morphs,PI,tau,sin,cos,sqrt,abs,exp,min,max,sat,smooth,step,spline,gauss as G,mix,lerp,rand,sgn} from './volume.js'
export const skin=0xbc714a,light=0xe29461,dark=0x753522,crease=0x613225,gold=0xe2a856
const ink=0x1b1116,lip=0x9e4739,black=0x130e10
// Perfil longitudinal. A linha dos olhos é a referência para as articulações da face.
const rows=[
 [-.997,.094,.408,.04],[-.949,.253,.613,.128],[-.865,.339,.697,.27],[-.769,.402,.693,.397],
 [-.668,.477,.665,.464],[-.549,.516,.688,.56],[-.396,.543,.661,.643],[-.254,.576,.656,.701],
 [-.135,.613,.651,.752],[.014,.608,.62,.789],[.164,.591,.662,.806],[.294,.598,.676,.789],
 [.484,.602,.657,.742],[.636,.583,.599,.68],[.771,.526,.501,.552],[.88,.404,.358,.419],[.954,.234,.191,.26],[.98,.029,.031,.05]
]
const wrinkle=(x,n)=>.276+.082*n+.021*sin(x*8+n*.68)+.005*sin(x*24+n*2)+.039*x*x
const fold=y=>.151-.368*(y+.309)+.019*sin((-y-.309)*10)
const socket=(x,y)=>G((abs(x)-.268)/.184)*G((y-.005)/.126)
function sculpt({blink=0,smile=0,anger=0,raise=0,talk=0},p){
 const skin=p?.skin??0xbc714a,age=p?.age??1,baseSmile=p?.smiling?.739:p?.i===3?.15:0
 const make=p?.paint, arch=p?.i===4?.067:p?.i===2?.041:p?.i===1?-.027:0
 smile=baseSmile+(1-baseSmile)*smile
 const lip=make?(p.i===6?0xc71b44:0xbb1735):p?.i===5?0x9b3645:0x9e4739
 const dark=p?mix(skin,0x271018,.77):0x753522
 const b=batch('Rosto'),{grid,tube,egg}=b
 const shapeY=y=>y-talk*.091*step(-.53,-.908,y)
 let old,profile
 function face(x,y){
  if(old!==y){profile=spline(rows,y);old=y}
  const [,w,f]=profile,a=abs(x),s=x<0?-1:1
  const base=f*max(0,1-(a/w)**2.35)**.51
  const ridge=.112+.047*(a/.3)-.26*(a-.303)**2+(.048*raise*(s===1?1:.24)-.05*anger)*G((a-.17)/.19)
  let z=.06*G((y-ridge)/.074)*G((a-.244)/.267)-.082*socket(x,y)
  z+=.048*G((a-.368)/.131)*G((y+.168-.26*(a-.37)-.048*smile)/.105)
  z-=(p?.lady?.019:.049)*G((a-.42)/.11)*G((y+.434-.6*(a-.37))/.19)
  z+=.033*G((y+.489)/.143)*G(x/.263)+.042*G((y+.832)/.091)*G(x/.222)-.022*G((y+.699)/.039)*G(x/.184)
  z+=.012*G((a-.044)/.019)*G((y+.417)/.056)
  z-=.023*(.23+.77*age)*G((a-fold(y)-smile*.034)/.023)*G((y+.458)/.186)
  z+=.026*(.41+.59*age)*G((a-fold(y)-.062)/.042)*G((y+.434)/.162)
  z-=.02*age*G((a-.25)/.026)*G((y+.596)/.097)
  z-=.02*G((a-.437)/.059)*G((y-.017)/.11)
  // Nariz integrado, com dorso adunco, narinas e sulco alar.
  const nose=G((y+.134)/.295)*step(-.406,-.265,y)
  const nasal=a/(p?.bridge??1)
  z+=.254*(p?.nose??1)*nose*G((nasal/(.073+.015*G((y+.23)/.13)))**1.35)
  z+=.075*G((y+.272)/.065)*G(nasal/.079)
  z+=.102*G((nasal-.109)/.049)*G((y+.285)/.061)
  z-=.017*G((nasal-.158)/.013)*G((y+.269)/.051)
  z-=.028*G((nasal-.099)/.028)*G((y+.322)/.011)
  z-=.017*age*G((a-(.04+y*.109))/.012)*G((y-.17)/.077)
  for(let k=0;k<3;k++)z-=.0063*age*G((y-wrinkle(x,k))/.01)*G((x/.385)**4)
  if(p)z+=((p.jaw-1)*.23+.039*(1-age))*G((y+.379)/.246)*G((a-.327)/.217)
  return base+z*step(1,.725,a/w)
 }
 const point=(x,y,offset=0)=>[x,shapeY(y),face(x,y)+offset]
 const line=(type,color,s,pts,off=.003,flat=.54,n=0)=>tube(type,color,pts.map(([x,y,r])=>[...point(s*x,y,off),r]),flat,n)
 grid('pele',skin,160,133,(u,v)=>{
  const y=lerp(-.997,.98,v),a=(u-.5)*tau
  if(old!==y){profile=spline(rows,y);old=y}
  const [,w,,back]=profile
  const reduce=1-.211*step(.286,.825,y)*step(.72,.21,cos(a))-.118*step(.58,.83,y)
  const x=w*sin(a),z=abs(a)<PI/2?face(x,y):back*cos(a)
  const side=abs(x),m=step(.05,.49,z),pore=sin(x*117+y*274)*cos(y*129-x*265)
  const ao=1-m*(.224*socket(x,y)+.13*G((side-fold(y))/.039)*G((y+.46)/.163)+.39*G((y+.347)/.039)*G(x/.147)+.14*G((y+.683)/.049)*G(x/.19))-.31*step(-.78,-1,y)
  const warm=m*(.38*G((side-.334)/.198)*G((y+.246)/.123)+.35*G((y+.243)/.119)*G(x/.121))
  const tone=mix(mix(skin,0xa93727,warm*(p?.i===8?.28:1)),0x513b35,(p?.lady?.024:.23)*m*step(-.43,-.83,y))
  return [x*reduce,shapeY(y),z*reduce,ao+.019*pore,tone]
 },true,true)
 for(const s of [-1,1]){
  const na=p?.bridge??1
  line('pele',0x441e18,s,[[.061*na,-.339,.001],[.087*na,-.32,.012],[.107*na,-.318,.013],[.133*na,-.328,.002]],.012,.76,14)
  if(age>.57)line('pele',0x874329,s,[[.129,-.337,.002],[.156,-.307,.005],[.166,-.265,.003],[.15,-.229,.001]],.005)
  if(age>.57)line('pele',p?mix(skin,dark,.45):0x864328,s,Array.from({length:10},(_,k)=>{
   const y=-.304-k*.038
   return [fold(y)+smile*.034,y,.001+.005*sin(PI*k/9)]
  }),.004)
  if(age>.42)line('pele',p?dark:0x884028,s,[[.05,.116,.002],[.057,.167,.006],[.072,.233,.003],[.098,.26,.001]])
  if(age>.49)line('pele',dark,s,[[.247,-.546,.001],[.254,-.592,.005],[.25,-.661,.001]])
  // Curvatura da esclera e bordas palpebrais. A pálpebra cobre o olho na piscada.
  const cx=.267,rx=make?.163:.148
  function rim(t,upper){
   const arco=max(0,1-t*t)**.81
   const axis=.002+t*((make?.041:.028)+arch*.38+.016*anger)+.012*smile
   const aperture=upper?(make?.068:p?.i===1?.05:.041)+.02*raise-.019*anger+(p?.i===1?.012:0):-(make?.048:.033)+.014*smile
   return axis+arco*lerp(aperture,-.019,blink)
  }
  const eyeZ=(t,y)=>lerp(.649-.052*t-.056*t*t-2.39*y*y,face(cx+rx*t,y)+.008,step(.73,1,abs(t)))
  function eye(t,v){
   const y=lerp(rim(t,0),rim(t,1),v)
   return [s*(cx+t*rx),y,eyeZ(t,y)]
  }
  grid('olhos',0xffe3c7,36,9,(u,v)=>[...eye(2*u-1,v),(.78+.2*sin(u*PI))*(1-.38*v**4)])
  for(const upper of [0,1]){
   const edge=upper?1:-1
   grid('pele',skin,38,10,(u,v)=>{
    const t=2*u-1,x=s*(cx+t*(rx+v*.069)),y=rim(t,upper)+edge*(.014+.108*(1-.31*t*t))*v
    const z=lerp(eyeZ(t,rim(t,upper)),face(x,y)-.003,smooth(v))+.012*sin(PI*v)*(1-t*t)-.018*G((abs(t)-1)/.18)*smooth(v*4)
    return [x,y,z,.86+.14*v-.11*G((v-.48)/.09),make&&upper?mix(p.i===8?0xa41350:0x862443,skin,step(.04,.9,v)):skin]
   })
   tube('pele',upper?(make?0x1b0c18:0x3b1a15):0x743421,Array.from({length:13},(_,k)=>{
    const [x,y,z]=eye(k/6-1,upper)
    return [x,y,z+.003,.002+sin(PI*k/12)*(upper?(make?.014:.0085):.003)]
   }),.58,42)
  }
  // A íris é recortada pelas duas pálpebras, inclusive em perfil.
  for(const [color,r,offset] of [[0x35180f,.054,.004],[0x693117,.046,.005],[0x160e10,.032,.0065]]){
   grid('pupila',color,24,12,(u,v)=>{
    const a=(u*2-1)*r,dx=(p&&[1,5,7,8].includes(p.i)?-.018:.017)*s+a,t=dx/rx,dy=sqrt(max(0,r*r-a*a))
    const y=min(rim(t,1),max(rim(t,0),.012+(v*2-1)*dy))
    return [s*(cx+dx),y,eyeZ(t,y)+offset,.97-.48*v]
   })
  }
  egg('pupila',0xfff2ce,[s*cx-.003,.031-.023*blink,.665-.151*blink],[.009,.009,.005])
  if(make)line('pele',0x23131c,s,[[.381,.059,.013],[.422,.048,.01],[.471,.081,.002]],.017)
  if(age>.58)line('pele',p?mix(skin,dark,.48):0x713222,s,[[.116,-.047,.001],[.196,-.095,.004],[.304,-.119,.006],[.412,-.088,.002],[.444,-.07,.001]],.005)
  if(age>.54)for(let j=0;j<3;j++)line('pele',p?mix(skin,dark,.62):0x79351f,s,[[.407,.016-.014*j,.001],[.459,.031-.036*j,.004],[.507,.036-.043*j,.0005]],.004)
  const at=(u,shift=0)=>{
   const x=.069+u*.426,y=.105+(make?.058:0)+arch*(2*u-1)+.092*sin(u*2.89)-u**4*.038+shift+(.066*raise*(s===1?1:.4)-.059*anger)*(1-u)**1.29
   return [s*x,y,face(x,y)+.019]
  }
  tube('cabelo',p?.i===7?0x66402f:0x34201a,Array.from({length:13},(_,k)=>[...at(k/12),.005+(make?.029:p?.i===4?.057:.039)*(1-k/12)**.67*(.41+smooth(k/2)*.68)]),.56,44,10)
  for(let j=0;j<16;j++)tube('cabelo',j%2?0x241619:0x4a2a1e,Array.from({length:5},(_,k)=>{
   const u=(j+.81*k)/19
   return [...at(u,(k/4-.44)*.064*(1-u*.75)),.004*(1-k/5)]
  }),.76,7,5)
 }
 if(age>.57)for(let j=0;j<(age<.93?2:3);j++)line('pele',p?mix(skin,dark,.46):0x9c5633,1,Array.from({length:19},(_,k)=>{
  const x=(k-9)*.046;return [x,wrinkle(x,j),.0035*sin(k*PI/18)+.0003]
 }),.005)
 const width=(p?.i===7?.272:make?.238:.219)+.056*smile
 const seam=t=>-.542-.014*t*t+.004*cos(t*PI*2)+smile*(.093*t*t-.004)-.028*anger*t*t
 const open=t=>(.011+talk*.101+smile*(p?.smiling?.131:.035))*max(0,1-t*t)
 const bottom=t=>seam(t)-open(t)
 function lips(color,a,d,z,bulge){
  grid('pele',color,48,9,(u,v)=>{
   const t=u*2-1,x=t*width,y=lerp(a(t),d(t),v)
   return [x,y,face(x,y)+.007+(z+bulge*sin(PI*v))*(1-t*t),.87-.184*cos(PI*v)]
  })
 }
 lips(0x351418,bottom,seam,.032,0)
 lips(0xfde4c5,t=>seam(t)-max(0,1-t*t)*(talk*.032+smile*(p?.smiling?.08:.024)),seam,.034,.002)
 lips(make?0x980f30:0x8e3b2d,seam,t=>seam(t)+(1-t*t)*((make?.068:.046)+.019*sin(abs(t)*5)),.018,.018)
 lips(lip,t=>bottom(t)-(make?.072:.048)*(1-t*t),bottom,.019,.022)
 if(!make)line('pele',0x864029,1,[[-.182,-.712,.001],[0,-.701,.006],[.18,-.712,.001]])
 return b.finish()
}
export function faceMeshes(p){return morphs(a=>sculpt(a,p),['blink','smile','anger','raise','talk'])}


export function detalhe(p){
 const skin=p?.skin??0xbc714a,dark=p?mix(skin,0x2a0e10,.71):0x753522,gold=p?0x32161b:0xe2a856
 const b=batch('Detalhes'),{grid,tube,egg,rod}=b
 for(const s of [-1,1]){
  egg('pele',skin,[s*.61,-.098,.007],[.112,.226,.103],[0,s*.54,-s*.213])
  egg('pele',dark,[s*.651,-.076,.077],[.062,.157,.042],[0,s*.485,-s*.226])
  tube('pele',skin,[[.608,-.253,.068,.036],[.687,-.183,.083,.026],[.734,-.013,.065,.033],[.717,.077,.075,.037],[.65,.102,.115,.032],[.601,.026,.126,.021],[.646,-.049,.124,.014]].map(([x,...r])=>[s*x,...r]),1,34,12)
  tube('pele',0xbb6741,[[s*.644,-.181,.114,.009],[s*.681,-.058,.123,.022],[s*.67,.042,.139,.011]])
  egg('pele',skin,[s*.596,-.138,.12],[.043,.067,.035])
 }
 if(p){penteado(b,p);if(!p.glasses)return b.finish()}
 else {
 const rng=rand(578)
 // A linha do penteado recua nas têmporas e sobe em uma onda frontal.
 function lock(a,t,offset=0){
  const s=sin(a),c=cos(a),h=step(-.12,.68,c)
  const edge=-.55+.534*step(-.92,-.02,c)+h*(.678-.165*G(s/.252)+.049*s)-.137*G((c-.292)/.09)
  const v=lerp(Math.asin(edge/1.057),PI/2,t)
  const crest=G((a+.24)/.82)*G((t-.426)/.313)
  const ang=a+.49*sin(t*PI*.91)*step(-.21,.68,c)
  const r=1+.13*crest+.026*sin(a*25+t*5)*sin(t*PI)+offset
  const taper=.934+.066*smooth(t*7)
  const d=.166*G(t/.163)*h
  return [(.703+.01*step(.71,.23,c))*cos(v)*sin(ang)*r*taper*(1-.08*G(t/.105)),(1.057+offset*.84)*sin(v)+.136*crest,cos(v)*cos(ang)*r*.856-.037+.108*crest-d+.146*step(-.59,-1,c)*G(t/.113)]
 }
 grid('cabelo',0x24191a,160,48,(u,t)=>{
  const a=(u-.5)*tau
  return [...lock(a,t),.58+.33*sin(t*PI)+.19*sin(32*a+.91*t)+.1*sin(a*83)]
 },true)
 for(let j=0;j<241;j++){
  const a=tau*(j/241-.5)+.012*rng(),p=rng(),grey=G((abs(a)-1.32)/.3)
  const col=mix(j%3?0x231815:0x39221c,0xa08e7f,grey*(p**2)*.85)
  const width=.006+.011*rng(),length=.57+.426*rng()
  const knots=Array.from({length:12},(_,k)=>{
   const t=k/11*length
   return [...lock(a-.084*t,t,.005+.017*sin(PI*t)),.0005+width*sin(PI*k/11)**.5]
  })
  tube('cabelo',col,knots,.77,21,5)
 }
 for(const s of [-1,1]){
  for(let j=0;j<16;j++){
   const f=j/16
   tube('cabelo',j%4===0?0x816d60:0x291f20,[[.531,.624,.26,.011],[.607,.302,.316,.029],[.615,.206,.294,.022],[.593,.036,.274,.012],[.59,-.122,.277,.001]].map(([x,y,z,r],k)=>[s*(x+.034*f),y+.077*f,z-.163*f,r]),1,16,6)
  }
 }
 }
 b.bind('oculos')
 for(const s of [-1,1]){
  const lens=(a,r)=>{
   const dx=sgn(sin(a),.687)*r,dy=sgn(cos(a),.706)*r
   const x=.287+dx*(.204+.029*dy)
   return [s*x,-.024+.157*dy+.026*dx,.801-.072*dx+.011*dy+.014*(1-r*r)]
  }
  grid('lentes',0x95400b,64,10,(u,v)=>lens(u*tau,v),true)
  for(const [r,w,col] of [[1,p?.023:.013,gold],[.945,.004,0x763c1a]]){
   tube('ouro',col,Array.from({length:41},(_,k)=>[...lens(k*tau/40,r),w]),1,84,9)
  }
  tube('ouro',gold,[[s*.478,.094,.743,.015],[s*.582,.085,.698,.017],[s*.618,.082,.451,.011],[s*.625,.079,.12,.011],[s*.639,.028,-.088,.013]])
  tube('couro',0x4f2920,[[s*.624,.079,.211,.014],[s*.639,.046,-.065,.017],[s*.645,-.072,-.151,.014]])
  egg('ouro',gold,[s*.51,.092,.73],[.041,.022,.019])
  egg('ouro',0x7d4121,[s*.511,.093,.742],[.012,.012,.009])
 }
 tube('ouro',gold,[[-.428,.16,.759,.009],[-.254,.151,.819,.015],[0,.144,.852,.013],[.254,.151,.819,.015],[.428,.16,.759,.009]])
 tube('ouro',gold,[[-.086,.026,.875,.013],[0,.063,.883,.015],[.086,.026,.875,.013]])
 if(p)return b.finish()
 b.bind('cigarro')
 const tip=[-.327,-.779,1.257],base=[-.13,-.548,.693],at=t=>base.map((v,i)=>lerp(v,tip[i],t))
 rod('fosco',0xc27a37,base,at(.249),.032,.035)
 rod('fosco',0xf2dcc0,at(.245),at(.956),.035,.035)
 rod('fosco',0x662d23,at(.953),tip,.035,.033)
 rod('fosco',0xe74c16,tip,at(1.002),.022)
 return b.finish()
}

