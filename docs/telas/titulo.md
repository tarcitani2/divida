# Título e voo sobre a ilha

Atrás de todos os menus, uma câmera de drone dá a volta na ilha, em 360 graus. **Sem personagens** no mapa.
Código: `src/tela/mapa/voo.ts`.

## Quando atualizar

Sozinho: o voo usa as mesmas peças e posições da ilha do jogo. `npm run pinta` refaz também `arte/folhas/planta.webp`, a ilha vista exatamente de cima.

## Como funciona

| Camada | Como é feita |
|---|---|
| Chão | A planta, deitada em perspectiva |
| Casas, árvores, passarela, barcos | Os recortes do mapa em pé, sempre virados para a câmera, do mais longe para o mais perto |
| Mar | Uma cor só até o horizonte, com névoa na linha |
| Céu e lua | Os do teatro, girando junto com a câmera |

- Uma volta leva 88 s. Cada menu pede um enquadramento, em `src/tela/inicio.ts`, e o drone voa até ele sem corte.
- Com "reduzir movimento", a câmera para.
- O voo desliga na partida e no final.

## Código secreto

Os amigos começam escondidos. **↑ ↑ ↓ ↓ ← → ← → B A** na tela inicial libera todos; quem não tem setas usa **W W S S A D A D B A**, e dá para misturar.

- Cada acerto acende uma lâmpada e toca uma nota mais aguda. Errou, tudo apaga.
- No celular: deslizar o dedo nas oito direções; o B e o A aparecem na tela para tocar.
- Só vale no título. Do menu principal, "Tela inicial" ou Esc volta para lá.
- O PC lembra. Repetir o código repete só a festa.

**A estreia** dura 9 segundos: a luz cai, os nove despencam um a um, com o nome, à frente de um facho da própria cor, dois ratos trazem a faixa pela corda bamba e todos pulam com confete. Enter, Esc, espaço ou toque pula, mas só depois do primeiro segundo: muita gente termina o código com Enter. As outras teclas não fazem nada, para quem mexe no volume ou grava a tela. Com "reduzir movimento", a cena fica parada, com o botão "Continuar". Em pé, a turma se divide em duas filas.

Código: `src/tela/nucleo/codigo.ts` (sequência), `src/tela/menus/titulo/segredo.ts` (teclas, dedo e lâmpadas) e `src/tela/menus/titulo/estreia.ts` (a festa). Mexeu neles? `npm run navegador`.

## Letreiro

O nome tem *vida* dentro de *dívida*, e também de *dúvida*. Os ratos contam isso, uma vez por abertura do jogo:

1. Aparece só **vida**.
2. Um rato entra empurrando **(Dú)**, que encosta e leva a palavra junto.
3. Outro corre por cima e acerta o **ú** na marretada: ele cai rolando.
4. O **í** despenca no lugar e quica. **(Dí)vida.** O rato comemora e vai embora.

Dura 9 segundos. Voltou ao título depois? O letreiro já nasce pronto, com um rato passeando em cima.

- Tudo branco, contorno escuro, letras balançando. No menu, a versão pequena não tem piada.
- Escreve-se sempre **(Dí)vida**, com maiúscula no D e parênteses. Leitor de tela lê "(Dí)vida, da SZ Boys".
- A letra trocada é mais estreita: o vão acompanha, senão sobra buraco.
- Código: `src/tela/menus/pecas/letreiro.ts`.
