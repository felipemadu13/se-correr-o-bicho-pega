import * as T from 'three'
import {randomStream} from './materiais.js'

// Altura e declive de ondas periódicas. O filtro da GPU mistura as escalas quando a câmera se afasta.
function ripples(){
 const n=256,grid=new Float32Array(n*n),rng=randomStream(1973)
 const smooth=t=>t*t*(3-2*t)
 for(let size=4;size<=128;size*=2){
  const noise=Float32Array.from({length:size*size},()=>rng()-.5)
  const value=(i,j)=>noise[(j%size)*size+i%size]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=x*size/n,b=y*size/n,i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j)
   grid[y*n+x]+=((value(i,j)*(1-u)+value(i+1,j)*u)*(1-v)+(value(i,j+1)*(1-u)+value(i+1,j+1)*u)*v)*Math.pow(4/size,.64)
  }
 }
 const h=(x,y)=>grid[((y+n)%n)*n+(x+n)%n],data=new Uint8ClampedArray(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  data.set([128+(h(x+1,y)-h(x-1,y))*780,128+(h(x,y+1)-h(x,y-1))*780,128+h(x,y)*131,255],4*(x+y*n))
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),n,n)
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
 return map
}

// Campo de distância em unidades do tabuleiro, incluindo a lagoa interior.
function coastline(edges){
 const n=768,s=n/144,pixels=new Uint8Array(n*n).fill(255)
 for(const [x,z,X,Z] of edges){
  const dx=X-x,dz=Z-z,len=dx*dx+dz*dz
  const lower=a=>Math.max(0,Math.floor((a+52)*s)),upper=a=>Math.min(n,Math.ceil((a+92)*s))
  for(let v=lower(Math.min(z,Z));v<upper(Math.max(z,Z));v++){
   for(let u=lower(Math.min(x,X));u<upper(Math.max(x,X));u++){
    const a=(u+.5)/s-72-x,b=(v+.5)/s-72-z,t=Math.max(0,Math.min(1,(a*dx+b*dz)/len))
    const d=Math.sqrt((a-dx*t)**2+(b-dz*t)**2)
    if(d*12<pixels[v*n+u])pixels[v*n+u]=Math.round(d*12)
   }
  }
 }
 const map=new T.DataTexture(pixels,n,n,T.RedFormat)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

export function ocean(world,edges){
 const uniforms={t:{value:0},night:{value:0},noiseMap:{value:ripples()},coast:{value:coastline(edges)}}
 const material=new T.ShaderMaterial({uniforms,
  vertexShader:`varying vec2 p;
  void main(){
   vec4 v=modelMatrix*vec4(position,1.);
   p=v.xz;
   gl_Position=projectionMatrix*viewMatrix*v;
  }`,
  fragmentShader:`varying vec2 p;
  uniform float t,night;
  uniform sampler2D noiseMap,coast;
  void main(){
   vec3 a=texture2D(noiseMap,p*vec2(.021,.037)+t*vec2(-.007,.014)).rgb-.5;
   vec3 b=texture2D(noiseMap,mat2(.064,.014,-.023,.132)*p-t*vec2(.01,.021)).rgb-.5;
   vec3 c=texture2D(noiseMap,p*vec2(.004,.006)+t*.0015).rgb-.5;
   float d=texture2D(coast,p/144.+.5).r*21.25;
   float depth=d+3.3*c.b+1.7*a.b;
   float deep=smoothstep(4.,30.,depth+length(p)*.09);
   vec3 col=mix(vec3(.055,.52,.53),vec3(.025,.22,.31),deep);
   col=mix(vec3(.31,.76,.66),col,smoothstep(.2,7.8,depth));
   vec2 wave=a.rg+.68*b.rg+.18*c.rg;
   float caustics=1.-smoothstep(0.,.077,abs(a.b+.52*b.b+.14*wave.x));
   col+=vec3(.16,.20,.15)*(caustics*.36*(1.-deep)+c.b*.67+wave.y*.58+b.b*.21);
   // Reflexo do céu e esteira de luz a noroeste, em coordenadas da cidade.
   vec2 spec=vec2((p.x+36.+p.y*.32)*.014,(p.y+54.)*.008);
   float shine=exp(-dot(spec,spec)*3.4);
   float glint=smoothstep(.28,.65,wave.y-.45*abs(wave.x)+shine*.23);
   col+=vec3(1.,.81,.52)*shine*(.115+glint*.69)+vec3(.34,.67,.76)*glint*.38;
   float front=d+.76*a.b+.65*b.b+.28*sin(1.9*t+p.x*.31+p.y*.45);
   float surf=(1.-smoothstep(.03,.54,abs(front-1.03)))*(.54+1.3*b.b);
   surf+=.32*(1.-smoothstep(.01,.19,abs(front-1.85)));
   col=mix(col,vec3(.88,.99,.91),clamp(surf,0.,.86));
   col*=.63+.37*smoothstep(.22,1.32,d);
   vec3 dusk=col*vec3(.24,.32,.55)+vec3(.018,.01,.055);
   dusk+=vec3(.36,.55,.78)*shine*glint*.6;
   gl_FragColor=vec4(mix(col,dusk,night),1.);
  }`})
 const plane=new T.Mesh(new T.PlaneGeometry(1600,1600),material)
 plane.rotation.x=-Math.PI/2;plane.position.y=-.83;world.add(plane)
 return (time,night)=>{uniforms.t.value=time;uniforms.night.value=night?1:0}
}

function sailShape(){
 const g=new T.BufferGeometry()
 // Vela de proa e vela grande com uma pequena barriga de vento.
 const points=[]
 for(const side of [-1,1]){
  const foot=side>0?1.59:-1.05,tip=side>0?3.26:2.56
  const a=[0,tip,0],b=[0,.44,.06*side],c=[0,.55,foot],m=[.24,1.14,foot*.36]
  points.push(...a,...b,...m,...b,...c,...m,...c,...a,...m)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();return g
}
export function sailboats(world,kit){
 const {cyl}=kit,boats=[]
 const sails=sailShape()
 const hull=new T.CylinderGeometry(.5,.32,1,16)
 const poses=[[-1,-1,.83,1],[-44,-21,1.04,1.16],[16,48,-.63,1.3],[46,6,.71,.97],
  [-34,31,-1.9,1.04],[5,-3,.25,.67],[37,-34,2.09,1.21],[-19,-37,.95,.95]]
 for(const [x,z,r,size] of poses){
  const group=new T.Group()
  function part(geo,color,y,w,h,d){
   const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:geo===sails?T.DoubleSide:T.FrontSide}))
   mesh.position.y=y;mesh.scale.set(w,h,d);group.add(mesh)
  }
  part(hull,0x85392a,.05,1.26,.45,3.94)
  part(hull,0xfff0c9,.26,1.4,.22,4.14)
  part(hull,0x9a6544,.377,1.02,.04,3.35)
  part(cyl,0x71452d,1.8,.055,3.55,.055)
  part(sails,0xfff8dc,0,1,1,1)
  const flag=new T.Mesh(new T.BoxGeometry(.044,.22,.39),new T.MeshLambertMaterial({color:0xcf3f23}))
  flag.position.set(0,3.42,.21);group.add(flag)
  group.position.set(x,-.83,z);group.scale.setScalar(size);group.rotation.order='YXZ'
  group.rotation.y=r;world.add(group);boats.push(group)
  kit.contact(x,z,2*size,5*size,-.817,r)
 }
 return time=>boats.forEach((boat,i)=>{
  boat.position.y=-.83+.046*Math.sin(1.57*time+i*1.9)
  boat.rotation.z=.07*Math.sin(time*1.15+i)
  boat.rotation.x=.034*Math.cos(time*1.44+i)
 })
}
