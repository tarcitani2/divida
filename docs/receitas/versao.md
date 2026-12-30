# Receita: versão e novidades

`0.1.3` = **grande** (`0.1`) + **correção** (`3`)

| O que entrou na `main` | Muda | Exemplo |
|---|---|---|
| Update grande: fase concluída, novidade que muda o jogo | O número do meio; o último volta a zero | `0.1.3` → `0.2.0` |
| Correção, ajuste, desempenho, polimento | O último número | `0.1.3` → `0.1.4` |
| Só documentação, teste ou organização interna | Nada | |

- As fases 1 a 9 foram de `0.1.0` a `0.9.0`. Dali em diante, cada novidade grande soma um: `0.10.0`.
- **`1.0.0`** é o lançamento para a turma, e quem decide é a pessoa. Depois dele, a conta é a mesma: `1.1.0`, `1.1.1`.
- Vários consertos aprovados juntos são uma versão só.
- Depois do nove vem o dez: `0.1.9` → `0.1.10`.
- Dúvida se é grande? Se a turma notaria sem ninguém avisar, é grande.

## Como mudar

No ramo, antes de juntar na `main`:

1. Mude `version` no `package.json`. É o **único** lugar onde o número é escrito; a tela lê dali.
2. Escreva em `NOVIDADES.md`.
3. Commit: `config: prepara a versão 0.1.1`.
4. Depois do merge, com testes passando, etiqueta `v0.1.1` na `main`.
5. Publicar para os amigos: `docs/arquitetura/app.md`. As novidades aparecem na janela de atualização e no GitHub: **sem nome de amigo**.

## Como escrever as novidades

Para os amigos, não para programador. Mais nova em cima, com data e no máximo três grupos: **Novo**, **Melhorou**, **Corrigido**. Uma linha por item.

### Tom: sempre sarcástico e inteligente, sem passar do ponto

O sarcasmo mira **o jogo, o bug, os ratos e a própria equipe**. A informação vem inteira; a piada é o jeito de contar.

| Em vez de | Escreva |
|---|---|
| Corrigido erro no cálculo de juros | O empréstimo cobrava juros duas vezes. Realista demais. Agora cobra uma. |
| Melhorias de desempenho | O mapa abre em 2 segundos. Os outros 6 eram suspense não intencional. |
| Corrigido travamento na bifurcação | Quem demorava na bifurcação travava a partida inteira. Indecisão continua permitida; o travamento, não. |

- Uma piada por item, curta. Se o item não pede, conte direto: três secos e um bom vencem quatro forçados.
- Tem que dar para entender o que mudou **sem** entender a piada.
- Nada de nome de amigo: a nota é pública. Nada de aparência, família, dinheiro de verdade ou vida pessoal.
- Não repita a fórmula da versão anterior. Sem "agora vai", "bugs foram esmagados", emoji ou meme datado.

### Quando falar sério

Sem ironia nenhuma, e no topo, sob **Importante**: partida salva perdida ou incompatível, problema de segurança ou privacidade, algo que a pessoa precisa fazer, regra que muda quem vence e erro nosso que estragou a partida de alguém.
Diga o que houve, quem foi afetado e o que fazer. O resto da nota pode voltar ao tom normal.
