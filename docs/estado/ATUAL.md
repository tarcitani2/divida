# Estado atual

Substitua este texto ao fim de cada tarefa. Máximo de 40 linhas.

**Atualizado em:** 29/12/2026

## Onde estamos

Planejamento fechado o bastante para começar. Existem documentação e protótipos; **não existe código do jogo**.

## O que já está aprovado em protótipo

- `turma/referencia/tudo-junto/`: abertura, título com voo em 3D, menus brancos com som, loadings, mapa, HUD, profissão no tabuleiro, palco com plateia e cerimônia final num fluxo só. **É a referência principal**, aprovada; faltam ajustes finos.

- `arte/biblioteca/`: 52 peças catalogadas, tiradas dos protótipos. Situações já têm montagem em JSON.

Os protótipos são referência de resultado. O código deles não segue a arquitetura e não deve ser copiado inteiro.

## Próxima tarefa sugerida

Antes do primeiro commit, leia `docs/receitas/commit.md` e ligue a checagem.

Fase 1, especificada em `docs/fases/fase-1.md`. Os valores provisórios já estão em `conteudo/economia.json`.

## Não testado

- Celular de verdade (só simulado no navegador).
- Som: só os menus soam, gerados na hora e provisórios. O resto está planejado em `docs/som/`.
- Voo do menu com placa de vídeo e em celular de verdade.
- As montagens em JSON: nenhum código as lê ainda.
- Curvar o tronco com malha no PixiJS. No protótipo, curvar por fatias funcionou sem entortar o rosto.
- Doze jogadores na mesma tela (testado com nove).
- Fluidez em 21:9 com placa de vídeo. Sem placa, o protótipo fez cerca de 30 quadros por segundo.
- Qualquer partida em duas redes diferentes.
