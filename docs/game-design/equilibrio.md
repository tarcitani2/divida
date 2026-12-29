# Equilíbrio

Medido com `npm run simula`: milhares de partidas, com escolhas ao acaso e depois com jeitos fixos de jogar. Os valores ficam em `conteudo/economia.json`.

## As perguntas

| Pergunta | Alvo | Hoje |
|---|---|---|
| Quem está em último na metade ainda vence? | Metade do justo ou mais | 18% com 4 (justo: 25%); 6% com 9 (justo: 11%) |
| Alguma profissão é a melhor? | Até 1,5 vez a média | De 0,98 a 1,03 da média |
| Começar antes ajuda? | Não | Primeiro vence 1,07 vez o justo |
| Existe um jeito certo de jogar? | Não | Rua ou passarela, seguro ou arriscado: de 0,95 a 1,10 vez o justo |
| A dívida aparece? | Um em cada quatro | 25% terminam devendo com 4; 23% com 9 |
| Quem chega primeiro já ganhou? | Não | 31% com 4 |

## O que mudou na calibragem

- **Dinheiro inicial de R$ 2.000 para R$ 1.000.** Antes, só 2% terminavam devendo, num jogo chamado (Dí)vida.
- **Aposta:** seguro de 200 para 50; arriscado de +900 ou −500 para +1.000 ou −900. Na média, os dois valem o mesmo.
- **Mista:** faixas em volta de zero, de 250 no cauteloso e 1.000 no ousado.
- **Reviravolta:** pesa mais. Ajuda quem está atrás com mais frequência e tira de 15% a 40% de quem está na frente.
- **Minigame:** empatados dividem os prêmios dos lugares que ocupam. Antes, cada sobrevivente da Batata quente ganhava o prêmio cheio, e mesa grande enriquecia.

## Duração estimada

Com cenas inteiras e sem ninguém pensando muito: 35 min com 4, 53 com 6, 1h20 com 9 e 1h45 com 12. Na prática, some uns 40%.

## Mudar um valor

1. Mude em `conteudo/economia.json` e rode `npm run simula`.
2. Os testes de regra usam valores próprios e não quebram. O de equilíbrio, em `src/servidor/conteudo.test.ts`, avisa se a dívida sumir, se alguém dominar ou se quem está mal não tiver volta.

## Noite de teste

A simulação não sabe se é divertido. Durante a partida, anote:

- Que cena fez rir, e qual ninguém entendeu.
- Em que momento alguém pegou o celular.
- Se alguém reclamou da regra, e não do azar.
- Se algum minigame pareceu injusto por causa da internet.
- Quanto tempo durou, e se alguém quis votar para encerrar.
- Se a música cansou.
