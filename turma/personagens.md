# Personagens

## A turma

| Nome | Reconhece por | Cor no placar | Manga | Pele |
|---|---|---|---|---|
| Gustavo | Cabelo ondulado, óculos redondos, bolsa de couro | `#6f86b8` | `#43405b` | `#df9c75` |
| Juninho | Cachos, óculos de haste vermelha, camisa vermelha | `#de3444` | `#c02837` | `#de9061` |
| Lucas | Bigode, blazer escuro, camiseta estampada | `#5f8a78` | `#44454f` | `#dd9167` |
| Vitor | Franja de lado, óculos, mochila amarela | `#e09a2c` | `#363362` | `#dfa078` |
| Matheus | Barba rala, polo verde, calça clara | `#2f8a78` | `#284a56` | `#df9c71` |
| Suzu | Brinco, jaqueta caramelo, corrente | `#d79a5a` | `#cd966c` | `#df9d72` |
| Baiano | Cabelo cacheado volumoso, camisa clara | `#efe0d2` | `#e3cbbd` | `#dd8353` |
| Stone | Terno roxo, camisa aberta | `#a184c4` | `#846e92` | `#df9f77` |
| Chinês | Franja reta, moletom de duas cores | `#4a62c0` | `#c0b0af` | `#df9d74` |

A ficha do Vitor estava como "amigo 01"; o nome foi deduzido pela pasta. **Confirmar.**

Personalidade e falas: `docs/game-design/personalidades.md`.

## Proporção

- Altura total de 121 unidades: cabeça e pescoço 31, tronco 40, pernas 50.
- Cabeça cerca de 2,1 vezes maior que o natural; pernas encurtadas para 80%.
- O rosto vem da ficha. Não redesenhe de memória: foi tentado e ninguém se reconheceu.

## Como a imagem é montada

1. O corpo e o rosto vêm das fichas do Banco Imobiliário da turma.
2. A cabeça grande é unida ao corpo **na base do pescoço, antes** de aplicar o estilo. Unir depois deixa degrau.
3. O estilo reduz as cores, suaviza e aplica o tom noturno.
4. Os braços originais são retirados e a lateral da roupa é refeita.
5. Os braços novos são desenhados pelo jogo, com a manga e a pele da tabela.

Imagens de origem em `turma/arte/`: `<nome>_c_<cara>` com mão no bolso, `<nome>_s_<cara>` sem braço.
Caras: `calm` normal, `smug` convencido, `shock` susto, `rage` raiva.
Gerar a folha: `python3 turma/ferramentas/monta-turma.py`.

## Não faça

- Mudar cor de pele, idade ou corpo de alguém.
- Tirar a marca que faz a pessoa ser reconhecida.
- Usar a imagem de um amigo fora do jogo sem ele saber.

## Ratos

Fortão (listras, corpo largo), trapezista (tutu e laço) e palhaço (gorro e narigão). Magros, focinho comprido, dentões. Sempre atrapalhados e sempre orgulhosos do resultado.
No palco têm cor; no loading, só silhueta. O protótipo tem **dois** desenhos separados, em `noite.js` e `loading/ratos.js`. No jogo é um só: o esqueleto de molas do loading, com a cor como opção.
