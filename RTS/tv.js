import {animals,zebra} from './cards.js'
import {name,zebraWinner} from './game.js'
import {globo} from './globo.js'

const numero=n=>String(n+1).padStart(2,'0')
const moeda=n=>'R$ '+n
const bolas=n=>n+(n===1?' bola':' bolas')
const zebras=n=>n+(n===1?' zebra':' zebras')
const tipo=n=>zebra(n)?'Zebra':'Lisa'
const cor=n=>zebra(n)?'zebra':n%2?'red':'mint'
const firstRevealed=g=>g.players[0].boss===0&&g.draw.order.includes(0)

// Resultado e crédito são gravados uma vez, antes da transmissão. Recarregar, silenciar
// e pular a animação nunca retiram mais bolas, nem pagam o prêmio pela segunda vez.
export function transmissao({btn,icon,music}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const root=document.createElement('div')
 root.id='studio';root.hidden=true
 root.innerHTML=`<section class="broadcast" role="dialog" aria-modal="true" aria-label="Deu zebra?">
  <div class="tvtop"><b><i class="tvlogo">87</i> TV LAGOA</b><span id="round"></span><div id="onair"></div></div>
  <div class="program">
   <div class="studio-set">
    <div class="arch"></div><div id="drum"></div>
    <div id="rack" aria-live="polite"></div>
   </div>
   <div class="tvdata" id="tvdata"></div>
  </div>
 </section>`
 document.body.append(root)
 let model,active=null,showing=false,shown=0,at=0,prev=0,signature='',muted=false
 const get=s=>root.querySelector('#'+s)
 function rolling(){return showing}
 function finish(){
  if(!showing)return
  shown=active.cards.length;showing=false;music.stopRoll()
  if(zebraWinner(active)===0)music.fx('stripe')
  else music.fx('settle')
 }
 function show(g,animate=false){
  if(active===g.draw)return
  active=g.draw;shown=active.cards.length;showing=false;signature=''
  if(animate&&shown&&!reduced.matches){
   // A primeira bola do Nelsinho já está no placar. Comece o giro na próxima.
   shown=Number(firstRevealed(g));showing=true;at=shown*830;prev=0;music.fx('roll')
  }
 }
 // O mesmo objeto de sorteio atravessa as fases. Só a passagem para o resultado inicia a animação.
 function reveal(g){
  if(g.draw.step!=='result')return
  active=null;show(g,true)
  if(!showing&&zebraWinner(g.draw)===0)music.fx('stripe')
 }
 function step(g,t){
  if(!showing)return false
  at+=prev?Math.min(175,t-prev):0;prev=t
  if(reduced.matches||at>=1100+active.cards.length*830){finish();return true}
  if(shown<active.cards.length&&at>=940+shown*830){
   const n=active.cards[shown++]
   music.fx(zebra(n)?'stripe':'ball',{pan:(shown-1-(active.cards.length-1)/2)*.28})
   return true
  }
  return false
 }
 function rack(ids,count){
  if(!count)return ''
  return Array.from({length:count},(_,i)=>{
   const n=ids[i]
   return n==null?`<div class="empty"><i>?</i><small>${i+1}ª bola</small></div>`:
    `<div class="orb ${cor(n)}"><i><span>${numero(n)}</span></i><b>${animals[n]}</b><small>${tipo(n)}</small></div>`
  }).join('')
 }
 function painel(g){
  const b=g.draw,p=g.players[0],note=b.step==='note',guess=b.step==='guess',result=b.step==='result'
  const win=zebraWinner(b),count=b.order.length,hits=b.cards.slice(0,shown).filter(zebra).length
  const bank=b.bank??(win>=0?(b.prize??Number(b.msg?.match(/R\$ (\d+)/)?.[1]||b.bets[win]))-b.bets[win]:g.pot),pot=moeda(bank)
  const score=`<div class="tvstats"><div><small>${note?'Seu caixa':'Banca'}</small><strong>${moeda(note?p.money:bank)}</strong></div>
    <div><small>${note?'Renda recebida':guess?'Seu prêmio':'Seu palpite'}</small><strong>${note?'+ '+moeda(p.paid):guess?moeda(bank+b.bets[0]):b.guesses[0]<0?'Fora':b.guesses[0]}</strong></div>
    <div><small>${note?'Acumulado':guess?'No globo':'Zebras'}</small><strong>${note?pot:guess?g.deck.length-shown:hits}</strong></div></div>`
  const title='<h2>DEU <span>ZEBRA?</span></h2>'
  const payout=p.paidBusiness
  const detail=payout&&(payout.cash||payout.prestige)?`<div class="business-tax">Das suas empresas • + R$ ${payout.cash} e +${payout.prestige} de prestígio</div>`:''
  if(note)return title+score+detail+(p.paidMilitia?'<div class="business-tax">Milícia · +'+p.paidMilitia+' na trilha</div>':'')+`<h3>Quanto vai apostar?</h3>
   <p>Acerte quantas bolas listradas vão sair. Você leva a banca e um bônus igual à sua aposta.</p>
   <div class="stakes">${[1,2,5].map(n=>btn('bet:'+n,moeda(n),'primary','',p.money<n)).join('')}</div>
   ${btn('bet:0','Passar nesta rodada','tvskip')}
   <div class="fine">Dinheiro fictício • Uma bola por participante</div>`
  if(guess){
   const picks=b.order.filter(j=>b.guesses[j]>=0).map(j=>name(g.players[j])+' escolheu '+b.guesses[j])
   return title+score+`<h3>Quantas zebras em ${bolas(count)}?</h3>
    <p>${shown?'Inclua a bola revelada no seu palpite. ':''}Cada família escolhe um número diferente.</p>
    <div class="predictions">${Array.from({length:count+1},(_,i)=>{
     const taken=b.guesses.indexOf(i)
     return btn('guess:'+i,`<b>${i}</b>`,'forecast',zebras(i)+(taken>=0?' · '+name(g.players[taken]):''),taken>=0)
    }).join('')}</div>
    ${picks.length?'<div class="fine">'+picks.join(' • ')+'</div>':''}`
  }
  const next=btn('advance',(g.final?'Ver placar final':'Voltar à cidade')+' '+icon('right'),'primary wide')
  if(result&&!b.cards.length)return title+'<h3>Sorteio cancelado</h3><p>'+(b.excluded?'O Gonçalves Petshop deixou você fora desta rodada. ':'')+b.msg+'</p>'+next
  const players=b.order.map(j=>{
   const hit=!showing&&j===win,eliminated=showing&&(b.guesses[j]<hits||b.guesses[j]>hits+count-shown)
   return `<div class="entry ${hit?'won':eliminated?'eliminated':''}"><i class="flag f${g.players[j].team}"></i><b>${j===0?'Você':name(g.players[j])}</b><span>${moeda(b.bets[j])}</span><strong>${zebras(b.guesses[j])}</strong></div>`
  }).join('')
  const status=b.excluded?'<p class="blocked">O Gonçalves Petshop deixou você fora deste sorteio.</p>':''
  const resultTitle=win===0?'Você acertou!':win<0?'Acumulou!':name(g.players[win])+' acertou!'
  return `<h2 class="result-title">${showing?'GIRA O <span>GLOBO!</span>':resultTitle}</h2>`+score+status+
    `<div aria-live="polite" class="reveal-msg">${showing?
     (shown?animals[b.cards[shown-1]]+' · '+tipo(b.cards[shown-1]):'Misturando as bolas…'):
     win<0?pot+' para a próxima rodada':('Prêmio de '+moeda(b.prize??bank+b.bets[win])+(win===0&&p.boss===0?' • +3 pontos':''))}</div>
     <div class="entries">${players}</div>`+(showing?btn('skip','Pular animação '+icon('right'),'wide tvskip'):next)
 }
 function sync(g,sound){
  if(!g?.draw){
   if(active){active=null;root.hidden=true;showing=false;music.stopRoll()}
   return
  }
  show(g)
  const b=g.draw
  if(b.step==='guess')shown=Number(firstRevealed(g))
  const key=[b.step,shown,showing].join('/')
  if(root.hidden){
   root.hidden=false
   if(!model)try{model=globo()}catch(err){console.warn('Estúdio em modo simples',err)}
  }
  if(muted===sound||!get('onair').childElementCount){
   muted=!sound
   get('onair').innerHTML='<span>● AO VIVO</span>'+btn('sound',icon(sound?'sound':'mute'),'square',sound?'Desligar som':'Ligar som')
  }
  if(key===signature)return
  const changePhase=signature.split('/')[0]!==b.step
  signature=key
  get('round').textContent='Rodada '+g.cycle
  const rackNode=get('rack')
  if(b.step==='note'||(b.step==='result'&&!b.cards.length)){
   rackNode.innerHTML='<div class="legend"><i class="sample"></i> Lisa <i class="sample zebra"></i> Zebra</div>'
  }else{
   const temp=document.createElement('div')
   // Apenas espiamos o globo. A retirada e o pagamento continuam a cargo de guess().
   const ids=b.step==='guess'?g.deck:b.cards
   temp.innerHTML=rack(ids.slice(0,shown),b.order.length)
   while(rackNode.childElementCount>temp.childElementCount)rackNode.lastElementChild.remove()
   for(const [i,child] of [...temp.children].entries()){
    const old=rackNode.children[i]
    if(!old)rackNode.append(child)
    else if(old.outerHTML!==child.outerHTML)old.replaceWith(child)
   }
  }
  const panel=get('tvdata'),focused=panel.contains(document.activeElement)
  panel.innerHTML=painel(g)
  if(focused||changePhase||(!showing&&b.step==='result'))panel.querySelector('button:enabled')?.focus({preventScroll:true})
  root.classList.toggle('winning',!showing&&b.step==='result'&&zebraWinner(b)===0)
 }
 return {sync,reveal,step,rolling,skip:finish,frame:(g,t)=>model?.frame(get('drum'),g,shown,showing,reduced.matches,t,(at-940-shown*830+570)/570)}
}
