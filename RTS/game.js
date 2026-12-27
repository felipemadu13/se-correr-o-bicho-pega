import {wards,startingHomes} from './map.js'
import {bosses,shops,sets,bonuses,zebra,animals,collections} from './cards.js'
export const ACTIONS=3
export const SLOT_LIMIT=3
export const owner=b=>{
 const i=b.units.findIndex(n=>n>0)
 if(i<0)return -1
 return b.units.some((n,j)=>j!==i&&n+b.slots[j]>0)?-2:i
}
export const slotSpace=b=>Math.max(0,SLOT_LIMIT-sum(b.slots))
export const activeSlots=(b,i)=>b.units[i]>0?Math.min(SLOT_LIMIT,b.slots[i]):0
export const militiaPoints=(g,p)=>p.boss===2?Math.min(2,lands(g,p.id).filter(b=>b.mil&&b.units[p.id]).length):0
export const newColors=(p,cards=p.cards)=>p.boss===7?sets({cards}).filter(color=>!p.paidColors?.includes(color)):[]
// A versão anterior não registrava as cores já premiadas ou a origem das conversões.
export function restoreRules(g){
 if(!(g.rules>=2)){
  for(const p of g.players){
   p.paidColors=p.boss===7?sets(p).slice(0,p.collections||0):[]
   p.conversion=p.cards.includes(22)&&!p.converted
   p.streak=0;p.repeat=false
  }
 }
 if(!(g.rules>=3)){
  delete g.limitMoves;delete g.walked
  for(const p of g.players)delete p.consolation
  if(g.draw)delete g.draw.refusable
  g.rules=3
 }
 if(!g.active&&!g.review&&!g.draw&&!g.finished&&g.players[0].orders===0)endTurn(g)
 return g
}
export const name=p=>bosses[p.boss][0]
export const sum=a=>a.reduce((s,n)=>s+n,0)
export const price=(p,c)=>Math.max(0,shops[c].cost-(p.boss===7?3:0)-p.discount)
export const targets=(b,i)=>b.units.map((n,j)=>j!==i&&(n+b.slots[j])?j:-1).filter(j=>j>=0)
export function game(count=3,boss=0,seed=Date.now(),color=0){
 let g={rules:3,seed:seed>>>0,clock:0,cycle:1,active:0,mode:'tbs',players:[],areas:[],moves:[],fights:[],deck:[],pot:0,log:[],draw:null,last:null,final:false,finished:false,serial:0,effects:[]}
 const list=shuffle(g,bosses.map((_,i)=>i).filter(b=>b!==boss))
 for(let i=0;i<count;i++){
  let team=(color+[0,2,1,3][i])%4
  g.players.push({id:i,team,home:startingHomes(count)[team],boss:i?list.pop():boss,money:8,honor:0,pv:0,cards:[],orders:ACTIONS,extra:false,shield:false,discount:0,free:0,taxi:false,bid:false,ban:false,streak:0,repeat:false,ready:0,paid:0,paidColors:[],conversion:false,stamp:0})
 }
 for(let w of wards)g.areas.push({id:w.id,units:g.players.map(p=>p.home===w.id?3:0),slots:g.players.map(()=>0),mil:false,mark:-1})
 g.stock=shuffle(g,shops.map(s=>s.id));g.market=g.stock.splice(0,3)
 g.deck=shuffle(g,animals.map((_,i)=>i))
 log(g,'A disputa começou. Você controla '+wards[g.players[0].home].name+'.')
 return g
}
function rand(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
function pick(g,a){return a[Math.floor(rand(g)*a.length)]}
function shuffle(g,a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function log(g,t){g.log.unshift({t,at:Math.floor(g.clock),id:++g.serial});g.log.length=Math.min(45,g.log.length)}
function fx(g,id,t,kind=''){g.effects.push({id,t,kind,at:g.clock,num:++g.serial})}
function award(g,p,n){
 p.pv+=n
 if(p.pv>=15&&!p.stamp){p.stamp=++g.serial;g.final=true;log(g,name(p)+' chegou a 15. Última rodada!')}
}
export const forces=(g,i)=>sum(g.areas.map(b=>b.units[i]))+sum(g.moves.map(m=>m.who===i?m.n:0))
export const lands=(g,i)=>g.areas.filter(b=>owner(b)===i)
export const income=(g,p)=>forces(g,p.id)+3*sum(g.areas.map(b=>activeSlots(b,p.id)))+sum(p.cards.map(c=>shops[c].income))+(p.boss===1?3:0)
export const busy=(g,id)=>g.fights.some(f=>f.id===id)
export const freeMove=p=>p.free>0||p.taxi
export const canReturn=(g,p)=>forces(g,p.id)===0&&!lands(g,p.id).length
const board=g=>g.areas.map(b=>({...b,units:[...b.units],slots:[...b.slots]}))
export function order(g,i,type,id,n=1,to=-1){
 const extra={}
 const before=board(g),result=executeOrder(g,i,type,id,n,to,extra),after=board(g)
 if(!result&&(JSON.stringify(before)!==JSON.stringify(after)||type==='attack'||type==='repeat')){
  g.visuals??=[];g.visuals.push({num:++g.serial,type,id,who:i,to,n,before,after,...extra})
  if(g.visuals.length>80)g.visuals.splice(0,g.visuals.length-80)
 }
 // A última ordem entra na fila visual antes dos turnos dos rivais.
 if(!result&&i===0&&g.players[0].orders===0)endTurn(g)
 return result
}
function executeOrder(g,i,type,id,n=1,to=-1,extra){
 let p=g.players[i],b=g.areas[id]
 if(g.draw||g.review||g.finished||!p||!b)return 'Aguarde a partida.'
 if(g.active!==i)return 'Aguarde o seu turno.'
 if(!Number.isInteger(n)||n<1)return 'Escolha uma quantidade válida.'
 if(type==='extra'){
  if(!p.honor||p.extra||p.orders>=3)return 'Use 1 prestígio para recuperar uma ordem por rodada.'
  p.extra=true;p.honor--;p.orders++;p.repeat=false;return
 }
 if(type==='trade'){
  if(p.boss!==6||p.honor<2)return 'Tieta precisa de 2 prestígios.'
  p.honor-=2;award(g,p,1);log(g,'Tieta trocou 2 prestígios por 1 ponto de trilha.');return
 }
 const free=type==='move'&&freeMove(p)||type==='repeat'||type==='convert'
 if(!p.orders&&!free)return 'Sem ações. Encerre seu turno ou use prestígio.'
 const target=g.players[to]
 const canConvert=target&&i!==to&&b.units[i]>0&&b.units[to]>0
 function convert(c){
  const q=Math.min(3,b.units[to])
  b.units[to]-=q;b.units[i]+=q
  if(c===22)p.conversion=false
  log(g,shops[c].name+' • '+name(p)+' converteu '+q+' de '+name(target)+' em '+wards[id].name+'.')
  fx(g,id,'+'+q+' convertidos')
 }
 switch(type){
  case 'convert':
   if(!p.conversion||!canConvert)return 'Selecione um bairro disputado e um grupo rival.'
   convert(22);break
  case 'hire':case 'slot':{
   const men=type==='hire'?n:0,machines=type==='slot'?n:0
   const back=type==='hire'&&id===p.home&&canReturn(g,p)
   if(owner(b)!==i&&!back)return 'Você precisa controlar o bairro com capangas.'
   if(machines>slotSpace(b))return 'O bairro comporta até 3 máquinas.'
   const cost=men*2+machines*5
   if(p.money<cost)return 'Dinheiro insuficiente.'
   p.money-=cost
   b.units[i]+=men;b.slots[i]+=machines
   fx(g,id,[men&&'+'+men+' cap.',machines&&'+'+machines+' máq.'].filter(Boolean).join(' · '));break
  }
  case 'move':{
   if(!wards[id].links.includes(to))return 'Escolha um bairro vizinho.'
   if(n>b.units[i])return 'Capangas disponíveis insuficientes.'
   if(busy(g,id))return 'Confronto em andamento.'
   if(free){if(p.taxi)p.taxi=false;else p.free--}
   b.units[i]-=n
   g.areas[to].units[i]+=n
   fx(g,to,'+'+n+' cap.')
   break
  }
  case 'attack':case 'repeat':{
   if(busy(g,id))return 'Aguarde o confronto terminar.'
   if(!b.units[i])return 'Envie capangas ao bairro primeiro.'
   if(to===-1?!b.mil:!targets(b,i).includes(to))return 'Escolha um rival no bairro.'
   if(type==='repeat'){
    if(to===-1||!p.repeat||p.boss!==3||p.money<5)return 'É preciso um ataque anterior e R$ 5.'
    p.money-=5
   }
   extra.battle=fight(g,{id,i,to});break
  }
  case 'mil':
   if(p.boss!==2||b.mil||p.money<1)return 'A milícia custa R$ 1 e exige um bairro sem milícia.'
   p.money--;b.mil=true;fx(g,id,'Milícia');log(g,'Eurico colocou milícia em '+wards[id].name+'.');break
  case 'influence':
   if(p.boss!==8||b.mark===i)return 'Intervenção indisponível.'
   for(let area of g.areas)if(area.mark===i)area.mark=-1
   b.mark=i;fx(g,id,'Influência');log(g,'Sandra marcou '+wards[id].name+' para intervenção.');break
  case 'buy':case 'acquire':{
   const c=n-1,other=type==='acquire'
   if(other?(!p.bid||!target||i===to||!target.cards.includes(c)):!g.market.includes(c))return 'Negócio indisponível.'
   let cost=other?shops[c].cost:price(p,c)
   if(cost>p.money)return 'Dinheiro insuficiente.'
   if(!other&&(c===3||c===22&&to!==-1)&&!canConvert)return 'Selecione um bairro com seus capangas e os do rival.'
   if(!other&&c===18&&(!target||to===i))return 'Escolha um rival.'
   p.money-=cost
   if(other){
    target.cards.splice(target.cards.indexOf(c),1);target.money+=cost;p.bid--
    if(c===14){p.taxi=target.taxi;target.taxi=false}
   }else{
    p.discount=0
    let j=g.market.indexOf(c)
    if(g.stock.length)g.market[j]=g.stock.pop();else g.market.splice(j,1)
    if(c===22)p.conversion=true
    if(c===3||c===22&&canConvert)convert(c)
    if(c===12)p.shield=true
    if(c===15)p.honor+=3
    if(c===16)p.honor++
    if(c===17)p.free++
    if(c===18){target.ban=true;log(g,name(target)+' ficou fora do próximo sorteio por causa do Gonçalves Petshop.')}
    if(c===19)p.discount=5
    if(c===20||c===26)p.bid++
    if(c===23)for(let r of g.players.filter(r=>r!==p)){
     if(r.money>=5){r.money-=5;p.money+=5;log(g,name(r)+' pagou R$ 5 a '+name(p)+'.')}
     else {
      let lost=0
      for(let k=0;k<2;k++){let a=g.areas.find(a=>a.units[r.id]);if(a){a.units[r.id]--;lost++}}
      log(g,name(r)+' perdeu '+lost+' capangas na cobrança.')
     }
    }
   }
   if(c===14&&!other)p.taxi=true
   p.cards.push(c)
   if(p.boss===1)award(g,p,1)
   for(const color of newColors(p)){
    p.paidColors.push(color);award(g,p,5)
    log(g,'Ceará completou a rede '+collections[color]+' pela primeira vez. +5 na trilha.')
   }
   log(g,name(p)+' comprou '+shops[c].name+' por R$ '+cost+'.'+(other&&!shops[c].recurring?'':(' '+shops[c].effect)))
   break
  }
  default:return 'Ordem indisponível.'
 }
 if(p.boss===3)p.repeat=type==='attack'&&to!==-1
 if(!free)p.orders--
}
function fight(g,{id,i,to:j}){
 let a=g.players[i],d=g.players[j],b=g.areas[id],u=b.units,s=b.slots
 if(!u[i]||(d?!u[j]&&!s[j]:!b.mil)){log(g,'Confronto cancelado em '+wards[id].name+'.');return}
 // Registrar as rolagens na ordem original. A cena e as reprises nunca lançam os dados.
 const prior=g.players.map(p=>[p.pv,p.honor])
 const die=()=>Math.floor(rand(g)*3)
 const attackRoll=[die()],extra=a.cards.includes(13)?1:0
 if(a.boss===4)attackRoll.push(die())
 const defenseRoll=d&&!u[j]?[]:[die()]
 if(d?.boss===5&&u[j])defenseRoll.push(die())
 let hit=Math.min(u[i],sum(attackRoll)+extra)
 let def=d?Math.min(u[j],sum(defenseRoll)):defenseRoll[0]
 const shield=!!d?.shield
 const marked=g.players[b.mark]
 const intr=d&&u[j]&&marked?.boss===8&&b.mark!==i&&
   (g.players.length===2?b.mark===j:b.mark!==j)?marked:null
 const mil=d&&b.mil?die():0
 if(intr)b.mark=-1
 if(shield){hit=0;d.shield=false;log(g,'Agripino Têxtil protegeu '+name(d)+'.')}
 // Os dois golpes usam o efetivo anterior. Efeitos externos só atingem capangas sobreviventes.
 function damage(k,amount,intervention){
  const men=Math.min(u[k],amount),machines=Math.min(s[k],amount-men)
  u[k]-=men;s[k]-=machines
  const influence=Math.min(u[k],Number(intervention)),militia=Math.min(u[k]-influence,mil)
  u[k]-=influence+militia
  return {men,machines,influence,militia}
 }
 const attackerLoss=damage(i,def,!!intr)
 const defenderLoss=d?damage(j,hit,!!intr&&!shield):null
 if(!d&&hit)b.mil=false
 if(d){
  const direct=defenderLoss.men+defenderLoss.machines
  const lastMan=defenderLoss.men>0&&!defenderLoss.militia&&!defenderLoss.influence&&!u[j]
  const cleared=direct>0&&!defenderLoss.militia&&!defenderLoss.influence&&!targets(b,i).length
  if(hit>def){award(g,a,1+(a.boss===3&&a.streak?2:0));a.streak++}else a.streak=0
  if(cleared)award(g,a,2)
  if(a.boss===4&&direct>=4)award(g,a,3)
  if(d.boss===5&&!direct&&!defenderLoss.militia&&!defenderLoss.influence)award(g,d,1)
  if(a.boss===6&&lastMan&&!u.some((n,k)=>k!==i&&n))a.honor++
  if(intr&&!u[i]&&!u[j])award(g,intr,3)
 }else a.streak=0
 let result=name(a)+' '+hit+' × '+def+' '+(d?name(d):'Milícia')
 log(g,wards[id].name+' · '+result+(mil?' · Milícia −'+mil:''))
 const logId=g.serial
 fx(g,id,hit+' × '+def,'fight')
 return {logId,hit,def,mil,shield,attackerLoss,defenderLoss,attackRoll,defenseRoll,extra,intervention:intr?.id??-1,
  points:g.players.map((p,k)=>p.pv-prior[k][0]),honor:g.players.map((p,k)=>p.honor-prior[k][1])}
}

function payday(g){
 // Contabilizar o mesmo tabuleiro para todos antes de devolver as reservas.
 for(let p of g.players){
  p.paid=income(g,p);p.money+=p.paid
  p.paidBusiness={cash:sum(p.cards.map(c=>shops[c].income)),prestige:sum(p.cards.map(c=>shops[c].prestige))}
  p.honor+=p.paidBusiness.prestige
  p.paidMilitia=militiaPoints(g,p)
  if(p.paidMilitia){
   award(g,p,p.paidMilitia)
   log(g,'Eurico recebeu '+p.paidMilitia+(p.paidMilitia===1?' ponto':' pontos')+' de milícia.')
  }
 }
 for(let p of g.players){
  if(!forces(g,p.id)){
   const base=lands(g,p.id)[0]||g.areas[p.home]
   base.units[p.id]=1
   log(g,name(p)+' recebeu um capanga de reserva em '+wards[base.id].name+'.')
  }
  p.extra=false;p.taxi=p.cards.includes(14)
 }
 const business=g.players[0].paidBusiness
 log(g,'Renda • Você recebeu R$ '+g.players[0].paid+', incluindo R$ '+business.cash+' das empresas e mais '+business.prestige+' de prestígio.')
 let bets=g.players.map(p=>p.ban||!p.money?0:p.id?pick(g,[1,2,5].filter(n=>n<=p.money)):-1)
 const excluded=g.players[0].ban
 g.players.forEach(p=>p.ban=false)
 g.draw={bets,excluded,step:'note',order:[],guesses:g.players.map(()=>-1),cards:[],}
 if(bets[0]===0)stake(g,0)
}
export function stake(g,n){
 const b=g.draw
 if(b?.step!=='note'||![0,1,2,5].includes(n)||n>g.players[0].money||(n&&b.bets[0]===0))return
 b.bets[0]=n
 b.order=g.players.filter(p=>b.bets[p.id]>0).sort((a,b)=>a.pv-b.pv||a.id-b.id).map(p=>p.id)
 if(b.order.length<2){
  b.step='result';b.msg='Menos de dois participantes. Ninguém paga.'
  return
 }
 for(let i of b.order){g.players[i].money-=b.bets[i];g.pot+=b.bets[i]}
 if(g.deck.length<b.order.length)g.deck=shuffle(g,animals.map((_,i)=>i))
 b.step='guess';guess(g)
}
export function options(b){return Array.from({length:b.order.length+1},(_,i)=>i).filter(i=>!b.guesses.includes(i))}
// Probabilidade condicional sem reposição. Só a pista do Nelsinho usa a posição de uma bola.
export function odds(g,actor=0){
 const b=g.draw,peek=g.players[actor].boss===0&&b.order.includes(actor)
 const pool=g.deck.slice(Number(peek)),z=pool.filter(zebra).length,k=b.order.length-Number(peek)
 function choose(a,r){
  if(r<0||r>a)return 0
  let n=1
  for(let i=1;i<=r;i++)n=n*(a+1-i)/i
  return n
 }
 return Array.from({length:b.order.length+1},(_,i)=>{
  const hits=i-Number(peek&&zebra(g.deck[0]))
  return choose(z,hits)*choose(pool.length-z,k-hits)/choose(pool.length,k)
 })
}
export const zebraWinner=b=>b.cards.length?b.guesses.indexOf(b.cards.filter(zebra).length):-1
export function guess(g,n){
 const b=g.draw
 if(b?.step!=='guess')return
 for(let i of b.order){
  if(b.guesses[i]>=0)continue
  let opts=options(b)
  if(i===0){if(!opts.includes(n))return;b.guesses[i]=n}
  else{
   const chances=odds(g,i)
   b.guesses[i]=opts.sort((a,c)=>chances[c]-chances[a])[0]
  }
 }
 b.cards=g.deck.splice(0,b.order.length)
 b.bank=g.pot
 let z=b.cards.filter(zebra).length,p=g.players[zebraWinner(b)]
 if(p){
  let prize=g.pot+b.bets[p.id];b.prize=prize;p.money+=prize;g.pot=0
  if(p.boss===0)award(g,p,3)
  b.msg=name(p)+' acertou e ganhou R$ '+prize+'!'
 }else b.msg='Ninguém acertou. R$ '+g.pot+' acumulados.'
 b.msg=z+(z===1?' zebra. ':' zebras. ')+b.msg
 log(g,b.msg);b.step='result'
}
export function advance(g){
 if(g.draw?.step!=='result')return
 g.last=g.draw;g.draw=null
 if(g.final){g.finished=true;return}
 g.cycle++;startTurn(g,0)
}
export function scores(g){
 let ranks=g.players.map(p=>({money:p.money,land:lands(g,p.id).length}))
 let bonus=(i,k)=>{let rank=ranks.filter(a=>a[k]>ranks[i][k]).length;return rank<ranks.length-1?15-5*rank:0}
 return g.players.map(p=>{
  let parts=[p.pv,bonus(p.id,'money'),2*p.honor,sum(p.cards.map(c=>shops[c].pv)),sum(sets(p).map(c=>bonuses[c])),bonus(p.id,'land')]
  return {p,parts,total:sum(parts)}
 }).sort((a,b)=>b.total-a.total||b.p.pv-a.p.pv||a.p.stamp-b.p.stamp)
}
export function winners(g){
 const list=scores(g),top=list[0]
 return list.filter(s=>s.total===top.total&&s.p.pv===top.p.pv&&s.p.stamp===top.p.stamp).map(s=>s.p)
}
function tradeHelps(g,p){
 if(p.boss!==6||p.honor<2)return false
 const needed=Math.max(1,15-p.pv)
 if(needed*2>p.honor)return false
 const projected={...g,players:g.players.map(q=>q===p?{...q,honor:q.honor-needed*2,pv:q.pv+needed,stamp:q.stamp||g.serial+1}:q)}
 return winners(projected).some(q=>q.id===p.id)&&(!g.final||!winners(g).includes(p))
}
function cpu(g,p){
 const i=p.id,run=(type,id=0,n=1,t=-1)=>!order(g,i,type,id,n,t)
 if(tradeHelps(g,p)){run('trade');return}
 if(p.orders===1&&p.honor&&!p.extra&&!p.repeat)run('extra')
 let owned=lands(g,i),occupied=g.areas.filter(b=>b.units[i])
 if(p.orders&&canReturn(g,p)&&p.money>=2){run('hire',p.home,Math.min(4,Math.floor(p.money/2)));return}
 let war=occupied.filter(b=>targets(b,i).length&&!busy(g,b.id))
 if(p.conversion){
  for(const b of war){
   const enemy=targets(b,i).find(j=>b.units[j])
   if(enemy!=null&&run('convert',b.id,1,enemy))return
  }
 }
 if(!p.orders)return
 if(p.boss===8&&p.orders>=2&&!g.areas.some(b=>b.mark===i)){
  const place=g.players.length===2?war.find(b=>b.units.some((n,k)=>k!==i&&n)):
    g.areas.find(b=>b.units.filter((n,k)=>k!==i&&n).length>1)
  if(place&&run('influence',place.id))return
 }
 if(war.length&&(p.orders||p.repeat&&p.money>=5)){
  let b=pick(g,war)
  if(run(p.repeat&&p.money>=5?'repeat':'attack',b.id,1,pick(g,targets(b,i))))return
 }
 if(p.boss===2&&p.money&&militiaPoints(g,p)<2&&owned.some(b=>!b.mil)&&rand(g)<.55){
  if(run('mil',owned.find(b=>!b.mil).id))return
 }
 const eurico=g.players.find(q=>q.boss===2&&q!==p)
 if(eurico&&p.orders){
  const mil=occupied.find(b=>b.mil&&b.units[i]>1)
  if(mil&&run('attack',mil.id,1,-1))return
 }
 if(p.bid)for(let q of g.players)if(q!==p&&q.cards.length&&run('acquire',0,q.cards[0]+1,q.id))return
 if(p.money>5&&rand(g)<(p.boss===1||p.boss===7?.7:.28)){
  for(let c of shuffle(g,[...g.market])){
   const b=war.find(b=>targets(b,i).some(j=>b.units[j]))
   const to=[3,22].includes(c)?(b?targets(b,i).find(j=>b.units[j]):-1):(i+1)%g.players.length
   if(run('buy',b?.id||0,c+1,to))return
  }
 }
 if(p.orders&&owned.length&&p.money>=2&&(forces(g,i)<5||rand(g)<.26)){
  let b=pick(g,owned)
  if(p.money>9&&slotSpace(b)&&rand(g)<.22)run('slot',b.id)
  else run('hire',b.id,Math.min(5,Math.floor(p.money/2)))
  return
 }
 let choices=[]
 for(let b of occupied)for(let to of wards[b.id].links){
  let k=owner(g.areas[to]),m=g.areas[to].units[i]
  if(busy(g,b.id))continue
  let priority=(k!==i&&k!==-1?6:k===-1?3:0)+Math.min(4,b.units[i])-Math.min(3,m)+rand(g)*3
  if(eurico&&k===eurico.id&&g.areas[to].mil)priority+=5
  choices.push({b,to,priority})
 }
 let c=choices.sort((a,b)=>b.priority-a.priority)[0]
 if(c)run('move',c.b.id,Math.max(1,c.b.units[i]-1),c.to)
}
// A passagem de tempo nunca altera o estado de uma partida por turnos.
export function tick(g,dt){}
function startTurn(g,i){
 g.active=i
 const p=g.players[i]
 g.effects=[]
 p.orders=ACTIONS;p.extra=false;p.repeat=false;p.streak=0;p.ready=0
 if(p.money<2&&canReturn(g,p))p.money=2
 log(g,'Rodada '+g.cycle+' — Turno de '+name(p)+'.')
}
export function endTurn(g,i=0){
 if(g.finished||g.draw||g.review)return 'Conclua a etapa atual antes de encerrar o turno.'
 if(i!==g.active)return 'Aguarde o seu turno.'
 const since=g.serial
 g.players[i].repeat=false;g.players[i].streak=0
 log(g,name(g.players[i])+' encerrou o turno.')
 g.clock++
 // Cada rival recebe suas ações e conclui sua vez antes do próximo.
 for(let next=i+1;next<g.players.length;next++){
  startTurn(g,next)
  const p=g.players[next]
  for(let attempt=0;attempt<12;attempt++){
   const before=g.serial+g.players.reduce((n,q)=>n+q.money+q.honor+q.pv,0)
   const actions=p.orders
   cpu(g,p)
   if(!p.orders)break
   if(p.orders===actions&&before===g.serial+g.players.reduce((n,q)=>n+q.money+q.honor+q.pv,0))break
  }
  p.repeat=false;p.streak=0
  log(g,name(p)+' encerrou o turno.');g.clock++
 }
 g.review={since,logs:g.log.filter(l=>l.id>since).reverse()}
}
export function completeReview(g){
 if(!g.review)return
 g.review=null
 payday(g)
}
