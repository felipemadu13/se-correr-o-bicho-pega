# Se Correr o Bicho Pega — Lagoa de Maio, 1987

[Jogue no navegador](https://felipemadu13.github.io/se-correr-o-bicho-pega/). A música começa na abertura quando o navegador permite. Se a trilha não tocar, clique na tela ou pressione Enter.

Para retomar uma partida salva, abra o jogo no mesmo endereço, navegador e perfil. Para jogar offline, gere a versão independente seguindo as [instruções do projeto](README.md#desenvolver) e abra o HTML gerado. No Windows, você também pode usar [Jogar com som.cmd](Jogar%20com%20som.cmd) na mesma pasta. O atalho usa um perfil separado, com salvamentos próprios. O jogo é para uma pessoa contra uma a três famílias controladas pelo computador. Todo o dinheiro é fictício.

## Mapa hexagonal

Cada bairro ocupa um hexágono regular. Movimentos são permitidos somente entre hexágonos que compartilham um lado; cada bairro pode ter até seis vizinhos. A lagoa central não é transitável. Os nomes e estilos visuais dos 15 bairros foram preservados.

Selecione um bairro e use o **+** da câmera ou a roda do mouse para ver as peças de perto. A câmera se inclina ao aproximar e fica mais alta quando há duas fileiras de capangas. Use **Q** e **E** para girar ou a seta circular para recuperar a vista geral.

Para ver a cidade, selecione **Mirante** e aperte **+** quatro ou cinco vezes. A luneta fica na plataforma acima da praça, voltada para a lagoa. Procure também a banca de frutas no Caju, o paredão de pedra na Gávea, as casas em diferentes alturas no Morro Alto e o relógio da Estação. Os marcos servem para orientar a câmera e reconhecer os bairros. Eles não mudam as regras da partida.

A camisa e o aro da base indicam a família. Um tom suave no piso e uma linha na divisa mostram quais bairros cada família controla, inclusive a sua. Bairros vizinhos da mesma família formam um território contínuo. Quando um bairro fica livre ou entra em disputa, ele perde a cor e a fronteira se ajusta.

Passe o mouse sobre o terreno ou sobre a placa do bairro para realçar o hexágono em branco. Clique ou toque para selecioná-lo. O contorno dourado marca a seleção. As ruas e os caminhos entre as praças mostram as ligações possíveis e têm o mesmo custo de movimento.

Na placa do bairro, as bolinhas mostram as famílias presentes, o primeiro número soma os capangas e o número depois de ◆ soma as máquinas. Selecione o bairro para ver a divisão por família no painel inferior.

Use o botão da **lua** para acender as luzes da cidade e o do **sol** para voltar ao dia. Você pode alternar a iluminação na abertura ou durante a partida, sem gastar ações. A preferência fica salva nesse navegador. Com a opção de reduzir movimento do sistema ativada, o mar e os barcos ficam imóveis e as ações aparecem sem animação.

A milícia de Eurico é representada por um policial uniformizado de 1987, com base cinza neutra, distinta das famílias. O modelo aparece no mapa e nas animações dos confrontos; a mudança visual não altera as regras.

## Batalhas na praça

Ao atacar, a câmera se aproxima do bairro em disputa. O atacante avança pela esquerda e a defesa responde pela direita. Os cartões mostram a força de cada lado. O histórico separa as baixas diretas das causadas pela intervenção e pela milícia. Depois da resposta, as peças perdidas saem da praça e o painel informa quem controla o bairro e os pontos recebidos. O escudo, a intervenção de Sandra e a milícia podem alterar o resultado.

Use **Pausar** ou a barra de espaço para examinar a cena. **Ver resultado** avança até as perdas e **Esc** encerra a cena atual. Para rever uma batalha recente, abra **Placar**, vá ao histórico e clique em **Rever**. A reprise usa o mesmo resultado, sem gastar ações. Batalhas anteriores à atualização permanecem no histórico sem reprise. Com a redução de movimento ativada no sistema, o jogo mostra um quadro fixo do resultado.

## Personagens em 3D

Na abertura, clique em **Ver os 9** e depois em **3D** abaixo de um retrato. A ficha abre com o personagem da cintura para cima. Arraste com o dedo ou o mouse para girar. Você também pode usar as setas na tela ou no teclado. Com o personagem em foco, pressione **Home** para restaurar o ângulo inicial. O botão central alterna entre **Ver rosto**, **Corpo inteiro** e **Ver retrato**.

Em **Movimentos**, escolha **Repouso**, **Seleção**, **Vitória**, **Derrota** ou **Negociação**. Você pode pausar a animação, girar o personagem e retomar o gesto ou repeti-lo com a seta circular. Ao terminar o gesto, o personagem volta ao repouso. A loja e o placar final mostram reações do seu personagem. Se o sistema estiver configurado para reduzir movimentos, inicie a animação na ficha.

Clique em **Escolher** na ficha ou diretamente no cartão da seleção para definir seu personagem. Durante a partida, clique no retrato no canto superior esquerdo para consultar sua habilidade, girar o personagem e ver quantos bairros e capangas você tem. Nenhuma dessas consultas gasta ações.

![Os nove personagens](RTS/bicheiros-3d/Elenco.jpg)

Os nove modelos 3D dos bicheiros estão em [RTS/bicheiros-3d](RTS/bicheiros-3d). Os modelos dos capangas, da milícia e dos bairros ficam em [RTS/modelos](RTS/modelos).

A versão online carrega os modelos do próprio site. A versão independente inclui os modelos e os retratos. Se você substituir os modelos, execute `node elenco.mjs` na pasta RTS com as dependências instaladas e o Chrome disponível para atualizar os retratos. Em seguida, execute `npm run build` para atualizar o jogo.

## Capangas

[Capanga.glb](Capanga.glb) é uma cópia independente da primeira das três variações, com camisa amarela, cores nos vértices, braços e pernas separados. A caminhada é animada pelo jogo. O arquivo não inclui esqueleto nem clipes de animação.

O jogo monta as três variações a partir de [capanga.js](RTS/capanga.js). Substituir o GLB sozinho não muda a partida. Para exportar uma nova cópia depois de editar o modelo, execute `node export-capanga.js` na pasta RTS. O comando `node preview.js` abre o GLB para conferência e gera as imagens do personagem e do bairro no Chrome.

## Trilha sonora e efeitos

**Avenida de Maio** toca na abertura, no acerto do Bicho e na sua vitória final. **Depois da Meia-Noite** acompanha a cidade. Ao conquistar um bairro em disputa, você ouve uma passagem de bateria e metais. O mapa retoma a música do ponto em que parou. Na TV Lagoa entra uma edição percussiva de Avenida de Maio.

Os efeitos de seleção, compra, recrutamento, movimento, confronto, giro e saída das bolas usam recortes das duas gravações do projeto. A música baixa por um instante para dar destaque ao giro e aos impactos.

O jogo tenta tocar a abertura assim que o arquivo é aberto. Se o navegador pedir uma interação, toque na tela ou pressione **Enter**. No Windows, depois de gerar a versão independente, use **Jogar.exe** para iniciar com reprodução automática no perfil do jogo. Durante a partida, pressione **Espaço** para ajustar os volumes de trilha e efeitos. **Pausar trilha** vale até reabrir o jogo. Os volumes e a opção **Desligar som** ficam salvos.

## Turnos e rodadas

Cada família tem três ações por turno. Recrute capangas, instale máquinas, mova um grupo, ataque ou compre negócios. Uma vez por rodada, use **+1 ação** para gastar um prestígio antes da última ação. Movimentos e ataques são imediatos.

Em novas partidas de quatro famílias, as bases são Farol (amarelo), Praia Brava (vermelho), Barra Sul (preto) e Caju (branco). Cada uma tem três saídas e fica a duas, três e quatro casas das outras bases. Partidas com duas ou três famílias e jogos salvos continuam com suas bases anteriores.

Cada movimento leva um grupo a um bairro vizinho. O mesmo grupo pode se mover novamente no turno se você gastar outra ação ou usar um movimento gratuito. Essa regra também vale para os rivais.

O turno termina assim que você gastar a terceira ação, ou a quarta se tiver usado prestígio. Compras fecham o painel de negócios automaticamente ao esgotar as ações. Use **Encerrar turno** se quiser parar antes. Ações gratuitas não reduzem o saldo e precisam ser usadas antes de esgotar as ações. Cada rival joga em sequência. Você pode pular a exibição das jogadas e conferir o resumo. Após a contabilização e o Bicho, a nova rodada começa com três ações. Ações não usadas não acumulam.

Não há cronômetro, recarga automática de ações ou movimentação autônoma da IA enquanto você decide. Abrir painéis e deixar a tela parada não altera a partida. As escolhas de aposta, palpite e continuação do sorteio também aguardam sua confirmação.

## Controles

| Comando | Resultado |
| --- | --- |
| Clique no mapa ou no nome do bairro | Seleciona o bairro |
| -, + e Todos | Ajusta a quantidade |
| Mover e clicar em um vizinho | Move o grupo imediatamente |
| Botão direito em um vizinho | Move a quantidade selecionada |
| Atacar | Escolhe o alvo e resolve o confronto |
| Encerrar turno | Conclui sua vez, joga os turnos rivais e abre a contabilização/Bicho |
| Arrastar, roda do mouse e Q/E | Move, aproxima e gira a câmera |
| Lua e sol | Alterna entre noite e dia |
| Retrato, gráfico e interrogação | Habilidade, placar/histórico e regras |
| Espaço e Esc | Abre o menu ou fecha painéis; Esc cancela a seleção de destino |

## Controle, combate e economia

Controle um bairro mantendo um capanga e nenhuma peça adversária nele. Uma máquina sem guarda não controla território, não permite recrutar e não gera renda. Permanece no mapa e pode ser destruída. Se outra família entrar, a presença da máquina mantém a disputa até que o conflito seja resolvido.

Recrutar custa R$ 2 por capanga e instalar máquinas custa R$ 5 cada. Há três vagas de máquina por bairro. Use **Recrutar** para capangas e **Máquina** para máquinas. Cada tipo gasta uma ação. Dois capangas e uma máquina custam R$ 9 e duas ações.

A força básica é de 0, 1 ou 2 com chances iguais. O número de capangas limita a força. Os golpes diretos são simultâneos e retiram primeiro capangas e depois máquinas. Uma máquina sozinha não contra-ataca. O efeito de Sandra e depois o da milícia atingem os capangas sobreviventes sem conceder crédito de eliminação aos combatentes.

Contra uma família, o atacante recebe 1 ponto se sua força superar a defesa e mais 2 se retirar por dano próprio a última peça rival do bairro. Em combate direto contra a milícia, um acerto a remove e o ataque não dá pontos.

Ao final da rodada, cada capanga rende R$ 1, cada máquina com guarda rende R$ 3 e os negócios pagam os benefícios indicados. As rendas e os bônus de todos são calculados antes da chegada de reservas. Quem estiver sem capangas recebe um de reserva. Sem tropas nem bairros, é possível recrutar na base e receber um piso de R$ 2 no início do turno.

## Poderes dos bicheiros

- **Eurico** paga R$ 1 e uma ação por milícia. Cada bairro sob seu controle com capanga e milícia rende 1 ponto, até 2 por rodada.
- **Sandra** marca o próximo confronto entre duas outras famílias com capangas no bairro. Em duelos, ativa quando Sandra defende. A intervenção acrescenta até uma baixa de capanga a cada lado. Se não sobrar nenhum dos capangas envolvidos, ela recebe 3 pontos.
- **Chicão** rola dois dados ao atacar e recebe 3 pontos extras ao retirar diretamente quatro ou mais peças rivais. **Dona Beth** rola dois na defesa com capangas e recebe 1 ponto ao se defender sem perdas.
- **Simone** pode repetir um ataque contra família por R$ 5, sem ação, imediatamente após o ataque normal. Vitórias consecutivas no turno rendem 2 extras a partir da segunda. Empate, derrota, combate com a milícia e fim do turno encerram a sequência.
- **Tieta** ganha 1 prestígio se eliminar diretamente o último capanga rival do bairro. Trocar 2 prestígios por 1 na trilha reduz o total em 3, mas permite antecipar o encerramento.
- **Ceará** paga R$ 3 a menos no mercado e recebe 5 na trilha na primeira vez que completar cada cor. **Nilton** ganha R$ 3 por rodada e 1 ponto por negócio comprado.
- **Nelsinho** espia a primeira bola e ganha 3 pontos por acerto.

## Negócios

Abra **Negócios** para comparar as três empresas à venda. O painel informa o custo, o saldo depois da compra, os efeitos e os pontos que contam no placar final. Uma compra gasta uma ação. Para efeitos que atingem um rival, escolha o nome dele. Antes de comprar a Igreja de São Romário, selecione um bairro com capangas das duas famílias.

Em **Suas empresas**, confira os benefícios ativos e os já usados. A renda e o prestígio recorrentes entram no fim da rodada. O Castor Esporte Clube rende 1 de prestígio por rodada e vale 2 pontos finais. O Bar do Madureira dá 1 de prestígio ao comprar e vale 3 pontos finais. A Jamelli Motors dá um movimento gratuito uma vez e vale 3 pontos. O Barreto Táxi renova o movimento a cada rodada.

A **Igreja de São Romário** converte até três rivais no ato da compra. A **Laticínios Aires** também permite apenas uma conversão de até três. Escolha o alvo ao comprar ou clique em **Guardar**. Para usar depois, selecione um bairro com capangas seus e do rival e abra **Negócios**. A conversão guardada não custa ação nem se renova. Na aquisição de uma empresa rival, a renda e os efeitos recorrentes acompanham a empresa. Os efeitos de uso único ficam com o comprador original.

Cada rede de quatro empresas da mesma cor pode incluir uma coringa. Redes vermelhas e azuis dão 5 pontos, amarelas e pretas dão 10, verdes e rosas dão 15. O jogo aplica as coringas às redes de maior valor que podem ser completadas.

## TV Lagoa e vitória

O programa **Deu Zebra?** abre depois das jogadas rivais. A tela informa sua renda e a parcela que veio das empresas. Aposte R$ 1, 2 ou 5 fictícios ou passe. Com menos de dois participantes, ninguém paga.

O globo começa com 25 bolas numeradas, dez delas listradas. Sai uma bola por participante. Tente acertar quantas serão listradas. Os palpites são exclusivos e quem tem menos pontos escolhe primeiro. Em caso de empate, vale a ordem das famílias. Se você jogar com Nelsinho, a primeira bola já aparece revelada no placar antes do palpite. Inclua essa bola na sua previsão. O giro começa pela segunda bola. Escolha um dos números disponíveis para confirmar o palpite. Se não houver bolas suficientes para o próximo sorteio, o globo é reabastecido.

A revelação mostra o número, o animal e o tipo de cada bola. **Pular animação** ou **Esc** exibe o resultado imediatamente. A aposta e o pagamento ficam salvos mesmo se você fechar a janela durante a transmissão. Quem acerta recebe a banca mais o valor apostado. Se ninguém acertar, a banca acumula.

Atingir 15 pontos na trilha sinaliza a última rodada. Todos concluem seus turnos, a contabilização e o Bicho. A soma final considera trilha, prestígio, negócios, redes e classificação de caixa e bairros. O placar detalha cada categoria. Cada prestígio vale dois pontos. Desempate pela trilha e depois por quem chegou primeiro a 15. Persistindo empate, os líderes compartilham a vitória.

## Salvamento e projeto

Ao continuar uma partida antiga, as peças são preservadas. Em bairros com mais de três máquinas, no máximo três com guarda por família geram renda. A conversão disponível da Laticínios passa a ter um uso. Para Ceará, as redes ainda completas são usadas para estimar as cores já pontuadas, pois o salvamento antigo registra só a quantidade.

A partida TBS é salva no armazenamento local do navegador. Use o mesmo navegador, perfil e caminho para continuar. O salvamento usa uma chave própria; partidas da versão anterior em tempo real não são carregadas como partidas por turnos.

Os fontes permanecem na pasta [RTS](RTS) por compatibilidade de caminhos. Na pasta, use `npm test` para testar regras e partidas completas, `npm run build` para atualizar o arquivo jogável e `node check.js` para verificar a interface com Chrome no Windows.

Para gerar o HTML, mantenha os dois MP3 e a subpasta Estudio dentro de Trilha, ao lado de RTS. Em uma cópia sem dependências, execute `npm ci` em RTS. Depois, use `npm run build`. A versão do Windows também gera o executável quando o compilador do .NET Framework está instalado.

O modelo editável está em [Globo.blend](RTS/Globo.blend). O jogo incorpora [Globo.glb](RTS/Globo.glb). Para mudar o modelo, mantenha os nomes iniciados por Tambor e Manivela e o eixo de rotação X ao exportar. Depois gere o HTML novamente. O script [globo.py](RTS/globo.py) reconstrói o modelo no Blender. Os arquivos prontos dispensam o Blender para jogar.

Os testes de regras e efeitos rodam com `npm test`. Use `npm run interface` para verificar a interface, o mapa, as empresas, a TV e o som em perfis temporários do Chrome no Windows.

Jogo original de Felipe Almeida, Glória Campêlo, Gustavo Azevedo e Ian Barreto. Arte das cartas e desenho do tabuleiro conforme os materiais fornecidos pelos autores.
