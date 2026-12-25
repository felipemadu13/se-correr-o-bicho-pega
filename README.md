# Se Correr o Bicho Pega — Lagoa de Maio

Adaptação digital do jogo de tabuleiro original de Felipe Almeida, Glória Campêlo, Gustavo Azevedo e Ian Barreto. Estratégia por turnos em uma cidade fictícia brasileira de 1987, com mapa 3D, personagens animados e adversários controlados pelo computador.

## Jogar

[Abra o jogo no navegador](https://felipemadu13.github.io/se-correr-o-bicho-pega/).

A partida fica salva no navegador de cada jogador. Esta versão tem partidas individuais contra a IA. As regras estão em [Como jogar](Como%20jogar.md).

## Desenvolver

Instale Node.js e Git. Clone este repositório e, na raiz, execute:

```sh
cd RTS
npm ci
npm test
npm run build
```

Abra o arquivo Jogar.html gerado na raiz. Em Windows, o build também gera Jogar.exe se o compilador do .NET Framework estiver instalado.

- RTS/game.js — regras, IA e estado.
- RTS/main.js — interface e controles.
- RTS/city.js, RTS/arena.js — cidade e animações de batalha.
- RTS/Nelsinho/ — fontes dos modelos de personagens.
- RTS/cards.js, RTS/map.js — cartas e bairros.
- Trilha/ — áudio usado pelo jogo.

Os modelos GLB dos personagens são gerados a partir dos fontes com `node export-bicheiros.js` (na pasta RTS). O jogo já renderiza esses personagens sem precisar dos GLBs exportados.

## Colaborar

Crie uma branch para a alteração, rode os testes, gere o novo Jogar.html e envie um pull request incluindo o arquivo gerado. O GitHub Pages publica a versão da branch principal. Não envie node_modules, executáveis, salvamentos ou arquivos temporários.

O projeto mantém os créditos originais. Nenhuma licença de redistribuição adicional é concedida por este README.