# Minigames

Treze casas da ilha são minigames: a mesa inteira joga ao mesmo tempo. **Os três são provisórios**, à espera de a turma jogar.

## Os três

| Jogo | Como é | Onde está o caos |
|---|---|---|
| **Batata quente** | A bomba passa de mão em mão. Aperte para jogar no vizinho; apertou antes de ela chegar, a mão trava por 1,2 s | Ninguém vê o tamanho do pavio |
| **Pega o ônibus** | Segure para correr, solte para respirar. Fôlego cheio é tombo | O chão é diferente para cada um, a cada passo |
| **Racha a conta** | Pagar ou fugir, em segredo | O garçom pega um fujão ao acaso; se todos fogem, todos pagam |

Saem em rodízio, para não repetir. **Racha a conta** não entra quando duas pessoas ou mais dividem uma tela.

## Regras

| Item | Valor |
|---|---|
| Duração | Até 16 s, mais 5 s de explicação com um rato demonstrando |
| Controle | Um botão por pessoa: Espaço no online; A, F, J e L no mesmo PC |
| Prêmio | R$ 500, 300 e 150 para os três primeiros. O último perde 150. Empatados dividem os prêmios dos lugares deles |
| Conta | Valores próprios, em `economia.json` |

- Quem é bom ganha mais vezes, não sempre. Perder custa pouco; o castigo é visual.
- É a **única exceção** à regra de que quem está fora da vez não mexe no resultado.
- Quem está desconectado fica de fora, sem prêmio nem castigo. Com menos de dois conectados, o jogo segue sem disputa.

## Como funciona

1. A regra de cada um fica em `src/regras/minigames/`, com o mesmo contrato: cria, gesto, passa o tempo, acabou, mostra e premia. Sem relógio e com sorteio de fora, para dar para testar.
2. `src/servidor/rodada.ts` conduz ao vivo e conta o estado dez vezes por segundo. **O servidor decide.** O tamanho do pavio e a escolha secreta nunca vão para as telas.
3. A tela só mostra: `src/tela/minigames/`, um arquivo por jogo, com cortina, explicação, botões e prêmios em comum.
4. Nada depende de reflexo exato. A batata fica pelo menos 0,35 s em cada mão, para todas as telas verem.

## Para criar outro

Um arquivo na regra, uma vista em `src/contratos/minigame.ts`, um arquivo na tela e uma linha em cada `index.ts`. Ideias: um contra a mesa (quem caiu enfrenta o resto) e dupla improvável (o primeiro e o último jogam juntos).
