# HUD da partida

Pensado para **16:9 e 21:9**. Faz parte do teatro: nada de cartão genérico por cima do mapa.
Referência: `turma/referencia/tudo-junto/hud/`.

## Peças

| Peça | Onde | Mostra |
|---|---|---|
| Varal | Topo, de ponta a ponta | Todos os jogadores pendurados na ordem da vez, com nome e dinheiro |
| Vez | Embaixo à esquerda | Quem joga, grande, saindo de um ingresso: profissão, dinheiro, posição |
| Roleta | Embaixo à direita | É o próprio botão de jogar; some enquanto a pessoa anda |
| Minimapa | Acima da roleta | A ilha com a turma em pontos |
| Placa | Canto de cima à esquerda | Rodada |
| Setas | Embaixo, no centro | Só na bifurcação |

O número de casas que faltam aparece em cima do personagem, no mapa.

## Medida

- Uma unidade só, `--u`: vale 1 quando a tela tem 720 de altura. O HUD cresce com a **altura**, nunca com a largura.
- A largura extra do 21:9 vira mapa e palco. O varal se espalha, o minimapa abre e as peças de baixo se afastam da borda.
- No 16:9, o minimapa é só um botão.
- A **letra** mede por `--t`: é o `--u` vezes a opção "Letra", e para de encolher perto de 12 px. Tamanho de peça usa `--u`; texto usa `--t`.
- As escolhas ficam no meio do que sobra ao lado do ingresso, nunca em cima dele.
- No celular em pé, o varal cabe sempre em duas fileiras.
- `Formato da tela` nas configurações prende em 16:9 ou 21:9, com faixas pretas, para testar em qualquer monitor.

## Reação

- Ganhou: a cara ri, o cartão balança para cima e o valor sobe em verde.
- Perdeu: a cara fecha, o cartão treme e o valor desce em vermelho.
- Líder isolado usa coroa. Em empate, ninguém usa.
- Dinheiro corre até o valor novo; não troca de repente.

## Placar coberto

Depois da primeira chegada, um rato passa puxando um pano sobre o varal: os valores viram "R$ ???" e a coroa some. No online, só o próprio total continua à mostra, no ingresso da vez. Regra em `docs/game-design/regras.md`.

## Nas cenas

O HUD inteiro sai de cena. Ficam só Zoar, Ajudar, Pular e pausa.

## Atalhos

Espaço gira. M abre o mapa. ← e → escolhem o caminho. Z zoa, X ajuda, S pula, Esc pausa.

## Regras

- Uma peça por arquivo. Nenhuma conhece a outra: todas só leem o estado da partida.
- O centro da tela é do jogo. Nenhuma peça fixa entra ali.
- Cabem 12 no varal: passando de 9, o cartão encolhe antes de cortar o nome.
