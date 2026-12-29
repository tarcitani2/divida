# Música

## Tema

Uma melodia curta, de 4 a 6 notas, que dá para assobiar. Aparece em tudo: título, zonas, vitória, derrota. É o que faz o jogo soar como um jogo só.
**Proposta tocando no protótipo, à espera de aprovação:** ré, fá, lá, sol sustenido, lá. Ré menor, 100 batidas por minuto, 16 compassos.
Tuba, cavaquinho, pandeiro e assobio. Volta par com melodia; volta ímpar só com a base e a sanfona. Está em `turma/referencia/tudo-junto/som/musica.js`.
Nada de outra faixa antes de aprovar esse tema.

## Faixas

| Id | Onde | Clima | Tamanho |
|---|---|---|---|
| `tema-titulo` | Título e menus | Bandinha chegando de longe | 60 a 90 s, em laço |
| `mapa-centrao` | Centrão | Samba-rock apressado, buzininha no ritmo | 90 s ou mais |
| `mapa-praia` | Praia | Sossegado, cavaquinho e escova | 90 s ou mais |
| `mapa-morro` | Morro | Partido alto, cuíca e pandeiro | 90 s ou mais |
| `mapa-roca` | Roça | Viola, sanfona e moringa | 90 s ou mais |
| `palco-tensao` | Antes da virada | Só baixo e prato de leve, em laço | 8 s |
| `minigame` | Minigames | Galope de circo | 20 s |
| `loading` | Loadings | Galope no piano desafinado; acelera com o embalo | 10 s |
| `final-suspense` | Final | Rufo e tuba, sem melodia | Em laço |
| `final-festa` | Final | Tema inteiro, banda completa | 60 s, em laço |

São 10 faixas. Para a primeira versão bastam quatro: `tema-titulo`, uma única de mapa, `palco-tensao` e `final-festa`.

## Vinhetas curtas

Até 2 s, tocadas por cima: ganhou, perdeu, reviravolta, profissão nova, ultrapassagem no ranking, revelação do nome. Todas citam o tema.

## Camadas

As músicas de mapa têm o mesmo andamento (100 batidas por minuto) e o mesmo tom. Assim a troca de zona é só trocar camadas, sem corte:

- **Base:** baixo e percussão, sempre.
- **Zona:** instrumento da região, entra em 2 s quando a peça muda de zona.
- **Tensão:** entra na última rodada.

## Duas horas sem enjoar

- Depois de 2 a 3 minutos no mapa, a música descansa: 30 a 60 s só com o ambiente.
- A melodia não toca em toda volta do laço; em metade delas fica só a base.
- No palco, a música do mapa abaixa e abafa em 0,3 s. Volta de onde parou, não do começo.
- Enquanto alguém pensa, a música nunca apressa.

## Ambiente

Um por zona, baixinho: rua à noite, mar, conversa ao longe com cachorro, grilos. Laços de 30 a 60 s.
