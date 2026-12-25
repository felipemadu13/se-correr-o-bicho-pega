import {T,V,batch,morphs,PI,tau,sin,cos,sqrt,abs,exp,min,max,sat,smooth,step,spline,gauss as G,mix,lerp,blend,rand,sgn} from './volume.js'
import {figurino,empunhar,bagagem} from './figurino.js'
import {skin,dark,gold} from './rosto.js'
const linen=0xead0a5,bright=0xf6dfba,stitch=0xbe9e78,wine=0x67172a,thread=0x330e1d,black=0x211a21,leather=0x351f1d,pants=0x34272a
const left=[1.416,-1.84,-.084],right=[-1.416,-1.84,-.084]
export const arms=[
 {s:-1,a:right,b:[-1.921,-3.405,.643],e:[-2.032,-1.97,1.48],keys:['bracoD','cotoveloD','punhoD']},
 {s:1,a:left,b:[1.843,-3.509,-.186],e:[1.128,-4.675,.746],keys:['bracoE','cotoveloE','punhoE']}
]
export const ball=[-1.801,-.976,1.687]
const bindBody=(x,y)=>['raiz','peito',step(-4.52,-2.52,y)]
const both=[-1,1]
function clothes(p){
 const pants=p?.pants??0x34272a,skin=p?.skin??0xbc714a
 const b=batch('Alfaiataria','raiz'),{egg,tube,rod,grid,loft}=b
 const box=(c,pos,sc,rot=[0,0,0],type='ouro')=>egg(type,c,pos,sc,rot,2)
 if(!p?.lady||p.i===8){
 loft('tecido',pants,[[-5.196,.774,.469,0,-.036,.72],[-4.803,.971,.575,0,-.026,1],[-4.383,.906,.543,0,-.01,.83],[-4.193,.847,.476,0,0,.93]],.85,54)
 for(const s of both){
  const z=s*.172,x=s*.59
  loft('tecido',pants,[
   [-10.874,.359,.372,x,z,.62],[-10.803,.381,.401,x,z,.72],[-10.672,.358,.392,x,z,.98],[-10.599,.378,.418,x,z,.86],
   [-10.493,.363,.399,x,z,.96],[-10.272,.352,.383,x,z,.97],[-9.713,.356,.384,x,z-.042,1],
   [-8.61,.375,.402,x*.946,z-.064,.94],[-8.194,.38,.362,x*.941,z,.92],[-8.106,.372,.388,x*.94,z,.91],
   [-8.014,.379,.415,x*.94,z,.98],[-7.85,.371,.393,x*.918,z+.02,.98],[-7.51,.393,.426,x*.9,z+.06,1],
   [-6.12,.438,.479,x*.86,z*.62,.952],[-5.38,.463,.538,x*.829,z*.21,.9],[-5.039,.491,.534,x*.823,-.018,1],[-4.677,.434,.444,x*.779,-.016,.84]],
   .853,40,112,([a,y,c,k],angle)=>{
    const fold=.023*sin(y*19+s*cos(angle*2)*2)*(G((y+8.07)/.312)+G((y+10.636)/.314))
    return [a+fold*sin(angle),y,c+fold*cos(angle)+.025*G(sin(angle)/.114),k*(.96+.04*cos(angle*9))]
   })
  const shoe=(color,rows)=>loft('couro',color,rows,.766,40,23,([a,y,c,k])=>[a+x+s*.16*c,y,c+z,k])
  shoe(0x201720,[[-11.257,.348,.642,0,.221],[-11.208,.356,.654,0,.221],[-11.143,.35,.642,0,.218]])
  shoe(leather,[[-11.164,.345,.639,0,.218],[-11.031,.336,.616,0,.214],[-10.921,.31,.55,0,.14],[-10.763,.293,.351,0,.008],[-10.69,.289,.302,0,-.053]])
  for(let j=0;j<4;j++)rod('couro',black,[x-.112,-10.964+.039*j,z+.629-j*.07],[x+.216,-10.964+.039*j,z+.629-j*.07],.016)
 }
 }
 if(p){figurino(b,p,bindBody);return b.finish()}
 loft('couro',leather,[[-4.454,.935,.577],[-4.44,.942,.584],[-4.263,.923,.579],[-4.246,.913,.564]],.848,60,12)
 for(const s of both){
  box(gold,[0,-4.349+s*.102,.60],[.408,.028,.057])
  box(gold,[s*.193,-4.349,.60],[.027,.208,.057])
  box(pants,[s*.443,-4.341,.559],[.069,.271,.052],[0,s*.245,0],'tecido')
 }
 box(gold,[.132,-4.343,.63],[.14,.024,.027])
 b.bind((x,y)=>['peito','cabeca',step(-1.56,-.75,y)])
 loft('pele',skin,[[-1.95,.606,.502,0,-.049,.6],[-1.568,.522,.411,0,-.055,.72],[-1.236,.421,.383,0,-.082,.92],[-1.019,.385,.392,0,-.091,.84],[-.656,.426,.422,0,-.091,.57],[-.283,.463,.462,0,-.126,.74]],.94,54,44,([x,y,z,k],a)=>[x,y,z+.029*G((abs(sin(a))-.52)/.102)*cos(a),k])
 b.bind(bindBody)
 const torso=[[-5.097,1.039,.618],[-4.898,1.056,.644],[-4.337,1.012,.641],[-3.938,.968,.637],[-3.37,1.018,.676],[-2.857,1.096,.689],[-2.338,1.197,.73],[-1.976,1.302,.683],[-1.666,1.365,.548],[-1.497,1.276,.457],[-1.414,.992,.446],[-1.198,.526,.391]]
 function fold(a,y){
  return .022*sin(a*17+y*2.3)*G((y+2.21)/.882)+.026*sin(11*y+sin(a)*12.2)*G((y+3.903)/.636)+.013*cos(a*9+y)
 }
 function front(x,y,lift=.012){
  const [,w,d]=spline(torso,y),u=abs(x)/w,a=Math.asin(min(1,u**1.15))*Math.sign(x)
  return [x,y,(d+fold(a,y))*max(0,1-u**2.3)**.434+lift]
 }
 // Camisa fina por baixo do paletó aberto.
 loft('tecido',wine,[[-4.271,.861,.535,0,0,.67],[-4.189,.873,.556,0,0,.85],[-4.046,.925,.588,0,0,1],[-3.42,.932,.593,0,0,.9],[-2.772,.993,.621,0,0,1],[-2.151,1.075,.642,0,0,.91],[-1.764,1.18,.521,0,0,.88],[-1.383,.62,.421,0,0,.84],[-1.284,.506,.42,0,0,.75],[-1.18,.471,.394,0,0,.86]],.902,56,66,([x,y,z,k],a)=>{
  const scale=G((y+4.07)/.194)+G((y+1.9)/.281)
  return [x,y-.29*step(-1.63,-1.18,y)*Math.max(cos(a),0)**2,z+.026*sin(25*a+6*y)*scale,k*(.885+.114*cos(21*a+4.31*y))]
 })
 for(const s of both){
  // Colarinho em torno da nuca, aberto à frente para receber o nó.
  const col=(t,v)=>{
   const a=s*lerp(.098,PI+.021,t),fr=max(cos(a),0),d=1-v
   return [(.47+.151*d)*sin(a),-1.107-.397*fr**3-.222*d,.461*cos(a)-.068+(.159+.124*d)*fr**2+.076*d*cos(a),.79+.18*v]
  }
  grid('seda',0x762132,44,12,col)
  tube('tecido',thread,Array.from({length:30},(_,j)=>[...col(j/29,.996).slice(0,3),.007]),1,56,6)
  const edge=y=>.418+.226*G((y+2.014)/1.16)+.274*step(-3.78,-5.24,y)-.246*step(-1.778,-1.188,y)
  grid('tecido',linen,72,91,(u,v)=>{
   const y=-5.071+3.866*v+.14*(1-smooth(6*v))*G(u/.083)-.248*step(.8,1,v)*G((u-.36)/.142)
   const [,w,d]=spline(torso,y)
   const a=lerp(Math.asin(min(.895,(edge(y)/w)**1.15)),PI+.024,u)*s
   const f=fold(a,y)
   return [(w+f*.46+.071*G((y+1.64)/.236))*sgn(sin(a),.868),y,(d+f+.133*G((y+1.4)/.22)*step(-.6,-1,cos(a)))*sgn(cos(a),.868),(.934+.062*cos(a*17+2*y))*(.712+.288*step(0,.024,u))]
  })
  const stitchLine=(fn,t0,t1,color=stitch,r=.006)=>tube('tecido',color,Array.from({length:19},(_,k)=>[...fn(lerp(t0,t1,k/18)),r]),1,36,5)
  stitchLine(y=>front(s*(edge(y)+.018),y,.018),-4.956,-1.52)
  // Debrum, lapelas com entalhe e costura paralela.
  function flap(type,color,A,B,C,D,lift,edgeColor){
   const f=(u,v,off=0)=>{
    const [x,y]=blend(blend(A,B,u),blend(C,D,u),v)
    return front(s*x,y,lift+.046*sin(u*PI)+off)
   }
   grid(type,color,20,24,(u,v)=>[...f(u,v),.79+.21*step(.006,.055,u)*step(.006,.058,1-u)])
   if(edgeColor)stitchLine(v=>f(.95,v,.006),.014,.942,edgeColor,.0047)
  }
  flap('tecido',bright,[.42,-3.913],[.438,-3.912],[.62,-1.816],[1.09,-1.95],.07,stitch)
  flap('tecido',linen,[.623,-1.855],[.914,-1.984],[.491,-1.304],[.831,-1.527],.101,stitch)
  flap('seda',0x811f2f,[.105,-1.53],[.393,-1.966],[.339,-1.159],[.52,-1.308],.073,thread)
  flap('tecido',linen,[.674,-4.426],[1.003,-4.532],[.662,-4.281],[.994,-4.36],.022,stitch)
  if(s===1){
   flap('tecido',wine,[.878,-2.496],[1.113,-2.492],[.962,-2.301],[1.066,-2.246],.039)
   flap('tecido',0x8d2933,[.93,-2.49],[1.092,-2.479],[1.032,-2.267],[1.098,-2.314],.057)
   flap('tecido',bright,[.77,-2.586],[1.15,-2.505],[.775,-2.481],[1.151,-2.421],.076,stitch)
  }else for(const y of [-3.789,-4.352]){
   const [x,,z]=front(-edge(y)-.096,y,.063)
   egg('couro',0x523221,[x,y,z],[.071,.071,.031],[0,-.217,0])
   for(const q of both)egg('fosco',0xb78753,[x+.017*q,y,z+.03],[.008,.008,.006])
  }
 }
 loft('seda',black,[[-1.792,.078,.067,0,.67,.55],[-1.687,.148,.095,0,.702,1],[-1.586,.16,.109,0,.688,1],[-1.513,.121,.079,0,.638,.68]],.68,28,20)
 grid('seda',0x211c25,26,51,(u,v)=>{
  const x=u*2-1,y=lerp(-4.28+.137*abs(x),-1.737,v)
  return [x*(.187-.108*v)+.042*sin(PI*v),y,.596+.059*v+.042*sin(PI*v)+.029*cos(x*2.68)-.022*G(x/.192)*G((v-.961)/.085),.83+.167*cos(x*4.6)]
 })
 box(gold,[.036,-2.843,.706],[.316,.041,.034],[0,0,.05])
 return b.finish()
}


