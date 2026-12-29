# Título e voo sobre a ilha

Atrás de todos os menus, uma câmera de drone dá a volta na ilha, em 360 graus. **Sem personagens** no mapa.
Referência funcionando: `turma/referencia/tudo-junto/voo.js`.

## Quando atualizar

**Só perto do lançamento.** O mapa ainda vai mudar muito; refazer o voo a cada mudança gasta token à toa.
Até lá, use o voo atual como está. Quando chegar a hora:

1. Rode `node ferramentas/arte/assa-voo.cjs <pasta>`: ela refaz `voo-chao.webp`, a ilha vista de cima.
2. As casas, árvores, passarela e barcos são lidos do próprio mapa e se atualizam sozinhos.
3. Confira os quatro enquadramentos e o peso.

## Como funciona

| Camada | Como é feita |
|---|---|
| Chão | Uma imagem vista de cima, deitada em 3D |
| Barranco e passarela | Geometria simples, com espessura |
| Casas, árvores, placas | Recortes de papel em pé, sempre virados para a câmera |
| Mar | Calculado: raso perto da costa, espuma que vai e vem, reflexo da lua |
| Céu | O mesmo do teatro, enrolado em volta |
| Nuvens | Penduradas em barbante |
| Farol | Facho girando |

- Uma volta leva 88 s. Cada menu pede um enquadramento, e o drone voa até ele sem corte.
- A resolução cai sozinha se a máquina não acompanhar.
- Sem WebGL 2, entra o fundo calmo do teatro.
- Com "reduzir movimento", a câmera para.
- O voo desliga durante a partida.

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
- Código de referência: `turma/referencia/tudo-junto/menus/pecas/letreiro.js`.
