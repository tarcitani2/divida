# Fase 3: mapa

A trilha em texto vira a ilha desenhada, com a turma andando nela.
Leia antes: `docs/visual/mapa.md`, `docs/telas/hud.md`, `docs/gameplay/turno.md`, `docs/arquitetura/performance.md`.

## Entra

1. **Oficina**: `npm run pinta` pinta a ilha a partir de `conteudo/mapa.json` e grava em `arte/folhas/` o chão em quatro partes, uma folha de peças e as medidas. O jogo não pinta nada.
2. **Ilha maior**: 128 casas em quatro trechos, 102 pela rua e 94 pela passarela, que cruza por cima da rua.
3. **Câmera** que segue quem está na vez, e o mapa todo com M.
4. **Peões**: os 12 bonecos genéricos, cada um com um enfeite próprio, para reconhecer sem depender da cor.
5. **Roteiro**: a tela encena o que o servidor contou, uma coisa por vez. Atrasou três jogadas? Pula para o estado atual.
6. **HUD**: varal, ingresso da vez, roleta, minimapa, placas de escolha, votação, prazo e pausa.
7. **Cartaz** com o resultado da casa, no lugar do palco, que entra na Fase 5.

## Não entra

Molas e poses, palco, ratos, sons, menus novos, zonas extras.

## Pronto quando

- Uma partida inteira no mapa, sem erro no console, em 16:9, 21:9 e celular em pé.
- O desenho confere com `conteudo/mapa.json`: um teste falha se alguém mudar o mapa e esquecer de pintar.
- Quem pediu "reduzir movimento" joga sem as animações.
- O tempo da animação não come o prazo de quem joga.