function sleeve({s,a,b,e,keys},p){
 const linen=p?.coat??0xead0a5,wine=p?.trim??0x67172a,skin=p?.skin??0xbc714a,stitch=p?mix(linen,0x2b1721,.36):0xbe9e78
 const m=batch(s>0?'MangaEsq':'MangaDir',keys[0]),{egg,grid,tube,rod}=m
 function sweep(start,end,profile,fore){
  const from=V(...start),dir=V(...end).sub(from),axis=dir.clone().normalize()
  const across=V().crossVectors(axis,V(0,0,1)).normalize(),out=V().crossVectors(across,axis).normalize()
  const point=(t,r,angle)=>from.clone().addScaledVector(dir,t).addScaledVector(across,r*sin(angle)).addScaledVector(out,r*cos(angle)).toArray()
  const cloth=(a,t)=>{
   const edge=fore?G((t-.18)/.156):G((t-.85)/.15)
   return edge*.021*sin(t*44+sin(a)*3.3+.66*cos(2*a+t*5))+.012*cos(a*8+t*3)+.005*sin(19*a+t*2)*edge
  }
  const surface=(a,t)=>{
   const [,r]=spline(profile,t)
   const dr=cloth(a,t)*step(.02,.15,t)
   return [...point(t,r+dr,a),.896+dr*1.724-.095*G((t-(fore?.142:.91))/.071)]
  }
  if(p?.shirt&&fore){
   egg('pele',skin,start,[.291,.291,.291])
   grid('pele',skin,38,31,(u,v)=>{
    const t=lerp(-.022,1.045,v),w=.172+.123*G((t-.24)/.409)+.037*G(t/.163)
    return [...point(t,w,u*tau),.94+.054*sin(u*tau*4)]
   },true,true)
   rod('ouro',gold,point(.801,0,0),point(.877,0,0),.215,.206)
   if(s===1){
    const [x,y,z]=point(.84,.205,.24)
    egg('ouro',gold,[x,y,z],[.102,.102,.066])
    egg('couro',0x2c1822,[x,y,z+.032],[.074,.074,.055])
    rod('ouro',gold,[x,y,z+.09],[x+.045,y+.031,z+.09],.009)
   }
   return
  }
  if(p?.shirt){
   grid('pele',skin,36,27,(u,v)=>[...point(.54+.479*v,.26+.037*sin(PI*v),u*tau),.92+.067*sin(u*tau*3)],true,true)
   grid('tecido',linen,44,41,(u,v)=>surface(u*tau,lerp(-.221,.634,v)),true,true)
   rod('seda',wine,point(.58,0,0),point(.627,0,0),.377,.373,48)
   rod('ouro',gold,point(.566,0,0),point(.577,0,0),.375,.377,48)
   return
  }
  grid('tecido',linen,44,59,(u,v)=>surface(u*tau,lerp(profile[0][0],profile.at(-1)[0],v)),true,true)
  tube('tecido',stitch,Array.from({length:17},(_,k)=>{
   const t=k/17,angle=1.601*s
   return [...point(t,spline(profile,t)[1]+cloth(angle,t)+.003,angle),.005]
  }),1,38,5)
  if(fore){
   for(let k=0;k<3;k++)egg('couro',leather,point(.724+k*.069,.276,.974*s),[.038,.038,.038])
   rod('seda',wine,point(.882,0,0),point(.985,0,0),.236,.218)
   rod('ouro',gold,point(.952,0,0),point(.971,0,0),.22,.22)
   rod('pele',skin,point(.966,0,0),point(1.048,0,0),.156,.148)
  }
 }
 sweep(a,b,[[-.221,.069],[-.168,.301],[-.026,.39],[.164,.397],[.407,.365],[.642,.337],[.791,.326],[.947,.297],[1.081,.248],[1.149,.072]],false)
 m.bind(keys[1])
 sweep(b,e,[[-.154,.083],[-.088,.265],[.025,.305],[.281,.34],[.59,.299],[.745,.273],[.878,.267],[.915,.263]],true)
 return m.finish()
}
export const touch=[-.246,1.264,-.088]
function hand({s,e,keys},curl=0,actor){
 const skin=actor?.skin??0xbc714a
 const m=batch(s<0?'MaoDireita':'MaoEsquerda',keys[2]),{egg,tube,rod,loft}=m
 const p=(x,y,z)=>[e[0]+x,e[1]+y,e[2]+(s>0?-z:z)]
 const base=mix(skin,0xe68c54,actor?.038:.16)
 loft('pele',base,[[e[1]-.039,.143,.128,e[0],e[2],.78],[e[1]+.088,.171,.139,e[0],e[2],.9],[e[1]+.262,.239,.144,e[0],e[2],1],
 [e[1]+.482,.26,.127,e[0]+s*.031,e[2],1],[e[1]+.581,.238,.107,e[0]+s*.007,e[2]+.008,1],[e[1]+.645,.143,.08,e[0],e[2]+.018,1]],.796,30,22)
 function finger(coords,scale=1,ring=false,nail=true){
  const path=coords.map(([x,y,z,r])=>[...p(x,y,z),r*scale])
  tube('pele',base,path,.964,22,12)
  for(const k of [1,2,3]){
   const [x,y,z,r]=path[k]
   egg('pele',base,[x,y,z],[r*1.035,r*1.039,r*1.035],undefined,0)
  }
  const [x,y,z,r]=path.at(-1),v=V(x,y,z).sub(V(...path.at(-2).slice(0,3))).normalize()
  const nailPos=V(x,y,z).addScaledVector(v,-.039).add(V(0,0,.82*r))
  egg('pele',base,[x,y,z],[r,r,r],undefined,0)
  if(nail&&s<0)egg('pele',0xcd896a,nailPos.toArray(),[r*.593,r*.913,r*.199],[0,0,Math.atan2(-v.x,v.y)],0)
  if(ring){
   const a=path[1].slice(0,3),b=path[2].slice(0,3)
   rod('ouro',gold,blend(a,b,.116),blend(a,b,.683),.086,.083)
   const [x,y,z]=blend(a,b,.4)
   egg('ouro',gold,[x,y,z+.072],[.087,.076,.032])
   egg('ouro',0xce862f,[x,y,z+.094],[.066,.056,.014])
   egg('ouro',gold,[x,y,z+.104],[.035,.027,.009])
  }
 }
 if(s<0&&actor){empunhar(m,actor,e,p,finger)}
 else if(s<0){
  egg('pele',skin,p(.117,.306,-.008),[.153,.226,.139],[0,0,-.291])
  finger([[.091,.217,-.018,.131],[.231,.442,-.027,.104],[.332,.647,.057,.091],[.319,.746,.127,.079],[.237,.778,.181,.069]],1,false,false)
  finger([[.083,.483,.02,.103],[.045,.746,.031,.086],[.016,1.047,.067,.078],[.132,1.177,.133,.068],[.246,1.194,.194,.062]])
  finger([[-.073,.504,.02,.089],[-.13,.792,.091,.079],[-.046,.919,.205,.071],[.061,.874,.265,.065],[.101,.796,.231,.055]])
  finger([[-.17,.453,.051,.084],[-.222,.691,.133,.077],[-.124,.786,.222,.069],[-.026,.736,.263,.059],[.013,.648,.23,.054]],1,true)
  finger([[-.241,.387,.041,.076],[-.279,.567,.146,.071],[-.211,.647,.221,.059],[-.124,.611,.248,.052],[-.088,.536,.209,.049]])
  m.bind('bola')
  egg('esmalte',0xffedcb,ball,[.167,.167,.167],undefined,1)
  rod('esmalte',0xab1324,ball.map((x,k)=>k===1?x-.026:x),ball.map((x,k)=>k===1?x+.026:x),.168,.168,48)
 }else{
  const morph=(u,v)=>u.map((pt,j)=>blend(pt,v[j],curl))
  egg('pele',skin,p(-.126,.291,-.013),[.126,.198,.146],[0,0,.332])
  finger([[-.128,.266,-.041,.106],[-.253,.447,-.057,.092],[-.307,.534,-.092,.077],[-.313,.637,-.08,.069],[-.27,.685,-.062,.066]],1,false,false)
  finger(morph([[-.137,.48,.004,.089],[-.163,.666,.014,.079],[-.186,.921,.046,.072],[-.218,1.108,.064,.062],[...touch,.055]],
   [[-.137,.48,.004,.089],[-.15,.648,.012,.079],[-.171,.858,-.083,.072],[-.184,1.01,-.16,.062],[-.207,1.079,-.276,.055]]))
  for(let k=0;k<3;k++){
   const x=-.017+.128*k,y=-.047*k
   finger([[x*.81,.471+y,.021,.08],[x+.006,.684+y,.039,.076],[x-.01,.871+y,-.079,.071],[x-.038,.868+.107*curl+y,-.25,.064],[x-.059,.767+.247*curl+y,-.303-.043*curl,.059]],1-.111*k,false,false)
  }
 }
 return m.finish()
}
export function roupa(p){
 if(p)return [...clothes(p),...arms.flatMap(a=>sleeve(a,p)),...hand(arms[0],0,p),...morphs(({relax})=>hand(arms[1],relax,p),['relax']),...bagagem(p,arms[1].e)]
 return [...clothes(),...sleeve(arms[0]),...sleeve(arms[1]),...hand(arms[0]),...morphs(({relax})=>hand(arms[1],relax),['relax'])]
}

