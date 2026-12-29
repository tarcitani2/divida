# Movimentos prontos

Objeto também tem repertório. Um movimento é uma função pequena que serve para qualquer peça; a situação só escolhe pelo nome.
Ficam em `src/tela/palco/movimentos/`, um por arquivo.

| Id | O que faz | Já provado no protótipo |
|---|---|---|
| `cai-do-alto` | Despenca, achata e treme | Sim, boleto |
| `entra-esquerda`, `entra-direita` | Entra correndo e freia | Sim, carro |
| `atravessa` | Cruza o palco sem parar | Sim, ratos |
| `cresce` | Aparece do nada com elástico | Sim, balões |
| `treme` | Vibra e volta | Sim, em toda pancada |
| `quica` | Bate no chão e perde força | Sim, moeda |
| `caca-niquel` | Gira textos numa placa e para num; entra na Fase 7 | Sim, profissão |
| `pendurado` | Desce em cordas e balança | Sim, placa e nuvens |
| `sobe-do-chao` | Brota pelo alçapão | Sim, pódio |
| `desmonta` | Peças caem uma a uma | Não |
| `explode` | Fumaça, some, pedaços voam | Só a fumaça |
| `persegue-ator` | Corre atrás de quem está em cena | Não |
| `gruda-na-mao` | Segue a mão do ator | Sim, raspadinha |
| `vai-embora` | Sai como se tivesse vontade própria | Não |

## Contrato

```ts
// p vai de 0 a 1 até a virada e fica em 1; tranco é a energia da última pancada
export const caiDoAlto: Movimento = (p, { x, y, tranco, t }) => ({ x, y, giro, sx, sy })
```

- Movimento não desenha e não conhece a situação: devolve posição e deformação.
- O som da virada vem do campo `som.virada` da situação.
- Precisou de um novo? Pergunte se três outras situações usariam. Se não, resolva dentro da cena.
