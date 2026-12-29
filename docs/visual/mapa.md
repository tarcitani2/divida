# Mapa

## Projeção

Isométrica: `x = (u − v) × 10`, `y = (u + v) × 6 − altura`. Quem tem `u + v` maior fica na frente.

## Forma

Ilha única de contorno irregular, com quatro zonas de cor própria encostadas, cercada de mar. No protótipo o terreno foi esticado 2,4 vezes **sem aumentar as peças**: foi o que resolveu a falta de espaço.

## Trilha

- A trilha de verdade está em `conteudo/mapa.json`: 94 casas pela passarela e 102 pela rua. O desenho segue o arquivo, não o contrário.
- Uma largada, uma bifurcação e dois caminhos: rua de baixo e passarela.
- A passarela sobe 21 unidades e cruza **por cima** da rua, com pilares e sombra.
- Casas a cada 2,75 unidades, iguais em tamanho, com símbolo grande.
- A trilha se enxerga inteira com o mapa afastado.

## Tamanho

O caminho do protótipo tem cerca de 50 casas, e a partida precisa de cerca de **100**. A ilha cresce na Fase 3, com mais zonas, sem encolher casa nem peça. A trilha inteira ainda tem que caber na tela com o mapa afastado.
O chão é pintado por programa: em `turma/referencia/tudo-junto/`, abrir com `#oficina` repinta tudo. Na Fase 3, essa pintura vira uma ferramenta em `ferramentas/arte/`.

O mapa final pode ter mais zonas e bifurcações. Cada caminho novo precisa de uma troca clara: mais curto e arriscado, ou mais longo e seguro.

## Peças por zona

| Zona | Peças |
|---|---|
| Centrão | Prédio torto, árvore espiral, arbusto |
| Praia | Palmeira, guarda-sol, carrinho, farol |
| Morro | Barraco, colina listrada, caixa-d'água |
| Roça | Casa, milho, vaca, igreja |

## Regra de encaixe

Cada peça tem largura e altura cadastradas. Ao posicionar, recuse se cobrir a trilha ou ficar a menos de 5 unidades de outra. Posição sai de semente fixa: o mapa é igual para todos.

## Vida

Árvores e palmeiras balançam, barcos flutuam, nuvens passam, janelas ficam acesas. Tudo lento, para não disputar com quem joga.
