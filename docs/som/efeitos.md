# Efeitos

A lista completa fica em `conteudo/som/eventos.json`, uma linha por evento, com o estado de cada um: `falta`, `rascunho` ou `pronto`.

## Biblioteca, como na arte

Efeito é genérico e reaproveitável: `pancada-lata`, não `carro-do-fulano`. A situação escolhe pelo nome. **Procure antes de criar**: `node ferramentas/arte/procura.mjs --som pancada`.

## Famílias

| Família | Exemplos | Variações |
|---|---|---|
| `passo` | Amigo, rato, por piso | 4 |
| `pancada` | Papel, madeira, lata, mole | 4 |
| `elastico` | Estica, volta, treme | 3 |
| `voo` | Assobio subindo, descendo, passando | 3 |
| `corda` | Puxa, range, solta | 3 |
| `cortina` | Abre, fecha | 2 |
| `papel` | Vira, rasga, carimba | 3 |
| `dinheiro` | Ganha pouco, ganha muito, perde | 3 |
| `roleta` | Clique do pino, para, resultado | 1, com tom variando |
| `plateia` | Ri, "ooh", palmas, vaia, grilo | 3 |
| `rato` | Guincho feliz, bravo, tonto; resmungo | 5 |
| `menu` | Passa, escolhe, volta, erro | 1 |

## Contra a repetição

Som repetido igual vira tortura. Todo efeito frequente:

1. tem de 3 a 5 variações e nunca repete a última;
2. muda o tom em até 6% e o volume em até 2 dB a cada vez;
3. tem limite de cópias ao mesmo tempo, definido em `max`.

## Anatomia de uma pancada

| Parte | Quando | Som |
|---|---|---|
| Aviso | −0,4 s | Assobio ou rangido |
| Vazio | −0,1 s | Nada |
| Tranco | 0 | Grave curto e o material |
| Resto | 0,05 a 1 s | Mola, caquinho, um parafuso rolando |
| Reação | 0,3 s | Voz do personagem, depois a plateia |

O **parafuso rolando** é a segunda piada. Quase sempre vale.

## Ligado ao movimento

O som nasce do movimento, não de um relógio à parte:

- cada movimento pronto avisa o som na hora da pancada, com o peso da peça;
- a energia da mola vira volume e tom: tranco maior, som mais grave e alto;
- passo toca quando o pé encosta, não a cada tantos segundos.

## Sempre com par visual

Nenhuma informação existe só no som. Sua vez, tempo acabando, erro: tudo aparece na tela também.
