# Animação: corpo de borracha

Princípio aprovado no mockup "Loadings dos ratos" (28/12/2026). Vale para ratos, amigos e objetos de cena.
Leia só este arquivo para criar ou ajustar movimento. No jogo: mola em `src/tela/nucleo/mola.ts`, ratos em `src/tela/ratos/`, pessoas em `src/tela/personagens/`. Objetos de cena: `turma/referencia/tudo-junto/loading/objetos.js`.

## A ideia em uma frase

A pose diz **onde cada parte quer estar**; molas levam o corpo até lá. O atraso e o balanço aparecem sozinhos, sem desenhar quadro a quadro.

## As quatro camadas

| Camada | Faz | Não faz |
|---|---|---|
| Cena | Diz quem está onde, em que pose e quando | Não desenha corpo |
| Pose | Função do tempo que devolve alvos (quadril, peito, cabeça, pés, mãos, boca, altura) | Não conhece a cena |
| Molas | Levam cada parte ao alvo, com velocidade própria | Não sabem que pose é |
| Desenho | Transforma os pontos em figura | Não decide movimento |

Movimento errado se corrige na pose. Sensação errada (duro, mole) se corrige na mola. Nunca na cena.

## Molas usadas nos ratos

`força = w² × (alvo − atual) − 2 × d × w × velocidade`, em passos de até 6 ms.

| Parte | w (rapidez) | d (freio) | Efeito |
|---|---|---|---|
| Pés e mãos | 42 | 0,70 | Obedecem na hora |
| Quadril | 30 | 0,55 | Puxa o corpo |
| Peito | 25 | 0,48 | Vem logo atrás |
| Cabeça | 20 | 0,40 | Atrasa e passa do ponto |
| Focinho | 18 | 0,36 | Balança |
| Orelhas | 13 | 0,26 | Chegam por último |
| Altura (amassar e esticar) | 25 | 0,28 | Treme depois da pancada |

Mais mole: diminua `d`. Mais preguiçoso: diminua `w`.

## Regras de deformação

1. **Volume constante:** o que achata alarga. Largura = altura ^ −0,52.
2. **Velocidade estica** na direção do movimento: até 55% no ar e 16% no chão.
3. **Queda interrompida amassa:** o tranco entra como impulso na mola de altura.
4. **Antecipação:** agacha antes de pular, incha antes de cuspir.
5. **Nada para seco:** objeto que leva pancada usa `treme(d) = e^(−5d) × cos(22d)`.
6. **Troca de pose não precisa de transição:** as molas já fazem a passagem.

## Como passar para os amigos

Os ratos são vetor puro e dobram em qualquer ponto. Os amigos são recortes desenhados, então mudam em um ponto:

- Braços: ângulo com mola. Já funciona em `turma/referencia/tudo-junto/turma.js`.
- Corpo: respirar, esticar, amassar e inclinar com as mesmas molas de altura e rotação.
- Tronco que curva: malha do PixiJS com 10 linhas; pernas firmes, tronco dobra e a cabeça segue reta.
- Cabeça: não esticar além de uns 8%, para a pessoa continuar reconhecível.

## Performance

- Medido no mockup: 2,7 ms por quadro com três ratos, sem placa de vídeo, no computador. Celular ainda não medido.
- Só animar com molas quem está na tela e perto. No mapa de longe, usar balanço simples.
- Figura parada não recalcula o contorno.
- Uma folha de imagem por grupo de peças; nada de arquivo solto por figura.
- Deformação é só visual. O servidor manda pose e resultado, nunca posição de braço.
