export const bosses=[
 ['Nelsinho','Descobre a primeira bola do globo e ganha 3 pontos por acerto.'],
 ['Nilton','Recebe R$ 3 a mais por rodada e ganha 1 ponto por negócio comprado.'],
 ['Eurico','Coloca milícia por R$ 1. Ganha 1 ponto por bairro que controla com milícia e capanga, até 2 por rodada.'],
 ['Simone','Pode repetir um ataque imediatamente por R$ 5 sem gastar ação. Cada vitória seguida contra famílias no turno vale +2 após a primeira.'],
 ['Chicão','Rola dois dados no ataque. Retirar ao menos 4 peças rivais por dano próprio em um ataque vale 3 pontos.'],
 ['Dona Beth','Tem força extra na defesa. Ganha 1 ponto quando se defende sem sofrer dano.'],
 ['Tieta','Ganha 1 prestígio ao eliminar diretamente o último capanga rival do bairro. Troca 2 prestígios por 1 na trilha (−3 no total).'],
 ['Ceará','Paga R$ 3 a menos nos negócios. A primeira rede de cada cor vale 5 pontos na trilha.'],
 ['Sandra','Marca um bairro. No próximo combate entre rivais com capangas, ambos sofrem +1. Em duelo, ativa ao se defender. Ganha 3 pontos se todos os envolvidos caírem.']
]
export const collections=['Vermelha','Azul','Amarela','Preta','Verde','Rosa','Coringa']
export const bonuses=[5,5,10,10,15,15]
export const shops=[
 ['Carrara Importados',19,0,3,5],
 ['Oficina de João da Moto',7,1,1,2],
 ['Lotérica 2 Irmãos',6,2,0,3],
 ['Igreja de São Romário',9,2,1,0,0,'Converte até 3 capangas rivais no bairro selecionado ao comprar.'],
 ['Boate Honduras',10,3,0,5],
 ['Castor Esporte Clube',12,0,2,0,1],
 ['Lavanderia do Anísio',25,2,5,5],
 ['Posto Dinamite',8,1,0,4],
 ['Estação Primeira da Baixada',14,3,0,1,2],
 ['Capitão Lanches',7,0,1,2],
 ['Clube de Regatas Álvares Cabral',16,3,0,2,2],
 ['Vera Cruz Independente',16,1,0,2,2],
 ['Agripino Têxtil',9,4,1,0,0,'Bloqueia o dano do próximo ataque de um rival.'],
 ['Cunha Metalúrgica',15,4,1,0,0,'Adiciona 1 de dano aos seus ataques.'],
 ['Barreto Táxi',20,4,3,0,0,'Um movimento grátis por rodada.'],
 ['Cíntia & Cristina Hair',9,0,2,0,0,'Receba 3 de prestígio agora.'],
 ['Bar do Madureira',9,1,3,0,0,'Receba 1 de prestígio agora.'],
 ['Jamelli Motors',9,2,3,0,0,'O próximo movimento é grátis.'],
 ['Gonçalves Petshop',12,3,2,0,0,'Escolha quem fica fora do próximo Bicho.'],
 ['AAF Arquitetura',10,4,2,0,0,'Desconto de R$ 5 na próxima compra.'],
 ['Imobiliária Santana',35,6,0,0,0,'Permite comprar um negócio rival pelo valor original.'],
 ['Vitoriano Mall',38,6,0,10,3],
 ['Laticínios Aires',9,5,1,0,0,'Converte até 3 capangas rivais uma única vez. Use agora ou guarde para depois, sem ação extra.'],
 ['Lima e Pinheiro Financeira',15,5,3,0,0,'Cobre R$ 5 de cada rival. Quem não pagar perde até 2 capangas.'],
 ['Tavares Produtos Agrícolas',21,5,5,3],
 ['Botafogo Lanches',8,5,2,1],
 ['JC Construtora',35,6,0,0,0,'Permite comprar um negócio rival pelo valor original.']
].map(([name,cost,color,pv,income,prestige=0,effect],id)=>({id,name,cost,color,pv,income,prestige,recurring:!!(income||prestige||[13,14].includes(id)),effect:effect||[income&&'+ R$ '+income,prestige&&'+'+prestige+' de prestígio'].filter(Boolean).join(' e ')+' por rodada.'}))
export function benefit(p,c){
 switch(c.id){
  case 12:return p.shield?'Proteção pronta':'Proteção usada'
  case 14:return p.taxi?'Movimento disponível':'Renova na próxima rodada'
  case 17:return p.free?'Movimento disponível':'Movimento usado'
  case 19:return p.discount?'R$ 5 de desconto disponível':'Desconto usado'
  case 20:case 26:return p.bid?'Aquisições disponíveis • '+p.bid:'Aquisição usada'
  case 22:return p.conversion?'Uso guardado':'Sem uso disponível'
  default:return c.recurring?'Ativo':'Efeito aplicado'
 }
}
export const animals='Avestruz,Águia,Burro,Borboleta,Cachorro,Cabra,Carneiro,Camelo,Cobra,Coelho,Cavalo,Elefante,Galo,Gato,Jacaré,Leão,Macaco,Porco,Pavão,Peru,Touro,Tigre,Urso,Veado,Vaca'.split(',')
export const zebra=n=>[0,2,4,8,10,12,17,18,22,24].includes(n)
export function sets(p){
 let counts=collections.map((_,c)=>p.cards.filter(n=>shops[n].color===c).length)
 let wild=counts[6],result=[]
 for(let i=5;i>=0;i--){
  if(counts[i]>=4)result.push(i)
  else if(counts[i]===3&&wild>0){wild--;result.push(i)}
 }
 return result
}
