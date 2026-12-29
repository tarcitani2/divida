# Mapa

## Projeção

Isométrica: `x = (u − v) × 10`, `y = (u + v) × 6 − altura`. Quem tem `u + v` maior fica na frente. A oficina desenha num plano girado, em que distância não muda com a direção: ver `forma.js`.

## Forma

Ilha única de contorno irregular, com quatro zonas de cor própria encostadas, cercada de mar. No protótipo o terreno foi esticado 2,4 vezes **sem aumentar as peças**: foi o que resolveu a falta de espaço.

## Trilha

- A trilha de verdade está em `conteudo/mapa.json`: 94 casas pela passarela e 102 pela rua. O desenho segue o arquivo, não o contrário.
- Uma largada, uma bifurcação e dois caminhos: rua de baixo e passarela.
- A passarela sobe 21 unidades e cruza **por cima** da rua, com pilares e sombra.
- Casas a cada 3,5 unidades, em média, iguais em tamanho, com símbolo grande.
- A trilha se enxerga inteira com o mapa afastado.

## Pintura

`npm run pinta` lê `conteudo/mapa.json` e a biblioteca, pinta tudo e grava em `arte/folhas/`. Rode sempre que mudar o mapa, uma peça `mapa-*` ou a oficina. O código fica em `ferramentas/arte/ilha/`:

| Arquivo | Cuida de |
|---|---|
| `forma.js` | Traçado da trilha, zonas e altura da passarela |
| `chao.js` | Mar, terreno, trilha e casas |
| `enfeites.js` | Onde fica cada peça |
| `pecas.js` | Casas, passarela, placas e bonecos genéricos |
| `tinta.js` | Cor, traço e recorte de papel |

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
