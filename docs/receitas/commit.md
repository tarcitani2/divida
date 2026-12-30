# Receita: Git

Commit, ramos e quando usar pull, push e merge.

## Commit

**Sempre em português do Brasil**, do tipo ao texto.

```
tipo(área): o que muda

Por quê, só se não for óbvio.
Decisão: D35
```

| Tipo | Quando |
|---|---|
| `novo` | Algo novo no jogo |
| `corrige` | Conserto |
| `conteudo` | Situações, falas, valores |
| `arte` | Imagens |
| `som` | Música, efeitos e vozes |
| `docs` | Só documentação |
| `teste` | Só testes |
| `organiza` | Muda a estrutura, não o comportamento |
| `desempenho` | Deixa mais rápido ou leve |
| `config` | Ferramentas e configuração |

**Área** é a pasta ou o assunto: regras, servidor, contratos, mapa, palco, personagens, menus, hud, loading, minigames, final. Pode faltar quando o commit atravessa o projeto.

## Agrupar pelo que faz sentido

Um commit conta **uma história completa**. Regra, teste, tela e documento da mesma novidade vão juntos.

- Bom: empréstimo inteiro, com regra, teste, valor em `conteudo/` e documento.
- Picado demais: um commit para a regra, outro para o teste, outro para o documento.
- Grande demais: empréstimo, ajuste no menu e som novo juntos, só porque foram feitos no mesmo dia.

Na dúvida: daria para desfazer este commit sozinho sem quebrar o resto?

## Regras

- Título com até 72 letras, no presente, sem ponto final. Diz o que muda no jogo, não o arquivo mexido.
- Só entra com os testes passando.
- **IA não assina commit.** Nada de coautoria, "gerado com" ou link de conversa. O autor é a pessoa. No Claude Code isso já vem desligado em `.claude/settings.json`; as outras IAs seguem a mesma regra.
- Nunca: senha ou chave. Uma checagem recusa, mas não confie só nela: **o repositório é público, e o que vai para lá não volta**. Pelo mesmo motivo, nada novo sobre um amigo entra em `turma/` sem o ok dele.

## Ramos

| Ramo | Para quê |
|---|---|
| `main` | Sempre funciona. Ninguém trabalha direto nela depois da preparação |
| `<assunto>`, como `turma-no-jogo` | Uma novidade ou um conserto, criado a partir da `main` e apagado depois de juntar |

Trabalhe em um de cada vez. As fases 1 a 9 tiveram ramo próprio até a 0.9.1; estão todas na `main`.

## Quando fazer cada coisa

| Ação | Quando | Quem decide |
|---|---|---|
| **pull** | No começo de toda sessão, antes de mexer em algo | IA, sempre |
| **commit** | Ao fechar uma história completa, com os testes passando | IA, livre |
| **push** | Quando a pessoa pedir. Ao encerrar a sessão, a IA avisa quantos commits faltam enviar | Pessoa |
| **merge na `main`** | Assunto pronto e aprovado pela pessoa | Pessoa |
| **merge da `main` no ramo** | Depois de um conserto urgente | IA, livre |

### Começar a sessão

```
git status                 # tem que estar limpo; se não, pare e conte o que achou
git switch main
git pull --ff-only         # recusou? os dois lados andaram: pare e pergunte
git switch -c <assunto>    # ou volte ao ramo que já existe
```

### Fechar um assunto, só depois do "aprovado"

```
git switch main
git pull --ff-only
git merge --no-ff <assunto> -m "novo: libera os amigos com código secreto"
npm test                   # falhou? não envie; avise
git tag v0.10.0            # versão e novidades já entraram no ramo; ver docs/receitas/versao.md
git push origin main v0.10.0
git branch -d <assunto>    # o `-d` só apaga o que já está na main
```

### Conserto urgente em algo que já está na `main`

Crie `corrige-<assunto>` a partir da `main`, conserte, peça aprovação e junte. A correção muda a versão, de `0.1.0` para `0.1.1`. Há outro ramo em andamento? Leve a `main` para ele com `git merge main -m "config: traz a correção para o ramo"`. A mensagem automática do Git, em inglês, é recusada.

### Nunca sem a pessoa pedir

- Trabalhar direto na `main`, apagar ramo, `push --force`, `reset --hard` ou reescrever histórico enviado.
- Resolver conflito no palpite. Mostre os dois lados em palavras simples e pergunte.

Não usamos pull request: é uma pessoa só decidindo. Se outro amigo for programar, isso muda.

## Exemplos

- `novo(regras): empresta quando falta dinheiro`
- `corrige(palco): balão não cobre mais o rosto do ator`
- `conteudo: adiciona cinco situações de trânsito`

## Checagem automática

Ligue uma vez, logo depois de criar o repositório: `git config core.hooksPath ferramentas/git`.
Mensagem fora do padrão, em inglês ou assinada por IA é recusada, com o motivo. Quem confere é `ferramentas/git/confere-commit.mjs`.
