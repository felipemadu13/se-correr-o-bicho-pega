import * as T from 'three'
import {abrir} from './higgsfield.js'

// Dimensões e recuo medidos no tabuleiro. Mantêm livres a calçada e a praça das peças.
export const marcos=new Map([
 [0,['VilaDoSol',6.32,4.32,3.24,6.72,0]],
 [1,['Farol',2.04,6.54,2.19,6.72,.02]],
 [2,['Mercado',5.95,3.87,3.22,6.59,-.03]],
 [3,['SantaLuzia',6.76,5.07,3.35,6.73,0]],
 [6,['Mirante',6.5,5.38,3.7,6.76,-1.36]]
])

// Letreiro legível mesmo quando a inscrição pintada na textura perde definição.
function letreiro(){
 const tela=document.createElement('canvas')
 tela.width=640;tela.height=104
 const ctx=tela.getContext('2d')
 ctx.fillStyle='#791726';ctx.fillRect(0,0,640,104)
 ctx.strokeStyle='#f9b448';ctx.lineWidth=5;ctx.strokeRect(3,3,634,98)
 ctx.fillStyle='#fff3be';ctx.textAlign='center'
 ctx.font='900 81px Arial';ctx.fillText('C I N E   S O L',320,81,553)
 const map=new T.CanvasTexture(tela)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.Mesh(new T.PlaneGeometry(2.83,.459),new T.MeshBasicMaterial({map}))
}

export function instalarMarcos(world,wards,reservas,mat,atualizar){
 const piso=new T.PlaneGeometry().rotateX(-Math.PI/2)
 let prontos=0
 for(const [id,[nome,l,h,p,recuo,angulo]] of marcos){
  const w=wards[id]
  abrir(nome).then(cena=>{
   const eixo=new T.Group(),base=new T.Group()
   base.name=w.name
   eixo.add(cena);eixo.rotation.y=angulo
   eixo.updateMatrixWorld(true)
   const caixa=new T.Box3().setFromObject(eixo,true)
   const tamanho=caixa.getSize(new T.Vector3()),centro=caixa.getCenter(new T.Vector3())
   if(!(Math.min(...tamanho.toArray())>0))throw Error('Malha sem volume')
   eixo.position.set(-centro.x,-caixa.min.y,-centro.z)
   base.add(eixo)
   base.scale.set(l/tamanho.x,h/tamanho.y,p/tamanho.z)
   base.position.set(w.x,.022,w.z-recuo)
   const sombra=new T.Mesh(piso,mat.shade)
   sombra.scale.set(l*1.46,1,p*1.5);sombra.position.set(w.x,.055,w.z-recuo)
   world.add(base,sombra)
   if(id===0){
    const placa=letreiro()
    placa.position.set(w.x+.15,1.865,w.z-recuo+1.58)
    world.add(placa)
   }
   if(id===1){
    const luz=new T.Mesh(new T.PlaneGeometry(3.7,3.7),mat.halo)
    luz.position.set(w.x,h*.797,w.z-recuo+.48);luz.rotation.x=-.81
    world.add(luz)
   }
   for(const m of reservas.get(id)||[]){world.remove(m);m.dispose()}
   reservas.delete(id)
   document.documentElement.dataset.marcos=String(++prontos)
   atualizar?.()
  }).catch(e=>console.warn('Mantido o marco de reserva em '+w.name,e))
 }
}
