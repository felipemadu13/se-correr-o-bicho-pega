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

Para jogar offline, abra o arquivo Jogar.html gerado na raiz. Em Windows, o build também gera Jogar.exe se o compilador do .NET Framework estiver instalado.

- RTS/game.js — regras, IA e estado.
- RTS/main.js — interface e controles.
- RTS/city.js, RTS/arena.js — cidade e animações de batalha.
- RTS/Nelsinho/ — fontes dos modelos de personagens.
- RTS/cards.js, RTS/map.js — cartas e bairros.
- Trilha/ — áudio usado pelo jogo.

Os modelos usados na partida estão em [RTS/bicheiros-3d](RTS/bicheiros-3d) e [RTS/modelos](RTS/modelos). O build incorpora esses arquivos ao HTML para jogar offline.

## Publicar no GitHub Pages

Na pasta RTS, rode `npm run site`. O comando guarda o arquivo independente em `dist/Jogar.html` na raiz do projeto e gera `Jogar.html` para o site. A edição online carrega modelos e áudios de `RTS` e `Trilha` pelo mesmo servidor. Para testar o site, use um servidor HTTP na raiz do repositório. Para testar a edição independente com `npm run interface`, rode `npm run build` antes dos testes.

## Colaborar

Crie uma branch para a alteração, rode os testes, gere a versão do site com `npm run site` e envie um pull request incluindo o arquivo gerado. O GitHub Pages publica a versão da branch principal. Não envie node_modules, executáveis, salvamentos ou arquivos temporários.

O projeto mantém os créditos originais. Nenhuma licença de redistribuição adicional é concedida por este README.