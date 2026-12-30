# Abertura

Duas vinhetas em silhueta, com os mesmos ratos e o mesmo motor dos loadings. Depois entra a tela de título.
Código: `src/tela/loading/abertura/`, com o interruptor em `src/tela/loading/interruptor.ts`.

| Vinheta | Dura | Piada |
|---|---|---|
| **Uma obra Tarcitani Studios** | 9,6 s | O letreiro está apagado. A trapezista vira a usina, correndo na rodinha; as letras acendem piscando. Uma empaca. O fortão resolve na marretada: acende tudo, mas o T cai no palhaço, que o segura no lugar |
| **Desenvolvido com Claude AI** | 8,4 s | Três ratos digitam pulando em teclas gigantes. Sai um acento a mais no I; um sobe, arranca, e ele cai na cabeça do colega, que fica de chapéu |

## Regras

- Luz que falha pisca **no máximo duas vezes por segundo**, para não fazer mal a quem tem fotossensibilidade. Vale para o jogo inteiro.
- **Só branco e preto.** Letra apagada é cinza-azulada; acesa é branca com brilho. Nenhuma outra cor.
- As teclas dos ratos são lisas, sem nada escrito.
- Uma tecla ou toque pula a vinheta atual, não as duas.
- Aparece ao abrir o jogo. Em Configurações há "Rever a abertura".
- Grafia: "Tarcitani Studios" e "Claude AI", sem acento. Só texto: nenhum logotipo ou mascote.
- Sem porcentagem: não é loading.
- O carregamento de verdade acontece por trás dela.
- Endereço terminado em `#direto` pula a abertura, para testar mais rápido. `#teste` vai além: `docs/arquitetura/modo-teste.md`.

## Som

O navegador só deixa tocar depois do primeiro toque da pessoa. Ver "Primeiro toque" em `docs/som/tecnica.md`. Marcação de tempo em `docs/som/partituras.md`.
