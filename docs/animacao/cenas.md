# Cenas

A cena padrão é **montada, não programada**: o arquivo da situação diz quais peças prontas usar e um montador único faz o resto.

## Montagem

```json
"montagem": {
  "cenario": "sala",
  "objetos": [
    { "peca": "geladeira", "x": 330, "y": 340 },
    { "peca": "boleto", "movimento": "cai-do-alto", "virada": true }
  ],
  "ator": { "antes": "pensa", "susto": "desespero", "depois": "murcho" },
  "som": { "virada": "pancada-papel" }
}
```

- Sem `ator.depois`, a pessoa reage do jeito dela, conforme ganhou ou perdeu.
- `x` e `y` dizem onde a peça descansa. `escala` aumenta; `depois` troca a peça na virada; `rodas` prende peças que giram; `leva` põe o ator dentro.
- Sem `movimento`, o objeto fica atrás do ator; com ele, na frente. `ator.x` muda o lugar do ator.
- `cenario`: um arquivo de `conteudo/cenarios/`. `peca`: id do catálogo. `movimento`: ver `docs/animacao/movimentos.md`.
- O objeto com `virada` é o que acontece aos 4 segundos.
- Os finais zoado, ajudado e neutro vêm prontos para todas. Só declare `finais` para trocar.
- Código: `src/tela/palco/palco.ts` monta e conta o tempo; cada parte tem seu arquivo na mesma pasta.
- Piada que não cabe nisso vira arquivo em `src/tela/palco/cenas/`, citado no campo `cena`. Deve ser exceção.

## Tempo

| Momento | Quando | O que precisa acontecer |
|---|---|---|
| Montagem | −2,3 a 0 s | Ratos trazem o cenário e um deles se dá mal |
| Tensão | 0 a 4 s | O problema se aproxima; o ator percebe |
| Virada | 4 s | O tranco: uma ação clara, com corpo e objeto deformando |
| Final | 4 a 8,8 s | Neutro, zoado ou ajudado, e a fala |

## O que faz a cena funcionar

1. Dá para entender sem som e sem ler.
2. O ator reage **antes** do tranco: susto primeiro, pancada depois.
3. Tudo que leva pancada treme e volta.
4. Um desastre dos ratos por cena, curto e fora do centro.
5. Os três finais usam o mesmo cenário; muda só o que entra.

## Ratos no palco

Poses disponíveis no protótipo: puxar corda, erguer, empurrar, correr, martelar, varrer, acenar, voar, esborrachar, cair e ficar tonto. Prefira combinações novas a poses novas.
