# Poses dos amigos

Um esqueleto só para amigos e genéricos, em `src/tela/personagens/boneco.ts`. Cada pose é um arquivo em `src/tela/personagens/poses/`; pose nova vale para todos na hora.

## Formato

| Campo | Sentido |
|---|---|
| `bra` | Ângulo do braço esquerdo e direito; 0 = para baixo, positivo = para fora, em radianos |
| `cot` | Dobra do cotovelo, somada ao braço |
| `mao` | `punho`, `aberta` ou `aponta` |
| `cara` | `sorriso`, `riso`, `oh`, `triste` |
| `tomba` | Inclinação do corpo |
| `pulo` | Altura do pulo |
| `curva` | Quanto o tronco dobra para a frente |
| `frente` | Os dois braços passam pela frente |
| `passo` | Fase da passada: levanta um pé de cada vez |

Braço de 16,5 unidades, antebraço de 14. O braço direito passa por trás do corpo; o esquerdo, pela frente.
Por isso, mão perto do rosto usa sempre o **esquerdo**: o direito some atrás da cabeça.

## Lista

`parado`, `anda`, `acena`, `comemora`, `soco`, `danca`, `desespero`, `raiva`, `ombros`, `murcho`, `aponta`, `cima`, `zoa`, `palmas`, `torce`, `raspa`, `dirige`, `pensa`, `caido`

## Jeito de cada um

A mesma situação rende reações diferentes conforme a pessoa.

| Momento | Opções |
|---|---|
| Ganhou | `comemora`, `soco`, `danca` |
| Perdeu | `murcho`, `desespero`, `raiva` |
| Plateia torcendo | `palmas`, `torce` |
| Plateia zoando | `zoa`, `aponta`, `danca` |

Hoje a escolha é por ordem na lista. Trocar pelo jeito real de cada amigo quando a pessoa definir.

## Limites conhecidos

- Joelho não dobra e ninguém senta de verdade: a cena esconde as pernas.
- `caido` existe e ainda não foi usada em cena.
- Rosto estica ou achata até 8%, e a cabeça nunca entorta: só o tronco curva.
