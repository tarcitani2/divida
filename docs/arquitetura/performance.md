# Performance

## Metas

| Medida | Meta |
|---|---|
| Quadros por segundo no PC | 60 |
| Quadros por segundo num celular mediano | 30 ou mais |
| Primeira tela, na rede de casa | até 2 s |
| Arte carregada para começar | até 5 MB |
| Som carregado para começar | até 0,6 MB |
| Mensagem comum do servidor | até 2 KB |

## Medido nos protótipos

- Abertura do teatro com a arte pronta: cerca de 0,1 s. Pintando tudo na hora: 23 s. **Nunca pinte peça durante o jogo.**
- Três ratos com molas: 2,7 ms por quadro, sem placa de vídeo.
- Arte do teatro: 3,5 MB.
- Voo do menu sem placa de vídeo: 9 a 21 quadros por segundo. Ele reduz a resolução sozinho. Com placa: não medido.
- Celular: ainda não medido.

## Regras

1. Arte pronta em folhas de até 2048 × 2048, em WebP. Uma folha por zona, uma para a turma, uma por cenário e uma com os objetos mais usados. Peça reaproveitada já está na memória: é grátis.
2. Só desenhe o que a câmera vê, com folga de 60 pixels.
3. Molas só para quem está na tela. Com o mapa afastado, use balanço simples.
4. O chão é uma imagem dividida em quatro, não peças soltas.
5. Contorno de figura parada não é refeito.
6. Carregue só o palco da próxima cena enquanto o jogador anda; os 4 segundos de plateia escondem o resto.
7. Aba escondida para o relógio da tela. O do servidor continua.
8. Respeite "reduzir movimento": sem tremida de tela e com menos partículas.
9. Limite a densidade de pixels a 2.

## O loading falso

Aproveite o tempo dele para carregar a tela seguinte de verdade. Se o carregamento real demorar mais, a animação repete; se demorar menos, ela termina a piada.
