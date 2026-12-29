# Poses dos amigos

Um esqueleto só para os nove. Pose nova vale para todos na hora.

## Formato

| Campo | Sentido |
|---|---|
| `bra` | Ângulo do braço esquerdo e direito; 0 = para baixo, positivo = para fora, em radianos |
| `cot` | Dobra do cotovelo, somada ao braço |
| `mao` | `punho`, `aberta` ou `aponta` |
| `boca` | Cara: `sorriso`, `riso`, `oh`, `triste` |
| `tomba` | Inclinação do corpo |
| `pulo` | Altura do pulo |

Braço de 16,5 unidades, antebraço de 14. O braço direito passa por trás do corpo; o esquerdo, pela frente.
Por isso, mão perto do rosto usa sempre o **esquerdo**: o direito some atrás da cabeça.

## Lista

`parado`, `acena`, `comemora`, `soco`, `danca`, `desespero`, `raiva`, `ombros`, `murcho`, `aponta`, `cima`, `zoa`, `palmas`, `torce`, `raspa`, `dirige`, `pensa`, `caido`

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
- Braços, tronco e altura já usam molas em `turma/referencia/tudo-junto/turma.js`.
