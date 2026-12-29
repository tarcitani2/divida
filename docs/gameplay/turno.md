# Turno na prática

O que a tela faz em cada momento. A regra está em `docs/game-design/regras.md`.

## Estados

`esperando → andando → (escolhendo) → fechando → montando → plateia → resultado → voltando → esperando`

| Estado | Duração | O que se vê |
|---|---|---|
| Esperando | Livre | Câmera em quem está na vez, que acena de vez em quando |
| Andando | 4,4 unidades de trilha por segundo | Passo a passo, pulando de casa em casa |
| Escolhendo | Livre | Para na bifurcação com dois botões |
| Fechando | 0,7 s | Cortina fecha; ratos empurram |
| Montando | 2,3 s | Ratos montam o cenário e se dão mal |
| Plateia | 4 s | Barra vermelha correndo; todos zoam ou ajudam |
| Resultado | 4,8 s | Cena termina, valor aparece, fala final |
| Voltando | 0,7 s | Cortina abre no próximo jogador |

Um turno sem decisão leva cerca de 17 segundos; na prática, conte 25. Nessa conta, já com os minigames: 4 pessoas, 50 min; 9 pessoas, 1h50; 12 pessoas, 2h25. Mesa cheia passa das 2 horas, e a votação existe para isso.

## Câmera

- Segue quem está na vez com atraso suave, zoom 1,6 parado e 1,42 andando.
- "Ver mapa todo" afasta para 0,285 e volta ao girar a roleta.
- Nunca mostra o vazio fora do mar.

## Vários na mesma casa

Quem está na vez fica na frente; os outros formam fileiras atrás, sem esconder o símbolo da casa.

## Pular

Quem está na vez pode pular a cena. Pular mostra o resultado na hora e nunca muda o valor.
