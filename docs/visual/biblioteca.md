# Biblioteca de arte

A maior parte do jogo é assistida. Sem reaproveitar, cada situação pediria arte nova para sempre. Por isso: **procure antes de criar**.

## Pastas

| Pasta | O que guarda |
|---|---|
| `arte/biblioteca/<grupo>/` | Peças aprovadas, soltas, prontas para usar |
| `arte/catalogo.json` | Uma linha por peça: id, descrição, etiquetas, tamanho, âncora |
| `arte/entrada/` | Arte recém-gerada, esperando aprovação. O jogo nunca lê daqui |
| `turma/arte/` | Os amigos |
| `arte/folhas/` | Folhas geradas por script. Não edite à mão |
| `arte/prancha.webp` | Todas as peças numa imagem só, para ver de uma vez |

Grupos: cenario, construcao, movel, natureza, objeto, veiculo, efeito, teatro.

## Antes de criar

1. `node ferramentas/arte/procura.mjs carro rua` mostra só as peças que servem. **Não abra o catálogo inteiro**: gasta token à toa.
2. Achou parecida? Use com outra cor, tamanho, espelhada ou com texto por cima.
3. Nada serve? Crie uma peça **genérica**: "envelope", não "envelope da multa do fulano".

## Orçamento

- Situação comum: **no máximo uma peça nova**. A maioria deve usar zero.
- Situação especial (reviravolta grande, piada interna): até três.
- Peça usada uma vez só é suspeita: ou vira genérica, ou vale muito a piada.

## Regras da peça

- Peça pintada por programa (`pintada` no catálogo) muda em `ferramentas/arte/pecas/`, nunca no arquivo.
- Texto nunca vem desenhado na arte; é escrito pelo jogo. Oito peças antigas têm texto e estão marcadas com `textoFixo`: troque quando puder.
- Uma peça, uma coisa. Carro e fumaça são duas.
- Fundo transparente, contorno do estilo, luz vinda de cima à esquerda.
- Peças que mexem vêm separadas: porta da geladeira, roda do carro.

## O que falta

Hoje são 103 peças e 8 cenários: comércio, rua, sala, cozinha, escritório, boteco, praia e quintal.
Mais úteis agora: hospital, escola, estádio, ponto de ônibus, ventilador, bola, violão, gato.

Criar uma: `docs/receitas/novo-asset.md`.
