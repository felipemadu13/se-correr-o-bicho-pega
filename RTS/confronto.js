import {owner,name} from './game.js'

export const attackAt=.31,replyAt=.468,militiaAt=.571,resultAt=.681
export function phase(t,b){
 if(t>=resultAt)return 'result'
 if(t>=militiaAt&&b.mil)return 'militia'
 if(t>=replyAt)return 'reply'
 if(t>=attackAt)return 'attack'
 return 'ready'
}
export function losses(e,who){
 const a=e.before[e.id],b=e.after[e.id]
 return who===-1?{units:Number(a.mil)-Number(b.mil),slots:0}:
  {units:a.units[who]-b.units[who],slots:a.slots[who]-b.slots[who]}
}
export function sideName(g,k){return k===-1?'Milícia':name(g.players[k])}
const counted=(n,s)=>n+' '+s+(n===1?'':'s')
export function lossLabel(e,k){
 const {units,slots}=losses(e,k)
 if(k===-1)return units?'Desmobilizada':'Permanece'
 const list=[]
 if(units)list.push('−'+counted(units,'capanga'))
 if(slots)list.push('−'+counted(slots,'máquina'))
 return list.join(' · ')||'Sem perdas'
}
export function awards(g,e){
 const {points,honor}=e.battle
 return g.players.flatMap((p,k)=>{
  const parts=[]
  if(points[k])parts.push('+'+counted(points[k],'ponto'))
  if(honor[k])parts.push('+'+honor[k]+' de prestígio')
  return parts.length?[name(p)+' '+parts.join(' e ')]:[]
 }).join(' · ')
}
export function outcome(g,e){
 const old=owner(e.before[e.id]),now=owner(e.after[e.id])
 if(now===-2)return 'Bairro ainda em disputa'
 if(now===-1)return 'Bairro sem controle'
 if(now===old)return sideName(g,now)+' mantém o controle'
 return sideName(g,now)+' controla o bairro'
}
export function detail(g,e){
 const b=e.battle
 const list=[e.who,e.to].map(k=>sideName(g,k)+' · '+lossLabel(e,k))
 if(b.shield)list.push('Agripino Têxtil bloqueou o ataque')
 if(b.intervention>=0)list.push('Intervenção de '+sideName(g,b.intervention))
 if(b.attackerLoss){
  const losses=[b.attackerLoss,b.defenderLoss]
  const source=fn=>losses.map(l=>l?fn(l):'–').join(' / ')
  list.push('Baixas diretas (atacante / defesa) '+source(l=>l.men+l.machines))
  if(b.intervention>=0)list.push('Intervenção '+source(l=>l.influence))
  if(b.mil)list.push('Milícia '+source(l=>l.militia))
 }
 if(b.extra)list.push('Cunha Metalúrgica (+1 no ataque)')
 list.push(outcome(g,e),awards(g,e))
 return list.filter(Boolean).join(' / ')
}
export function damageLabel(b,defending,limit){
 const rolls=defending?b.defenseRoll:b.attackRoll
 const extra=defending?0:b.extra
 const sum=rolls.reduce((a,v)=>a+v,extra)
 const terms=[rolls.length?rolls.join(' + '):'Sem capangas']
 if(extra)terms.push('+1 da Cunha')
 if(sum>limit)terms.push('limite de '+limit)
 if(b.intervention>=0&&!b.attackerLoss)terms.push('+1 da intervenção')
 if(!defending&&b.shield)terms.push('bloqueado pela Agripino')
 return terms.join(' · ')
}

