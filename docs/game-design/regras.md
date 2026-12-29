# Regras

Fonte única das regras. O que não está aqui está em `docs/estado/ABERTO.md`.

## Preparação

1. De 2 a 12 jogadores escolhem um personagem da turma. Ninguém repete. Hoje há 9: o limite real é o número de personagens prontos.
2. Cada um recebe o dinheiro inicial. **Ninguém começa com profissão.**
3. A ordem de jogada é sorteada e mostrada a todos.
4. Todos começam na largada.

## Turno

1. Quem está na vez gira a roleta: 1 a 6.
2. Anda o número sorteado. Na bifurcação, para e escolhe o caminho; o resto do movimento continua.
3. A casa onde parou acontece no palco.
4. O resultado é aplicado e a vez passa.

## Tipos de casa

| Símbolo | Tipo | Como resolve |
|---|---|---|
| ? | Sorte | A situação já vem com o resultado |
| $ | Aposta | A pessoa escolhe entre o seguro e o arriscado |
| ?! | Mista | Escolhe, e a sorte decide o tamanho do efeito |
| ↻ | Reviravolta | Efeito maior, com peso para quem está atrás |
| a definir | Dia de Pagamento | Paga o salário a quem para **ou só passa** por ele |
| a definir | Profissão | Só nas primeiras casas; sorteia no palco |
| a definir | Minigame | A mesa inteira joga. Ver `docs/game-design/minigames.md` |

## Reviravolta

- Olha a posição no patrimônio, não o dinheiro absoluto.
- Quem está no terço de baixo tem chance maior de efeito bom.
- **No trecho final** há mais casas dessas, o ganho é maior e a ajuda a quem está atrás também.
- Quem está na frente pode perder uma parte, nunca tudo.
- Os pesos ficam em `conteudo/economia.json`.
- **Faixas com pouca gente:** o de baixo e o de cima têm um terço dos jogadores cada, arredondado para baixo e nunca menos de um. Com 2, é um em cada ponta. Empatado com alguém de outra faixa conta como meio.

## Aposta e mista

- **Aposta:** o seguro paga pouco e sempre; o arriscado ganha muito ou perde. Na média, os dois valem parecido: escolher é gosto, não conta.
- **Mista:** a pessoa escolhe entre cauteloso e ousado, e a sorte tira um valor dentro da faixa escolhida.

## Dois caminhos

- **Passarela:** 8 casas mais curta, só um punhado de casas calmas e **tudo vale em dobro**, para o bem e para o mal, em Sorte, Aposta e Mista. Sem pagamento.
- **Rua de baixo:** mais longa e tranquila, com quatro pagamentos.

## Profissão

Sorteada no palco, nas primeiras casas do tabuleiro, nunca nos menus. No protótipo, a primeira parada de cada um já sorteia, sem repetir entre os jogadores. Quem já tem profissão e cai de novo numa casa dessas joga como Sorte. Como ninguém repete, a lista precisa de pelo menos 12. Depois de sorteada, muda valores e abre ou fecha situações durante a partida inteira, para o bem e para o mal.

## Dinheiro e dívida

- Faltou dinheiro para pagar? O jogo empresta a diferença na hora, com juros. O saldo nunca fica negativo e ninguém é eliminado.
- **Patrimônio** = dinheiro + bens − dívidas. A dívida é descontada no patrimônio.

## Placar coberto

Quando o **primeiro** chega ao fim, os ratos cobrem com um pano o dinheiro de todos, e a coroa some. O valor de cada situação ainda aparece; o total, não. Só o pódio revela.
No online, cada um continua vendo o próprio total. O servidor não envia o dos outros, para ninguém espiar. Tela dividida por duas pessoas ou mais não mostra total nenhum.

## Fim da partida

1. A trilha é um caminho único, com começo e fim. Não precisa de número exato para chegar.
2. Quem chega ganha um bônus, conforme a ordem, e passa a só assistir.
3. Com **três no fim**, abre a votação: se mais da metade dos jogadores **conectados** quiser, a partida acaba quando o turno atual terminar. O voto pode mudar, e a votação continua aberta.
4. Sem votação aprovada, a partida segue até todos chegarem. Com dois ou três jogadores, é sempre assim.

## Vitória

Maior patrimônio de **todos**, inclusive de quem ainda estava na trilha. Chegar primeiro dá bônus, não a vitória. Empate: divide o pódio.

## Sorteio

Toda sorte sai de uma semente guardada na partida. Mesma semente e mesmas escolhas dão o mesmo jogo; é assim que os testes funcionam.
