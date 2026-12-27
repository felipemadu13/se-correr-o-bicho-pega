import {wards,colors} from './map.js'
import {phase,sideName,lossLabel,awards,outcome,damageLabel,detail,attackAt,replyAt} from './confronto.js'
import retratos from './retratos.json'

export function historico(g,entry,allow){
 const e=g.visuals?.find(v=>v.battle?.logId===entry.id)
 if(!e)return '<p>'+entry.t+'</p>'
 const replay=allow?'<button data-do="replay:'+e.num+'" title="Rever confronto em '+wards[e.id].name+'">Rever</button>':''
 return '<div class="record-fight"><div><b>'+entry.t+'</b>'+replay+'</div><p>'+detail(g,e)+'</p></div>'
}
export function relato(icon){
 const root=document.createElement('section')
 root.id='confronto';root.hidden=true
 root.setAttribute('aria-label','Confronto no bairro')
 document.body.appendChild(root)
 let previous=null,stamp='',focus
 const find=s=>root.querySelector(s)
 const on=()=>!root.hidden
 function close(){
  if(!on())return
  root.hidden=true;root.innerHTML='';previous=null;stamp=''
  document.body.classList.remove('duelo')
  if(focus?.isConnected)focus.focus({preventScroll:true})
 }
 function mount(g,e,replay){
  function side(k,role){
   const player=g.players[k],color=player?colors[player.team]:'#89ac8d'
   const avatar=player?'<img alt="" src="data:image/webp;base64,'+retratos[player.boss][0]+'">':icon('star')
   const title=(role===0?'Ataque':'Defesa')+(k===0?' · Você':'')
   return `<div class="squad squad-${role}" style="--side:${color}">
    <div class="crest">${avatar}</div>
    <div class="stats"><div class="role"><i></i>${title}</div><strong>${sideName(g,k)}</strong>
     <div class="counts"></div></div>
    <div class="force"><b>–</b><span>Força</span></div>
   </div>`
  }
  const area=wards[e.id].name
  if(!on())focus=document.activeElement
  previous=e;stamp='';root.hidden=false
  document.body.classList.add('duelo')
  root.innerHTML=`<div class="cinema">
   <div class="matchup">
    <div class="location"><span>${replay?'Reprise':e.type==='repeat'?'Novo ataque':'Confronto'}</span><strong>${area}</strong></div>
    <div class="combatants">${side(e.who,0)}<div class="versus">×</div>${side(e.to,1)}</div>
   </div>
   <div class="impact left"></div><div class="impact right"></div>
   <div class="narrative">
    <div role="status" aria-live="polite" aria-atomic="true" class="report"></div>
    <div class="reel"><button data-scene="pause"></button><div aria-hidden="true" class="progress"><i></i></div>
    <button data-scene="advance">Ver resultado</button></div>
   </div>
  </div>`
  find('[data-scene="advance"]').focus({preventScroll:true})
 }
 function update(g,show){
  if(!show){close();return}
  const {event:e,progress:t,stopped,replaying,short}=show,b=e.battle
  if(previous!==e)mount(g,e,replaying)
  const moment=phase(t,b),result=moment==='result'
  root.dataset.phase=moment
  find('.progress i').style.transform='scaleX('+t+')'
  const id=moment+stopped+short
  if(stamp===id)return
  stamp=id
  root.classList.toggle('still',short)
  const pause=find('[data-scene="pause"]')
  pause.innerHTML=stopped?'▶ &nbsp; Continuar':'Ⅱ &nbsp; Pausar'
  pause.setAttribute('aria-label',stopped?'Continuar cena':'Pausar cena')
  find('[data-scene="advance"]').textContent=result?(g.review?'Encerrar cena':'Voltar ao mapa'):'Ver resultado'
  const a=sideName(g,e.who),d=sideName(g,e.to),initial=e.before[e.id],end=e.after[e.id]
  function updateSide(k,role){
   const side=find('.squad-'+role)
   const impact=find(role?'.right':'.left')
   const damage=role?b.def:b.hit
   const showForce=role?t>=replyAt:t>=attackAt
   const active=role?moment==='reply':moment==='attack'
   side.classList.toggle('attacking',active)
   side.querySelector('.force b').textContent=showForce?damage:'–'
   const c=side.querySelector('.counts')
   const score=(start,finish,type)=>icon(type)+start+(result&&start!==finish?'<em>→ '+finish+'</em>':'')
   c.innerHTML=k<0?(result?lossLabel(e,k):'Na praça'):
    score(initial.units[k],end.units[k],'people')+(initial.slots[k]?score(initial.slots[k],end.slots[k],'slot'):'')
   c.setAttribute('aria-label',k<0?c.textContent:(result?end:initial).units[k]+' capangas e '+(result?end:initial).slots[k]+' máquinas')
   const n=role?b.hit:b.def
   const receiving=role?moment==='attack':moment==='reply'
   impact.hidden=!(receiving||moment==='militia'||result)
   impact.classList.toggle('summary',result)
   impact.classList.toggle('blocked',result?lossLabel(e,k)==='Sem perdas':moment!=='militia'&&!n)
   impact.innerHTML=result?`<span>${sideName(g,k)}</span><b>${lossLabel(e,k)}</b>`:
    moment==='militia'?'<b>−'+((role?b.defenderLoss:b.attackerLoss)?.militia??b.mil)+' pela milícia</b>':
    !n?'<b>'+(role&&b.shield?'Escudo':'Sem dano')+'</b>':'<b>'+n+' de dano</b>'
  }
  updateSide(e.who,0);updateSide(e.to,1)
  let title='',sub=''
  if(result){
   title=outcome(g,e)
   const extra=[]
   if(b.shield)extra.push('Agripino bloqueou o ataque')
   if(b.mil)extra.push(b.attackerLoss?'Baixas pela milícia · '+b.attackerLoss.militia+' × '+b.defenderLoss.militia:'Milícia +'+b.mil+' de dano a cada lado')
   if(b.intervention>=0)extra.push('Intervenção de '+sideName(g,b.intervention)+(b.attackerLoss?' · '+b.attackerLoss.influence+' × '+b.defenderLoss.influence:''))
   const points=awards(g,e)
   if(points)extra.push(points)
   sub=extra.join(' · ')||'Nenhum ponto concedido'
  }else if(moment==='ready'){
   title=a+' ataca '+(e.to<0?'a milícia':d)
   sub=b.intervention>=0?'Intervenção de '+sideName(g,b.intervention)+' · +1 de dano para cada lado':
    e.to<0?'Atacar a milícia não rende pontos':initial.mil?'A milícia também está na praça':e.type==='repeat'?'Segundo ataque de Simone':'Os dois lados agem antes da retirada das peças.'
  }else if(moment==='militia'){
   title='A milícia atinge os dois lados'
   sub='Até '+b.mil+' de dano aos capangas sobreviventes de cada grupo'
  }else if(moment==='attack'){
   title=b.shield?'Escudo de '+d:b.hit?a+' causa '+b.hit+' de dano':'Ataque sem dano'
   sub='Dado'+(b.attackRoll.length>1?'s':'')+' de ataque · '+damageLabel(b,false,initial.units[e.who])
  }else{
   title=e.to>=0&&!initial.units[e.to]?'Máquinas sem proteção':b.def?d+' responde com '+b.def+' de dano':'Defesa sem dano'
   sub='Dado'+(b.defenseRoll.length>1?'s':'')+' de defesa · '+damageLabel(b,true,e.to===-1?Infinity:initial.units[e.to])
  }
  find('.report').innerHTML='<strong>'+title+'</strong><span>'+sub+'</span>'
 }
 return {update,close,on,atResult:()=>root.dataset.phase==='result'}
}

