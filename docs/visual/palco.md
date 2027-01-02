# Palco

Onde cada situação acontece. A ação cabe em 400 × 480 unidades no centro; o cenário se estende até as bordas da tela.

## Camadas, do fundo para a frente

1. Céu ou parede
2. Morros ou móveis, com movimento próprio e devagar
3. Chão
4. Personagem da vez e o objeto da piada
5. Ratos
6. Placa com o título e o valor
7. Cortina, sanefa listrada, estrelas e tábuas
8. Fosso com a plateia de costas

## Medidas

| Coisa | Medida |
|---|---|
| Chão do personagem | altura 404 a 406 |
| Personagem no centro | 1,5 a 1,7 vezes o tamanho base |
| Placa do título | centro em 200, altura 86: acima do letreiro da lotérica |
| Peça que cai na cabeça | pousa em cima: a base não passa da altura 250, para o rosto aparecer na reação |
| Fala final | balão de alguém da plateia; balão nunca tapa Zoar nem Ajudar |
| Escala do palco em tela larga | 0,87, para sobrar o fosso |

Sanefa e tábuas crescem com a tela (`medidaDaMoldura`, em `src/tela/nucleo/cortina.ts`): medida fixa cortava a placa no celular.

No celular em pé, a cena inteira cabe na largura, com a cortina mais fina, e a sobra se divide entre cima e baixo. A conta é uma só, em `src/tela/nucleo/enquadra.ts`, para palco, minigame e final.

## Objetos

Grandes, maiores que o natural e fáceis de ler: o boleto tem o tamanho do tronco. Um objeto por cena.

## Tudo se move

Nenhuma camada fica parada: o cenário balança como papel pendurado. Movimento de fundo com até 3 unidades, para não roubar a cena.
