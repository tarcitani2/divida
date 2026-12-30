# Loadings

Fundo preto, só a silhueta dos ratos fazendo uma palhaçada. É de mentira: existe pela graça, no espírito dos jogos de PlayStation 2.

Código: `src/tela/loading/`, com o motor em `motor.ts`, o papel de desenho em `quadro.ts` e uma cena por arquivo. Entram antes de Escolha e Partida; em Configurações dá para escolher o tipo ou desligar.

## Duas versões

| Versão | Duração | Como funciona |
|---|---|---|
| Só assistir | 8 a 10 s, uma piada completa | História com começo, tropeço e fim |
| Apertando teclas | 10 s para todos | Cada toque dá embalo; a animação acelera e se deforma |

- Sorteia sem repetir a última.
- Segurar a tecla não conta. No celular, tocar na tela.
- No online, os toques de todos somam na mesma animação.
- Apertar não encurta o loading: ninguém entra antes dos outros.
- A cor esquenta com o embalo: `#f3ecff` → `#ffc23c` → `#ff6a3c`.

## Os que existem

**Assistir:** letras trocadas, rodinha de hamster, barra de queijo, malabares, rato-bala, acabou a luz.
**Apertar:** rodinha turbo, bomba de ar, pular corda. As de assistir também aceleram.

## Regras do desenho

- Uma cor só. Separe as figuras com um vão preto em volta de cada uma, senão viram mancha.
- Cada rato se reconhece pelo contorno: fortão largo, trapezista com tutu e laço, palhaço com gorro e narigão.
- Sem olhos nem detalhes internos.
- Porcentagem mentirosa: anda aos trancos e empaca em 99%.

## Toque somado no online

A tela junta os toques e envia a contagem no máximo 10 vezes por segundo. O servidor devolve o embalo total, de 0 a 1. O embalo cai sozinho 50% por segundo.
O ganho por toque é dividido pela raiz do número de jogadores, para 12 pessoas não chegarem ao máximo num instante. Este número é provisório.

## Criar outro

`docs/receitas/novo-loading.md`
