# Música

## Tema

Uma melodia curta, de 4 a 6 notas, que dá para assobiar. Aparece em tudo: título, zonas, vitória, derrota. É o que faz o jogo soar como um jogo só.
**Proposta, à espera de a pessoa ouvir e aprovar:** ré, fá, lá, sol sustenido, lá. Ré menor, 100 batidas por minuto, 16 compassos.
Tuba, cavaquinho, pandeiro e assobio. Volta par com melodia; volta ímpar só com a base e a sanfona.

## Onde está

Tudo gerado na hora, em `src/tela/som/musica/`: `partitura.ts` tem as notas, `banda.ts` os instrumentos, `faixas.ts` um compasso de cada faixa e `toca-discos.ts` marca o tempo. Quem chama usa `som.musica('mapa')`.

## Faixas

| Id | Onde | Clima |
|---|---|---|
| `tema-titulo` | Título e menus | Bandinha chegando de longe |
| `mapa` | Partida | Base igual em toda a ilha e uma camada por zona: samba-rock no Centrão, dedilhado na Praia, cuíca no Morro, viola e sanfona na Roça |
| `palco-tensao` | Antes da virada | Só tuba e prato; sobe meio tom por compasso |
| `minigame` | Minigames | Galope de circo |
| `loading` | Loadings | O mesmo galope no piano desafinado |
| `final-suspense` | Final | Rufo e tuba, sem melodia |
| `final-festa` | Final | Tema inteiro, banda completa |

## Vinhetas curtas

Até 2 s, tocadas por cima: ganhou, perdeu, reviravolta, profissão nova, ultrapassagem no ranking, revelação do nome. Todas citam o tema.

## Camadas

A música do mapa tem um andamento e um tom só. Quando a vez passa para alguém de outra zona, o compasso seguinte já sai com os instrumentos de lá, sem corte.

## Duas horas sem enjoar

- A cada oito voltas, dois minutos e meio, a banda descansa duas: ficam só carros, ondas, cachorro ou grilos, conforme a zona.
- A melodia não toca em toda volta do laço; no mapa, entra em uma de cada quatro.
- No palco, a música do mapa abaixa e abafa em 0,3 s. Volta de onde parou, não do começo.
- Enquanto alguém pensa, a música nunca apressa.

## Ambiente

Um por zona, baixinho: rua à noite, mar, conversa ao longe com cachorro, grilos. Laços de 30 a 60 s.
