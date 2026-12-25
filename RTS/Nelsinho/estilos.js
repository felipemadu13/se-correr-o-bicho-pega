import {PI,tau,sin,cos,sqrt,abs,min,max,lerp,sgn,mix,gauss as G,step,rand} from './volume.js'
import {T} from './volume.js'
const gold=0xffc35b,ink=0x19121c,pearl=0xffe6cc
const both=[-1,1]
export function penteado({egg,tube,loft,grid,rod},p){
 const {i,hair,skin}=p,r=rand(91234+i),side=i===1||i===7
 const lock=(c,path,f=.84,d=22)=>tube('cabelo',c,path,f,d,9)
 const balayage=(n,t=.14)=>mix(hair,n%3?0xe2b17c:ink,r()**3*t)
 const tuft=(x,y,z,a,b,c,col=hair,rot=[0,0,0])=>egg('cabelo',col,[x,y,z],[a,b,c],rot,1)
 const gem=(x,y,z,r,c=gold)=>egg('ouro',c,[x,y,z],[r,r,r])
 // Volume craniano sob as mechas. As entradas variam com a idade.
 function cap(a,t,extra=0){
  const u=cos(a),v=sin(a),front=step(-.22,.72,u)
  const edge=lerp(-.57+.57*step(-.92,.03,u),side?.736+.184*G(v/.41):.591+.023*cos(a*5),front)-.12*G((u-.36)/.112)
  const angle=lerp(Math.asin(edge/1.019),PI/2,t)
  const q=a+(.12+.29*(i===2))*sin(PI*t)
  return [(.666+extra)*cos(angle)*sin(q),(.999+extra)*sin(angle),(.826+extra)*cos(angle)*cos(q)-.023]
 }
 grid('cabelo',hair,110,36,(u,v)=>cap((u-.5)*tau,v),true)
 for(let n=0;n<117;n++){
  const a=(n/117-.5)*tau
  lock(balayage(n,.06),Array.from({length:9},(_,k)=>[...cap(a,k/8,.006),.004+.017*sin(PI*k/8)]),.76,14)
 }
 for(const s of both){
  for(let j=0;j<9;j++)lock(balayage(j,.1),[[s*(.545+j*.007),.333,.295-j*.02,.041],[s*(.594+j*.005),.181,.289-j*.02,.039],[s*.596,i===2?-.176:-.058,.244-j*.018,.006]],.92,8)
 }
 if(i===1||i===7){
  // Coroa prateada e laterais crespas.
  for(let n=0;n<110;n++){
   const a=n*2.4,y=Math.asin(.982*Math.sqrt(r())),x=cos(y)*sin(a),z=cos(y)*cos(a)
   if(z>.02&&sin(y)<(i===1?.89:.616)+z*.038)continue
   const q=.073+.057*r()
   tuft(.585*x,.94*sin(y),.764*z-.03,q,q*1.2,q*1.25,balayage(n,.49))
  }
  if(i===7)for(let j=0;j<15;j++){
   const x=(j-7)/13,a=1-(x/.8)**2
   lock(balayage(j,.24),[[x,.596*a+.087,.61*a,.019],[x-.049,.765*a+.062,.534*a,.104],[x+.033,.881*a+.046,.314*a,.109],[x+.11,.955*a+.017,-.078,.079]],1.03)
  }
  if(i===1)for(let s of both)lock(0x736055,[[s*.05,.136,.711,.012],[s*.139,.189,.694,.018],[s*.324,.18,.592,.017],[s*.474,.125,.449,.002]])
 }
 if(i===2||i===4){
  for(let s of both)for(let n=0;n<18;n++){
   const f=n/18
   lock(balayage(n,.034),[[s*.009,-.369-.064*f,.735,.006],[s*.095,-.366-f*.088,.735-.012*f,.017],[s*.202,-.409-f*.068,.691,.022],[s*.324,-.461-f*.057,.644,.018],[s*.379,-.498-f*.014,.579,.0008]],.68)
  }
 }
 if(i===2){
  // Risca e topete lateral.
  for(let j=0;j<30;j++){
   const f=j/29,x=-.424+f*.818
   const top=1-.23*(x/.68)**2
   lock(balayage(j,.046),[[x,.519-.147*x,.638-.5*x*x,.021],[x+.043,.757*top,.647-.411*x*x,.103],[x-.074,top,.324,.125],[x-.074,.84*top,-.272,.121],[x-.062,.381,-.603,.072]],1)
  }
  for(let j=0;j<13;j++)lock(balayage(j,.03),[[.332,.51,.547-.017*j,.023],[.504,.69,.431-.025*j,.087],[.613,.467,.177-.033*j,.095],[.526,.169,-.39,.03]])
 }
 if(i===3||i===5){
  const blonde=i===3
  tuft(0,.676,-.11,.713,.46,.74)
  for(const s of both)tuft(s*.228,.833,.261,.401,.327,.38,hair,[0,0,-s*.61])
  if(!blonde){
   tuft(0,.309,-.712,.541,.533,.468)
   for(let j=0;j<22;j++){
    const x=sin(tau*j/22),y=cos(tau*j/22)
    lock(balayage(j,.33),[[.42*x,.338+.395*y,-.731,.081],[.463*x-.054*y,.357+.44*y,-.911,.123],[.326*x-.141*y,.325+.324*y,-1.051,.094],[0,.334,-1.14,.052]])
   }
  }
  for(const s of both){
   if(blonde)for(let n=0;n<26;n++){
    const a=(n/25)*1.887-.329,dx=cos(a),dz=-sin(a)
    const end=-1.13+.144*dx+.077*sin(a*5)
    const pts=[[s*.42,.77,.46*dz,.11],[s*.68*dx,.498,.717*dz,.167],[s*.776*dx,-.058,.778*dz,.208],[s*.802*dx,-.667,.781*dz,.193],[s*.672*dx,end+.079,.639*dz+.023,.16],[s*.534*dx,end,.612*dz+.094,.039]]
    lock(balayage(n,.5),pts,.95)
    for(let l=0;l<3;l++)lock(mix(hair,l===0?0xa55422:0xfff2ac,.43),pts.map(([x,y,z,w])=>[x+s*dx*w*.95,y+.042*l,z+dz*w*.91+.029*l,.011]),.9,24)
   }
   for(let n=0;n<31;n++){
    const f=n/30,x=s*f*.53+(blonde?.184:0)*(1-f),h=1-.232*f
    const pts=[[x,.561+.199*sin(f*3.5)-.208*f,.621-.29*f*f,.014],
      [x+s*.124,.801+.094*sin(f*3.4)-.266*f,.593-.294*f*f,.083],
      [s*(.214+.456*f),h*1.057-.254*f+.084*sin(PI*f),.266,.108],
      [s*(.25+.456*f),.926*h-.427*f,-.266,.119],
      [s*(.302+.277*f),.438-f*.301,-.625,.063]]
    lock(balayage(n,.41),pts,.97)
    lock(mix(hair,blonde?0xffef94:0xefe2de,r()*.47),pts.map(([x,y,z,r])=>[x,y+r*.81,z+r*.42,r*.111]),.7)
   }
  }
 }
 if(i===4){
  const hat=0x9f4a25,band=0x371921
  const warp=([x,y,z,k])=>[x,y+.12*x-.106*z+.087*x*x,z,k]
  loft('tecido',hat,[[.487,1.031,1.161],[.524,1.082,1.19],[.569,1.032,1.148],[.588,.822,.938]],.93,80,12,warp)
  loft('tecido',hat,[[.50,.786,.945],[.831,.71,.873],[1.229,.64,.754],[1.284,.557,.689],[1.206,.41,.536],[1.148,.15,.487]],.88,76,39,([x,y,z,k])=>warp([x,y-.127*G(x/.32)*step(.96,1.24,y),z,k]))
  loft('seda',band,[[.589,.801,.961],[.79,.748,.91]],.89,72,6,warp)
  for(const s of both)tube('ouro',gold,[[s*.19,.624,.92,.011],[s*.34,.665,.858,.013],[s*.651,.745,.507,.011]])
  gem(.566,.708,.699,.057)
 }
 if(i===8){
  // Cachos em camadas, do coque alto à nuca.
  tuft(0,.913,-.213,1.017,.642,1.051)
  tuft(0,.221,-.586,.97,.768,.842)
  for(let s of both)tuft(s*.795,.276,-.154,.312,.614,.569)
  for(let band=0;band<9;band++){
   const phi=-.837+band*.275,count=Math.ceil(cos(phi)*21)
   for(let j=0;j<count;j++){
    const a=(j+band*.42)*tau/count
    const x=sin(a)*cos(phi),z=cos(a)*cos(phi),y=sin(phi)
    if(z>.496&&y<.24||z>.273&&y<-.3)continue
    const q=.163+r()*.12,c=balayage(j,.048)
    const at=[x*.974,.454+1.026*y,-.326+z*1.04]
    tuft(...at,q,q*1.082,q,c,[0,a,.412])
    lock(mix(c,0xa05247,.139),Array.from({length:11},(_,k)=>{
     const u=k*.778,dist=q*(.9-.056*k)
     return [at[0]+dist*sin(u)*cos(a)+sin(a)*q*.856,at[1]+dist*cos(u),at[2]+q*.87*cos(a)-sin(a)*dist*sin(u),.017]
    }),1,14)
   }
  }
  for(let j=-4;j<=4;j++){
   const x=j*.167
   tuft(x,.783-.158*abs(x)+.035*sin(j*2),.541-.6*x*x,.175,.21,.181,balayage(j,.048))
  }
 }
 if(i===6){
  for(const s of both)for(let j=0;j<19;j++){
   const f=j/18
   lock(mix(ink,0x623437,f*.37),[[s*.025,-.368-.078*f,.749,.009],[s*.131,-.371-.082*f,.719,.018],[s*.244,-.438-.067*f,.654,.022],[s*.328,-.448,.588,.012],[s*.377,-.41,.536,.001]],.82)
   lock(mix(ink,0x60332f,f*.159),[[s*.539,-.32,.16,.006],[s*(.498+.043*f),-.523,.227,.045],[s*(.391+.079*f),-.716,.405,.079],[s*.279,-.795-.142*f,.593,.084],[s*.094,-.818-.165*f,.69,.099],[0,-.86-.174*f,.689,.069]],.84)
  }
  const col=0xa0114b
  loft('seda',col,[[.445,.672,.703],[.55,.711,.72],[.815,.63,.667],[1.018,.383,.451],[1.078,.155,.181]],.91,72,27,([x,y,z,k],a)=>[x,y-.146*(1-cos(a)),z,.884+.119*sin(14*a+y*9)])
  for(let j=-12;j<=12;j++){
   const a=j*.115
   gem(.678*sin(a),.472-.141*(1-cos(a)),.71*cos(a),.032,j%2?gold:0xec476d)
  }
  for(let j=-5;j<=5;j++){
   const a=j*.172,f=abs(j/5),size=1.52-.544*f+.077*sin(j*4),color=[0xb90f50,0xfc335e,0x742995,0xe51d71][(j+6)%4]
   const feather=(t,d)=>{
    const q=size*t,w=.169*(sin(t*PI)**.61)*d
    return [.116+sin(a)*q+w*cos(a),.837+q*cos(a)-w*sin(a),.408-.686*t+.319*t*t+.049*cos(j*3)-.076*d*d+.095*f]
   }
   grid('seda',color,14,48,(u,t)=>[...feather(t,u*2-1),.807+.125*cos(t*99+abs(u-.5)*11)+.25*(1-u)])
   tube('ouro',gold,Array.from({length:12},(_,k)=>[...feather(k/11,0),.012*(1-k/12)]))
  }
  gem(.103,.753,.688,.158);gem(.103,.758,.774,.119,0x079881)
 }
 if(p.lady||i===6)for(let s of both){
  const x=s*.684
  gem(x,-.249,.12,.056,i===5?pearl:gold)
  if(i!==5){
   rod('ouro',gold,[x,-.266,.122],[x,-.396,.133],.013)
   egg('ouro',gold,[x,-.441,.136],[i===8?.079:.045,i===8?.148:.086,.05])
   if(i===6)gem(x,-.452,.17,.046,0xe82261)
   if(i===8)gem(x,-.455,.183,.042,0x0b9880)
  }
 }
}
export function proportions(meshes,p){
 if(!p)return
 // Aplica a mesma transformação à base e aos deslocamentos de cada expressão.
 for(const obj of meshes){
  const geo=obj.geometry,att=geo.attributes.position
  for(let j=0;j<att.count;j++){
   const y=att.getY(j)
   const w=p.width*(1+(p.jaw-1)*step(-.142,-.739,y))
   att.setXYZ(j,att.getX(j)*w,att.getY(j)*p.head,att.getZ(j))
   for(const a of geo.morphAttributes.position||[])a.setXYZ(j,a.getX(j)*w,a.getY(j)*p.head,a.getZ(j))
  }
 }
}
