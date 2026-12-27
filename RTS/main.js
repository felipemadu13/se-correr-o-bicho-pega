import {relato,historico} from './relato.js'
import {galeria,movimentos,retrato as portrait} from './retratos.js'
import {transmissao} from './tv.js'
import {city} from './city.js'
import {musicScene} from './music.js'
import {wards,colors,startingHomes} from './map.js'
import {shops,bosses,sets,collections,bonuses,benefit} from './cards.js'
import {game,endTurn,completeReview,order,owner,forces,income,targets,lands,name,canReturn,freeMove,price,scores,stake,guess,advance,busy,winners,restoreRules,newColors,slotSpace,activeSlots,militiaPoints} from './game.js'

const $=s=>document.getElementById(s)
const icons={
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5L20 20M4 20l1.5-1.5M18.5 5.5L20 4',
 music:'M9 17V5l12-2v12M9 8l12-2M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 15a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
 play:'M7 4l12 8-12 8z',pause:'M8 5v14M16 5v14',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',
 info:'M9 9a3 3 0 1 1 4 3q-1 1-1 3M12 18v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',
 clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 score:'M4 20v-6h4v6zM10 20V4h4v16zM16 20V9h4v11z',
 plus:'M4 12h16M12 4v16',minus:'M5 12h14',reset:'M3 9V4m0 5h5M4 8a9 9 0 1 1-1 7',
 people:'M14 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 20q0-5 7-5t7 5M17 6q6 3 0 6M19 15q3 1 3 5',
 move:'M4 20L19 5M7 5h12v12',aim:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v5M12 17v5M2 12h5M17 12h5',
 store:'M4 10v11h16V10M2 10l2-6h16l2 6q-2 4-5 1-2 3-5 0-3 3-5 0-3 3-5-1M9 21v-6h6v6',
 slot:'M4 4h14v16H4zM4 9h14M4 15h14M9 10v4M13 10v4M18 17h3V7',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',list:'M4 6h16M4 12h16M4 18h16'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const btn=(id,t,c='',hint='',dis=false)=>`<button data-do="${id}" class="${c}" ${hint?'title="'+hint+'" aria-label="'+hint+'"':''} ${dis?'disabled':''}>${t}</button>`
const ib=(id,k,t,c='square')=>btn(id,icon(k),c,t)
const money=n=>'R$ '+n
const mountPortraits=galeria(),battle=relato(icon)
let preview=0,rosterScroll=0
function roster(){
 const cards=bosses.map(([n,t],j)=>`<div class="candidate">
  ${btn('pick:'+j,portrait(j)+'<span class="ability"><b>'+n+'</b><span>'+t+'</span></span>','select-boss'+(boss===j?' active':''))}
  ${btn('preview:'+j,icon('reset')+'3D','inspect','Ver modelo 3D de '+n)}
 </div>`).join('')
 return dialog('Escolha seu bicheiro','<div class="roster">'+cards+'</div>',true,true)
}
function profile(j,player){
 const [n,ability]=bosses[j]
 const countLabel=(n,unit)=>n+' '+unit+(n===1?'':'s')
 const info=player?`<p class="summary">${countLabel(forces(g,0),'capanga')} · ${countLabel(lands(g,0).length,'bairro')} · ${player.honor} de prestígio</p>${btn('base','Ir para a base','wide')}`:
  btn('pick:'+j,'Escolher '+n,'primary wide')+btn('pick',icon('left')+'Voltar aos 9','link wide')
 return dialog(n,`<div class="bio">
  <div class="showcase cor-${j}">
   <canvas data-modelo="${j}" width="640" height="640" tabindex="0" aria-label="Modelo 3D de ${n}. Arraste ou use as setas para girar. Home restaura o ângulo inicial."></canvas>
   <span data-status role="status">Preparando modelo 3D…</span>
   <div class="turntable">
    <button data-giro="-1" aria-label="Girar à esquerda">${icon('left')}</button>
    <button data-zoom>Ver rosto</button>
    <button data-giro="1" aria-label="Girar à direita">${icon('right')}</button>
   </div>
  </div>
  <div class="sheet"><h3>Habilidade</h3><p>${ability}</p>
   <section class="motion" aria-label="Animações">
    <div class="motion-top"><h3>Movimentos</h3><button data-pause>Pausar</button><button data-replay title="Repetir movimento" aria-label="Repetir movimento">${icon('reset')}</button></div>
    <div class="clips">${movimentos.map((m,k)=>`<button data-clip="${k}">${m}</button>`).join('')}</div>
   </section>
   ${info}</div>
 </div>`)
}
let g=game(4),menu=true,modal='',sel=0,count=4,boss=0,team=0,qty=1,mode='',target=-1,hover=-1,sound=true,scene
let purchase=null
let save=null,noticeTimer,lastSave=0
const key='lagoa1987.tbs1'
try{save=JSON.parse(localStorage.getItem(key));if(!save?.players)save=null}catch{}
function persist(){
 if(menu)return
 save=g.finished?null:structuredClone(g)
 try{if(save)localStorage.setItem(key,JSON.stringify(save));else localStorage.removeItem(key)}catch{}
}
function note(t){$('notice').textContent=t;$('notice').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').className='',2600)}
function set(dom,txt){if(dom._html!==txt){dom.innerHTML=txt;dom._html=txt;if(dom===$('hud')||dom===$('popup'))mountPortraits(dom)}}
const audioBtn=()=>ib('sound',sound?'sound':'mute',sound?'Desligar som':'Ligar som')
const music=window.lagoaMusic
window.addEventListener('lagoa-audio-error',()=>note('Não foi possível reproduzir o áudio.'))
sound=music.config.sound
const tv=transmissao({btn,icon,music})
function mixer(){
 return '<div class="mixer">'+[['music','Trilha'],['effects','Efeitos']].map(([key,label])=>
  `<label>${label}<input type="range" data-volume="${key}" min="0" max="100" value="${music.config[key]}"><output>${music.config[key]}%</output></label>`).join('')+'</div>'
}
document.addEventListener('input',ev=>{
 const el=ev.target,bus=el.dataset.volume
 if(!bus)return
 music.setVolume(bus,+el.value)
 el.nextElementSibling.textContent=el.value+'%'
})
document.addEventListener('change',ev=>{if(ev.target.dataset.volume==='effects')music.fx('ball')})
function musicBtn(wide=false){
 const label=music.playing()?'Pausar trilha':'Ouvir trilha'
 return btn('music',icon('music')+'<span>'+label+'</span>','song-button'+(wide?' wide':'')+(music.playing()?' gold':''),label+' • '+music.title())
}
let night=false
const lightingKey='lagoa1987.noite'
try{night=localStorage.getItem(lightingKey)==='1'}catch{}
const lightBtn=()=>ib('lighting',night?'sun':'moon',night?'Ver de dia':'Ver à noite')
const helpBtn=()=>ib('help','info','Como jogar')
const tag=p=>`<i class="flag f${p.team}"></i>`
const flagNames=['Amarelo','Vermelho','Preto','Branco']
function home(){
 return `<div class="tools">${lightBtn()}${musicBtn()}${audioBtn()}${helpBtn()}</div>
 ${music.waiting()&&music.config.enabled&&music.config.music?'<div class="audio-hint">Toque na tela ou pressione Enter para ouvir</div>':''}
 <section class="cover"><div class="front">
 <div class="stamp">LAGOA DE MAIO • 1987</div>
 <h1>SE CORRER<span>O BICHO</span>PEGA</h1>
 <div class="selectline"><h3>Seu bicheiro</h3>${btn('pick','Ver os 9 '+icon('right'),'link')}</div>
 <div class="chosen">${btn('pick',portrait(boss),'portrait','Escolher bicheiro')}<div><strong>${bosses[boss][0]}</strong><p>${bosses[boss][1]}</p></div></div>
 <div class="options"><div><h3>Famílias</h3>${[2,3,4].map(k=>btn('count:'+k,k,'num '+(count===k?'on':''),k+' famílias')).join('')}</div>
 <div><h3>Sua cor</h3>${colors.map((c,k)=>btn('team:'+k,'<i class="flag f'+k+'"></i>','swatch '+(team===k?'picked':''),flagNames[k])).join('')}</div></div>
  <div class="start-base">Base · <b>${wards[startingHomes(count)[team]].name}</b></div>
 ${save?btn('continue',icon('play')+'Continuar partida','primary wide')+btn('start','Nova partida','link wide'):btn('start','Iniciar partida '+icon('play'),'primary wide')}
 </div></section><div class="place">Lagoa de Maio<span>BRASIL &nbsp; / &nbsp; 1987</span></div>`
}
function select(id){
 sel=id;mode='';qty=Math.max(1,g.areas[id].units[0]-1)
 target=targets(g.areas[id],0)[0]??-1
}
function begin(resume){
 if(resume){
  g=restoreRules(structuredClone(save))
  for(const effect of g.effects)starts.set(effect,-Infinity)
 }
 else g=game(count,boss,Date.now(),team)
 menu=false;modal='';scene.resetView(g);select(g.players[0].home)
 scene.change(0);persist();music.fx('hire')
}
function action(id,k,t,small,disabled=false,active=false){
 if(['hire','slot','attack','move'].includes(id)&&!g.players[0].orders&&!(id==='move'&&freeMove(g.players[0])))disabled=true
 return btn(id,icon(k)+'<span>'+t+'<small>'+small+'</small></span>','action '+(active?'active':''),t,disabled)
}
function hud(){
 let p=g.players[0],b=g.areas[sel],w=wards[sel],list=targets(b,0),own=owner(b),can=own===0,ret=canReturn(g,p)
 if(!list.includes(target)&&!(b.mil&&target===-1))target=list[0]??-1
 const available=b.units[0]
 if(mode==='move'&&!available)mode=''
 const turnLabel=g.review?'Rivais':p.orders===1?'Última ação':'Sua vez'
 let dest=mode==='move',limit=dest?available:Math.max(1,Math.floor(p.money/2),b.units[0])
 qty=Math.max(1,Math.min(qty,limit||1))
 let state=own===-2?'Em disputa':own===-1?'Neutro':name(g.players[own])
 let special=p.boss===2?btn('mil','Milícia · R$ 1','','Instalar milícia · bônus atual +'+militiaPoints(g,p)+'/2',!p.orders||b.mil||!p.money):p.boss===6?btn('trade','Trocar · −3 no total','','Trocar 2 prestígios por 1 na trilha',p.honor<2):p.boss===8?btn('influence','Intervir','','Marcar para intervenção',!p.orders||b.mark===0):p.boss===3&&p.repeat?btn('repeat','Atacar por R$ 5','','Repetir ataque sem gastar ação',p.money<5||!b.units[0]||!list.length):''
 const info=dest?(b.units[0]===qty?'Você perderá o controle de '+w.name+(b.slots[0]?' e a renda das máquinas.':'.')+' Esc cancela.':'Envie '+qty+' para um vizinho destacado. Esc cancela.'):ret?'Sem tropas. Recrute na sua base em '+wards[p.home].name+'.':busy(g,sel)?'Confronto em andamento…':list.length&&b.units[0]?'Ataque ou mova seu grupo para recuar.':p.boss===2?'Milícia · +'+militiaPoints(g,p)+' de 2 pontos previstos nesta rodada':b.slots[0]&&!activeSlots(b,0)?'Máquinas paradas. Envie um capanga para reativá-las.':g.log[0].t
 return `<header>${btn('boss',portrait(p.boss)+'<span>'+tag(p)+name(p)+'<small>'+p.pv+' / 15 pontos</small></span>','me')}
 <div class="stat cash"><small>Caixa</small><b>${money(p.money)}</b> <em>+${income(g,p)}</em></div>
 <div class="stat prestige"><small>Prestígio</small><b>${p.honor}</b></div>
 <div class="stat"><small>Ações restantes</small><div class="dots">${[1,2,3].map(k=>'<i class="'+(p.orders>=k?'lit':'')+'"></i>').join('')}</div></div>
 <div class="stat time"><small>${g.final?'Última rodada':'Rodada '+g.cycle}</small><b>${turnLabel}</b></div>
 <nav>${btn('endturn','Encerrar turno','primary endturn','Concluir sua vez e jogar os turnos dos rivais')}${ib('score','score','Placar e histórico')}${helpBtn()}${ib('pause','pause','Pausar • Espaço')}</nav></header>
 <div class="camera">${ib('in','plus','Aproximar do bairro')}${ib('out','minus','Afastar')}${ib('center','reset','Centralizar mapa')}${lightBtn()}</div>
 <div class="ticker">${btn('score',info,'link')}</div>
 <footer><div class="district"><strong>${w.name}</strong>
 <div>${own>=0?tag(g.players[own]):''}${state}${b.mil?' · Milícia':''}${b.mark>=0?' · Intervenção':''}${b.slots[0]&&!b.units[0]?' · Sem guarda':''}</div>
 <div class="forces">${g.players.map(q=>b.units[q.id]||b.slots[q.id]?tag(q)+b.units[q.id]+icon('people')+(b.slots[q.id]?b.slots[q.id]+icon('slot'):''):'').join('')||'Bairro vazio'}</div></div>
 <div class="counter"><small>Quantidade</small><div>${ib('less','minus','Diminuir')}<b>${qty}</b>${ib('more','plus','Aumentar')}</div>${btn('all','Todos · '+available,'link')}</div>
 <div class="actions">
 ${action('hire','people','Recrutar',money(2*qty),!(can||ret&&p.home===sel)||p.money<2*qty)}
 ${action('slot','slot','Máquina',!slotSpace(b)?'Limite 3':money(5*qty),!can||p.money<5*qty||qty>slotSpace(b))}
 ${action('move','move',dest?'Cancelar':'Mover',freeMove(p)?'Grátis':qty+' cap.',!available,dest)}
 ${action('attack','aim','Atacar',busy(g,sel)?'Em combate':target>=0?name(g.players[target]):b.mil?'Milícia':'No bairro',!b.units[0]||(!list.length&&!b.mil)||busy(g,sel))}
 ${action('store','store','Negócios',p.conversion&&b.units[0]&&list.some(i=>b.units[i])?'Converter':p.cards.length+' seus')}
 </div><div class="extra">${btn('extra','+1 ação · 1 prestígio',p.orders===1&&p.honor&&!p.extra?'gold':'', 'Use antes da última ação',!p.honor||p.extra||p.orders===3)}${special||btn('base','Minha base')}</div></footer>`
}

const dialog=(title,html,close=true,wide=false,face='')=>`<div class="veil"><section class="dialog ${wide?'big':''}" role="dialog" aria-label="${title}"><div class="title">${face}<h2>${title}</h2>${close?ib('close','close','Fechar'):''}</div>${html}</section></div>`
function storeHTML(){
 const p=g.players[0],b=g.areas[sel],owned=p.cards.map(i=>shops[i]),networks=sets(p)
 const palette=['#ff7359','#62baff','#ffd65a','#a09bb6','#73d699','#fc96bd','#ffedc0']
 function line(n,source=0){
  const c=shops[n],rival=source>0,have=source<0,pay=rival?c.cost:price(p,n)
  const opts=rival?[source]:n===18?g.players.slice(1).map(q=>q.id):[3,22].includes(n)?targets(b,0).filter(t=>b.units[t]&&b.units[0]):[-1]
  if(!rival&&n===22&&!have)opts.push(-1)
  const count=owned.filter(o=>o.color===c.color).length
  const gain=sets({...p,cards:[...p.cards,n]}).reduce((v,j)=>v+bonuses[j],0)-networks.reduce((v,j)=>v+bonuses[j],0)
  const hint=rival?name(g.players[source]):c.color===6?'Entra em qualquer rede':('Rede '+collections[c.color]+' • '+count+'/4')
  const awardColors=have?[]:newColors(p,[...p.cards,n])
  const action=have?'':!opts.length?'<small>Selecione um bairro em disputa</small>':
   opts.map(j=>btn((rival?'acquire:':'buy:')+n+':'+j,((rival||j<0)?(n===22&&!rival?'Guardar':'Comprar'):name(g.players[j]))+' · '+money(pay),'primary','',p.money<pay||!p.orders)).join('')+
   (p.money<pay?'<small>Faltam '+money(pay-p.money)+'</small>':!p.orders?'<small>Sem ações</small>':'<small>Saldo após compra · '+money(p.money-pay)+'</small>')
  return `<div class="enterprise" style="--sector:${palette[c.color]}">
   <div class="shopmark">${icon(c.color===6?'star':c.income?'store':c.prestige?'people':'aim')}</div>
   <div class="details"><small>${hint} · ${have?benefit(p,c):c.recurring?'Recorrente':'Uso único'}</small><b>${c.name}</b>
   <p>${rival&&!c.recurring?'Efeito único já concedido ao comprador original.':c.effect}${c.pv?' · '+c.pv+(c.pv===1?' ponto':' pontos'):''}</p>${awardColors.length?'<em>Confirmar rede '+awardColors.map(c=>collections[c]).join(', ')+' · +'+awardColors.length*5+' na trilha</em>':''}${!have&&gain>0?'<em>Bônus de redes • +'+gain+' pontos</em>':''}</div>
   ${!action?'':'<div class="deal">'+action+'</div>'}</div>`
 }
 const rivals=g.players.slice(1).flatMap(q=>q.cards.map(n=>line(n,q.id)))
 return dialog('Negócios',`<div class="ledger">
  <div><small>Caixa</small><strong>${money(p.money)}</strong></div><div><small>Renda total</small><strong>+ ${money(income(g,p))}</strong></div>
  <div><small>Ações</small><strong>${p.orders}</strong></div><div><small>Bairro</small><strong>${wards[sel].name}</strong></div>
 </div>
  ${p.conversion?'<div class="conversion"><b>Laticínios Aires · Conversão disponível</b><p>Use uma vez sem gastar ação.</p>'+(b.units[0]&&targets(b,0).some(k=>b.units[k])?targets(b,0).filter(k=>b.units[k]).map(k=>btn('convert:'+k,'Converter até '+Math.min(3,b.units[k])+' de '+name(g.players[k]),'primary wide')).join(''):'<small>Selecione um bairro com capangas seus e rivais.</small>')+'</div>':''}
 <h3>À venda</h3>${g.market.map(n=>line(n)).join('')||'Todos os negócios foram vendidos.'}
 ${p.bid&&rivals.length?'<h3>Adquirir de um rival • '+p.bid+' disponíveis</h3>'+rivals.join(''):''}
 <h3>Suas empresas · ${p.cards.length}</h3>
 ${owned.length?'<p class="yield">Por rodada • + R$ '+owned.reduce((v,c)=>v+c.income,0)+' e +'+owned.reduce((v,c)=>v+c.prestige,0)+' de prestígio &nbsp; / &nbsp; Final • '+owned.reduce((v,c)=>v+c.pv,0)+' pontos em empresas</p>':''}
 <p>Forme redes de quatro empresas da mesma cor. Uma empresa coringa pode completar uma rede.</p>
 <div class="networks">${bonuses.map((v,j)=>{
   const n=owned.filter(c=>c.color===j).length,done=networks.includes(j)
   return `<div style="--sector:${palette[j]}"><small>${collections[j]}</small><div>${[0,1,2,3].map(k=>'<i class="'+(k<n||done?'held':'')+'"></i>').join('')}</div><b>${done?'✓ ':''}+${v} pts</b>${p.paidColors?.includes(j)?'<small>+5 já pagos</small>':''}</div>`
 }).join('')}</div>
 ${p.cards.map(n=>line(n,-1)).join('')}`,true,true,portrait(p.boss,4))
}
function scoreboard(){
 const ranks=scores(g),leaders=winners(g),mine=leaders.includes(g.players[0]),shared=leaders.length>1
 const heading=shared?'Vitória compartilhada':mine?'Você venceu!':name(leaders[0])+' venceu!'
 const result=shared?leaders.map(name).join(' e ')+' dividem a liderança.':'A Cúpula tem um novo comando.'
 return dialog(g.finished?heading:'Placar parcial',`<p${g.finished?' class="final-reaction"':''}>${g.finished?portrait(g.players[0].boss,mine?2:3)+'<span><b>'+bosses[g.players[0].boss][0]+' · '+(mine?'Vitória':'Derrota')+'</b>'+result+'</span>':'Atingir 15 na trilha encerra a rodada após o Bicho. A soma final decide quem vence.'}</p>
 <div class="scroll"><table><tr><th>Família</th><th>Trilha</th><th>Caixa</th><th>Prestígio</th><th>Negócios</th><th>Redes</th><th>Bairros</th><th>Total</th></tr>
 ${ranks.map(({p,parts,total})=>'<tr><td>'+tag(p)+name(p)+(p.id?'':' (você)')+'</td>'+parts.map(v=>'<td>'+v+'</td>').join('')+'<td><b>'+total+'</b></td></tr>').join('')}</table></div>
 <p>Os valores da tabela são pontos. Desempate pela trilha e depois pela ordem de chegada aos 15. Se o empate persistir, a vitória é compartilhada.</p>
 ${g.finished?btn('home','Voltar ao início','primary wide'):''}
 <h3>Famílias</h3>${g.players.map(p=>'<p>'+tag(p)+'<b>'+name(p)+'</b> · '+money(p.money)+' · '+forces(g,p.id)+' capangas · '+lands(g,p.id).length+' bairros · '+p.cards.length+' negócios</p>').join('')}
 <h3>Histórico</h3>${g.log.map(l=>historico(g,l,!g.finished&&!scene.animating(g))).join('')}`,!g.finished,true)
}
function reviewHTML(){
 const pending=scene.animating(g),r=g.review
 const actions=(g.visuals||[]).filter(e=>e.num>r.since&&e.who>0).flatMap(e=>{
  const p=g.players[e.who],place=wards[e.id].name
  const text=e.type==='move'?name(p)+' moveu '+e.n+' capangas de '+place+' para '+wards[e.to].name+'.':e.type==='hire'?name(p)+' recrutou '+e.n+' capangas em '+place+'.':e.type==='slot'?name(p)+' instalou '+e.n+' máquinas em '+place+'.':null
  return text?[{id:e.num,t:text}]:[]
 })
 const entries=[...r.logs,...actions].sort((a,b)=>a.id-b.id)
 return '<section class="review-panel" aria-label="Ações dos concorrentes"><h3>Ações dos concorrentes</h3><p role="status">'+(pending?'Veja as jogadas no mapa.':'Jogadas concluídas. Confira o resumo antes de continuar.')+'</p><div class="review-log">'+entries.map(l=>historico(g,l,!pending)).join('')+'</div>'+(pending?btn('fast','Pular jogadas','wide'):btn('review','Ir para o sorteio','primary wide'))+'</section>'
}
function popup(){
 let p=g.players[0]
 if(!menu&&g.finished)return scoreboard()
 if(!menu&&g.draw)return ''
 if(!modal)return ''
 if(modal==='pick')return roster()
 if(modal==='preview')return profile(preview)
 if(modal==='boss')return profile(p.boss,p)
 if(modal==='confirm')return dialog('Substituir a partida?',`<p>A partida salva neste navegador será substituída.</p>${btn('new','Começar nova partida','primary wide')}`)
 if(modal==='network'&&purchase)return dialog('Confirmar rede','<p>'+shops[purchase.card].name+' completa a rede '+purchase.colors.map(c=>collections[c]).join(', ')+'. A distribuição das coringas prioriza a rede de maior valor.</p><p>+'+5*purchase.colors.length+' na trilha de Ceará. Cada cor pontua uma vez.</p>'+btn('finishBuy','Comprar por '+money(purchase.cost),'primary wide')+btn('store','Voltar aos negócios','link wide'))
 if(modal==='trade')return dialog('Troca de Tieta','<p>Gaste 2 prestígios (4 pontos finais) para ganhar 1 ponto na trilha. Seu total cai 3 pontos.</p><p>Trilha · '+p.pv+' → '+(p.pv+1)+(p.pv===14?' · Última rodada':'')+'</p>'+btn('confirmTrade','Confirmar troca','primary wide'))
 if(modal==='store')return storeHTML()
 if(modal==='score')return scoreboard()
 if(modal==='target')return dialog('Escolha o alvo',targets(g.areas[sel],0).concat(g.areas[sel].mil&&attackType!=='repeat'?[-1]:[]).map(i=>btn('target:'+i,i===-1?'Milícia':name(g.players[i]),'wide')).join(''))
 if(modal==='pause')return dialog('Partida pausada',btn('close','Continuar','primary wide')+btn('help','Como jogar','wide')+musicBtn(true)+mixer()+btn('sound',sound?'Desligar som':'Ligar som','wide')+btn('home','Salvar e voltar ao início','wide'))
 if(modal==='help')return dialog('Como jogar',`<p>Em 1987, a morte de Socó deixou a Cúpula sem líder. Conquiste Lagoa de Maio e termine com a maior pontuação.</p>
   <h3>Primeiros movimentos</h3><p>Mova um grupo para um vizinho por ação. Deixe um capanga para manter a base e a renda das máquinas. Você pode mover o mesmo grupo novamente com outra ação ou um movimento grátis.</p>
<h3>Mapa</h3><p>A cor no chão marca quem controla o território. Bairros vizinhos da mesma família dividem um único contorno. Passe o mouse sobre o bairro ou a placa para ver o hexágono. A seleção fica marcada em dourado. Ruas e caminhos ligam as praças vizinhas.</p>
 <p>Cada jogador tem três ações por turno. Ao gastar a última, a vez passa automaticamente aos rivais. Para ganhar uma ação extra, gaste 1 prestígio antes de usar a última ação. Você pode fazer isso uma vez por rodada. Para passar a vez antes, clique em Encerrar turno.</p>
   <h3>Capangas e máquinas</h3><p>Controle o bairro com ao menos um capanga e nenhuma peça rival. Recrute por R$ 2 ou instale máquinas por R$ 5 cada, até três por bairro. Cada tipo de compra gasta uma ação separada. Máquinas sem guarda ficam paradas e vulneráveis. Sem tropas, recrute na base. Se continuar sem capangas no fechamento, receba uma reserva depois dos pagamentos.</p>
  <h3>Combate</h3><p>O dado comum dá 0, 1 ou 2 de força, com chances iguais. Os capangas limitam a força. O ataque e a defesa são simultâneos, primeiro contra capangas e depois contra máquinas. Intervenção e milícia atingem os capangas sobreviventes e não dão crédito de eliminação à família. Um acerto direto retira a milícia, sem pontos.</p>
  <p>Contra famílias, o ataque vale +1 se superar a defesa e +2 por remover diretamente a última peça rival do bairro. O retrato mostra o poder do seu bicheiro.</p>
<h3>Batalhas</h3><p>Os capangas avançam na praça do bairro. Veja a força de cada lado e, em seguida, os capangas e máquinas perdidos. Use Pausar ou pressione Espaço para examinar a cena. Ver resultado mostra o desfecho. Esc retorna ao mapa. No histórico do placar, use Rever para assistir de novo sem gastar outra ação.</p>
 <h3>Negócios</h3><p>Compre uma empresa com uma ação. Renda e prestígio recorrentes entram no fechamento da rodada. Benefícios de uso único só são concedidos na compra original. Ao comprar Laticínios Aires, escolha o rival agora ou use Guardar. Para usar a conversão guardada, selecione um bairro com capangas das duas famílias e abra Negócios. Só pode usar uma vez e não custa outra ação.</p>
 <h3>Renda e Bicho</h3><p>Após todos os jogadores encerrarem seus turnos, receba R$ 1 por capanga, R$ 3 por máquina com guarda e a renda dos negócios. Em seguida acontece o sorteio opcional, sem cronômetro. Escolha quantas bolas listradas vão sair. O globo começa com 10 listradas e 15 lisas. Um palpite por família, em ordem de pontuação crescente. Quem acerta ganha a banca mais o valor que apostou. O prêmio acumula quando ninguém acerta. Tudo usa dinheiro fictício.</p>
 <h3>Pontuação</h3><p>Ao chegar a 15 pontos, conclua a rodada. Somam-se trilha, 2 por prestígio, negócios e redes. Dinheiro e territórios concedem, cada um, 15 ao primeiro, 10 ao segundo com 3 ou mais famílias e 5 ao terceiro com 4. Empatados recebem o mesmo bônus.</p>
 <h3>Controles</h3><p>Espaço pausa. Esc fecha ou cancela. Arraste para navegar, use a roda para zoom e Q/E para girar. A lua e o sol alternam a iluminação da cidade. Clique com o botão direito em um vizinho para mover. A partida só avança com suas decisões. A partida é salva localmente neste navegador.</p>
 <small>Jogo original de Felipe Almeida, Glória Campêlo, Gustavo Azevedo e Ian Barreto. Adaptação digital por turnos.</small>`)
 return ''
}

function issue(t,n=qty,to=target){
 const contested=owner(g.areas[sel])===-2,serial=g.serial
 let problem=order(g,0,t,sel,n,to)
 if(problem){note(problem);music.fx("settle");return}
 // Na última ação, o tabuleiro já inclui a resposta dos rivais.
 const played=contested&&g.visuals?.find(e=>e.num>serial&&e.who===0)
 if(played&&owner(played.after[sel])===0)music.update('map','capture')
 else if(t==='attack'||t==='repeat')music.update('map','attack')
 if(t==='move'){select(to);note('Grupo movido para '+wards[to].name)}
 if(t==='buy'||t==='acquire'||t==='convert'||t==='trade')note(g.log[0].t)
 if(t==='hire'||t==='slot')qty=1
 if(g.review){modal='';mode='';note('Turno encerrado. Vez dos rivais.')}
 if(!['attack','repeat','move','hire','slot'].includes(t))music.fx(t==='buy'||t==='acquire'?'coin':'hire')
 persist()
}
let attackType='attack'
function act(action){
 let [a,k,l]=action.split(':'),n=Number(k)
 if(battle.on())return
 if(a==='replay'){
  if(!g.finished&&!g.draw&&scene.replay(g,n)){modal='';mode='';refresh()}
  return
 }
 if(g.draw&&!['bet','guess','skip','advance','sound'].includes(a))return
 if(tv.rolling()&&!['skip','sound'].includes(a))return
 if(!['sound','music','buy','acquire','attack','repeat','target','slot','hire','guess','bet','skip','review','convert','start','continue','new'].includes(a))music.fx('click')
 if(g.review&&!['lighting','review','fast','area','in','out','center','base','score','help','pause','close','home','sound','music'].includes(a))return
 if(a==='lighting'){
  night=!night;scene.setNight(night)
  try{localStorage.setItem(lightingKey,night?'1':'0')}catch{}
 }else if(a==='fast'){scene.finishQueue(g)}
 else if(a==='review'){if(!scene.animating(g)){completeReview(g);music.fx('coin');persist()}}
 else if(a==='close'){modal=modal==='preview'?'pick':'';mode=''}
 else if(a==='preview'){rosterScroll=$('popup').querySelector('.dialog').scrollTop;preview=n;modal='preview'}
 else if(a==='pick'&&k==null){if(modal!=='preview')rosterScroll=0;modal='pick'}
 else if(a==='sound'){sound=!sound;music.setSound(sound)}
 else if(a==='music'){
  if(!sound){sound=true;music.toggle();music.setSound(true)}
  else music.toggle()
 }
 else if(a==='count')count=n
 else if(a==='team')team=n
 else if(a==='pick'&&k!=null){boss=n;modal=''}
 else if(a==='start'&&save)modal='confirm'
 else if(['start','new','continue'].includes(a))begin(a==='continue')
 else if(a==='home'){persist();menu=true;modal='';g=game(4);sel=0;mode='';scene.change(0)}
 else if(['help','score','pause','store','boss'].includes(a))modal=a
 else if(a==='endturn'){mode='';music.update('map','endturn');const problem=endTurn(g);if(problem)note(problem);persist()}
 else if(a==='base'){modal='';select(g.players[0].home);scene.change(0)}
 else if(a==='in'||a==='out'||a==='center')scene.change(a==='in'?1.33:a==='out'?.75:0,sel)
 else if(a==='more')qty++
 else if(a==='less')qty=Math.max(1,qty-1)
 else if(a==='trade')modal='trade'
 else if(a==='confirmTrade'){modal='';issue('trade')}
 else if(a==='all')qty=Math.max(1,g.areas[sel].units[0])
 else if(a==='move'){
  mode=mode?'':'move';qty=Math.min(qty,g.areas[sel].units[0])
 }else if(a==='target'){modal='';target=n;issue(attackType,1,n)}
 else if(a==='attack'||a==='repeat'){
  let b=g.areas[sel]
  const choices=targets(b,0).concat(b.mil&&a==='attack'?[-1]:[])
  if(choices.length>1){attackType=a;modal='target'}else issue(a,1,choices[0]??-1)
 }else if(a==='convert')issue('convert',1,n)
 else if(a==='buy'||a==='acquire'){
  const p=g.players[0],colors=newColors(p,[...p.cards,n])
  if(colors.length){purchase={action:a,card:n,who:Number(l),colors,cost:a==='buy'?price(p,n):shops[n].cost};modal='network'}
  else issue(a,n+1,Number(l))
 }else if(a==='finishBuy'&&purchase){
  modal='store';issue(purchase.action,purchase.card+1,purchase.who);purchase=null
 }
 else if(a==='bet'||a==='guess'){
  if(a==='bet'){stake(g,n);music.fx(n?'coin':'click')}
  else {guess(g,n);music.fx('click')}
  tv.reveal(g);persist()
 }
 else if(a==='skip')tv.skip()
 else if(a==='advance'){advance(g);persist()}
 else if(a==='area')choose(n)
 else issue(a)
 refresh()
}
function choose(n,right=false){
 if(n<0)return
 if(g.review){select(n);return}
 if(mode==='move'||right){
  if(n===sel){mode='';return}
  if(!g.areas[sel].units[0]){note('Sem capangas disponíveis para mover.');return}
  issue('move',Math.min(qty,g.areas[sel].units[0]),n)
 }else select(n)
}
const map=$('map'),canvas=$('city')
let pointer=null
const labels=wards.map(w=>{
 const e=document.createElement('button')
 e.dataset.do='area:'+w.id;e.className='label';map.appendChild(e)
 e.onpointerenter=ev=>{if(ev.pointerType!=='touch'){pointer=null;hover=w.id}}
 e.onpointerleave=()=>{if(hover===w.id)hover=-1}
 return e
})
const floaters=document.createElement('div');map.appendChild(floaters)
function refresh(){
 tv.sync(menu?null:g,sound)
 music.update(musicScene(g,menu,tv.rolling()))
 const live=!menu&&!!g.draw
 $('hud').inert=live||!!modal||g.finished;map.inert=live||!!modal||g.finished
 if(live){set($('popup'),'');return}
 set($('hud'),menu?home():hud()+(g.review?reviewHTML():''))
 if(!document.querySelector('.mixer input:active')&&!(modal==='pause'&&document.activeElement?.dataset.volume)){
  const scroll=modal==='store'?document.querySelector('.dialog .ledger')?.parentNode.scrollTop:0
  const backToRoster=modal==='pick'&&!$('popup').querySelector('.roster')
  set($('popup'),popup())
  if(backToRoster&&rosterScroll)$('popup').querySelector('.dialog').scrollTop=rosterScroll
  if(scroll&&modal==='store')$('popup').querySelector('.dialog').scrollTop=scroll
 }
 map.hidden=menu
 if(menu)return
 for(let w of wards){
  let e=labels[w.id],b=g.areas[w.id],o=owner(b),adj=mode&&wards[sel].links.includes(w.id)
  e.className='label '+(sel===w.id?'selected ':'')+(adj?'dest ':'')+(o===-2?'war ':'')+(busy(g,w.id)?'battle':'')
  const present=g.players.filter(p=>b.units[p.id]+b.slots[p.id]>0)
  const troops=b.units.reduce((sum,n)=>sum+n,0),machines=b.slots.reduce((sum,n)=>sum+n,0)
  const totals=present.length?present.map(tag).join('')+troops+(machines?'◆'+machines:''):''
  e.title=present.map(p=>name(p)+' — '+b.units[p.id]+' cap. e '+b.slots[p.id]+' máq.').join('\n')
  set(e,'<span>'+w.name+'</span>'+(totals||b.mil||b.mark>=0?'<b>'+totals+(b.mil?' M':'')+(b.mark>=0?' !':'')+'</b>':''))
 }
}
// A duração do aviso visual independe do relógio de turnos.
const starts=new WeakMap()
function position(now){
 for(let w of wards){
  let [x,y]=scene.label(w)
  labels[w.id].style.transform='translate(-50%,-100%) translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
 }
 let s=g.effects.map(e=>{
  if(g.review||e.kind==='fight'||e.at!==g.clock)return ''
  if(!starts.has(e))starts.set(e,now)
  const t=(now-starts.get(e))/1450
  if(t>=1)return ''
  let w=wards[e.id],[x,y]=scene.project(w.x,w.z,4.4)
  return '<div class="effect '+e.kind+'" style="left:'+x+'px;top:'+(y-38-30*t)+'px;opacity:'+Math.min(1,2-2*t)+'">'+e.t+'</div>'
 }).join('')
 for(const m of g.moves){
  const a=wards[m.from],b=wards[m.to],progress=(g.clock-m.start)/(m.end-m.start)
  const [x,y]=scene.project(a.x,a.z,1),[X,Y]=scene.project(b.x,b.z,1)
  let lineColor=colors[g.players[m.who].team]
  s+='<div class="route" style="color:'+lineColor+';left:'+x+'px;top:'+y+'px;width:'+Math.hypot(X-x,Y-y)+'px;transform:rotate('+Math.atan2(Y-y,X-x)+'rad)"></div>'
  s+='<div class="enroute" style="border-color:'+lineColor+';left:'+(x+(X-x)*progress)+'px;top:'+(y+(Y-y)*progress)+'px">'+m.n+' · '+Math.ceil(m.end-g.clock)+'s</div>'
 }
 set(floaters,s)
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 if(battle.on()){
  if(b?.dataset.scene)scene.control(b.dataset.scene==='pause'?'pause':battle.atResult()?'end':'result')
  return
 }
 if(b?.dataset.do)act(b.dataset.do)
 else if(ev.target.classList.contains('veil')&&modal)act('close')
 if(b?.dataset.do!=='music'&&b?.dataset.do!=='sound')music.sync()
})
let drag
canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(menu||modal||battle.on())return
 if(drag){
  const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.moved+=Math.abs(x)+Math.abs(y)
  if(drag.moved>4)scene.pan(x,y)
  drag.x=e.clientX;drag.y=e.clientY
 }
 if(e.pointerType!=='touch'){
  pointer=[e.clientX,e.clientY]
  hover=scene.locate(...pointer)
 }
}
canvas.onpointerup=e=>{
 if(drag&&drag.moved<5&&!battle.on()&&!menu&&!modal&&!g.draw&&!g.finished){
  choose(scene.locate(e.clientX,e.clientY),e.button===2);refresh()
 }
 drag=null
}
canvas.onpointercancel=()=>{drag=null;pointer=null;hover=-1}
canvas.onpointerleave=()=>{pointer=null;hover=-1}
document.oncontextmenu=e=>{e.preventDefault();const b=e.target.closest('.label');if(b&&!modal&&!menu&&!g.draw&&!g.finished){choose(+b.dataset.do.split(':')[1],true);refresh()}}
document.addEventListener('wheel',e=>{if(!battle.on()&&!modal&&!menu&&!g.draw&&!g.finished)scene.change(e.deltaY>0?.85:1.17,hover>=0?hover:sel)})
document.addEventListener('keydown',e=>{
 if(battle.on()){
  if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat)scene.control(e.code==='Space'?'pause':'end')}
  return
 }
 if(g.draw&&tv.rolling()&&e.code==='Escape'){e.preventDefault();act('skip');return}
 if(g.draw||g.finished||e.repeat)return
 if(e.code==='Escape'||e.code==='Space'){
  if(e.code==='Space'&&modal&&e.target.closest?.('.bio button,.roster button'))return
  e.preventDefault()
  if(modal)act('close');else if(mode&&e.code==='Escape')act('close');else if(!menu)act('pause')
 }else if(!menu&&!modal&&['KeyQ','KeyE'].includes(e.code))scene.rotate(e.code==='KeyQ'?.24:-.24)
})
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menu){persist();if(!modal&&!g.draw&&!g.finished&&!battle.on())modal='pause';refresh()}})
let last=0,ui=0
function loop(t){
 requestAnimationFrame(loop)
 if(t-last<16||document.hidden)return
 last=t
 if(!menu&&!modal&&!g.finished){
  if(t-lastSave>4000){persist();lastSave=t}
 }
 if(!menu&&g.draw){
  if(tv.step(g,t))refresh()
  tv.frame(g,t);return
 }
 scene.frame(menu,!menu&&g.areas[sel].units.reduce((s,n)=>s+n,0)>4)
 if(pointer&&!menu&&!modal)hover=scene.locate(...pointer)
 if(t-ui>120){ui=t;refresh()}
 if(!menu)position(t)
 const show=scene.render(g,sel,t/1000,hover,!!modal||menu||document.hidden,mode==='move')
 battle.update(g,show)
}
try{
 scene=city(canvas,e=>{
  const id=({attack:'hit',repeat:'hit',move:'move',hire:'hire',slot:'coin',buy:'coin',acquire:'coin',convert:'hire'})[e.type]
  if(e.who===0&&['buy','acquire','convert'].includes(e.type))return
  if(!id)return
  const w=wards[e.type==='move'?e.to:e.id]
  music.fx(id,{amount:e.who ? .48 : 1,pan:Math.max(-.8,Math.min(.8,w.x/48))})
 });scene.setNight(night);refresh();requestAnimationFrame(loop)
}catch(err){
 $('hud').innerHTML='<div class="dialog"><h2>Não foi possível iniciar o 3D</h2><p>Abra Jogar.html no Chrome ou Edge com aceleração gráfica ativada.</p></div>';console.error(err)
}


