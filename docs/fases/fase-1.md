# Fase 1: esqueleto

Um jogo **sem arte**, que funciona do sorteio da ordem ao resultado, com dois ou mais lugares no mesmo PC.
Leia antes: `docs/game-design/regras.md`, `docs/arquitetura/visao-geral.md`, `docs/arquitetura/testes.md`.

## Antes de tudo: preparar os repositórios

Só na primeira vez. Se já existir repositório nestas pastas ou no GitHub com estes nomes, **pare e pergunte**.

1. Confira Windows, Node 24+, Git e `gh` com a conta certa conectada. Falta algo? Diga o que instalar e pare.
2. **Turma, privado:** dentro de `turma/`, `git init -b main`, primeiro commit e envio para `divida-turma`, **privado**. Confirme que ficou privado antes de seguir.
3. **Principal, público:** na raiz, `git init -b main` e `git config core.hooksPath ferramentas/git`.
4. Rode `node ferramentas/confere-docs.mjs`, `node ferramentas/confere-acervo.mjs` e, depois do `git add`, `node ferramentas/git/confere-publico.mjs`. Os três têm que passar.
5. Primeiro commit: `config: registra planejamento e arte do jogo`.
6. Teste as travas: mensagem em inglês recusada, cópia de uma imagem de `turma/arte/` em outra pasta recusada, e `git add -f turma/personagens.md` sem efeito. Desfaça os testes.
7. Crie os nove ramos da tabela de `docs/receitas/commit.md`.
8. **Mostre à pessoa a lista do que vai ficar público e espere o ok.** Só então crie `divida`, público, e envie a `main` e os ramos.
9. Entre em `fase-1-esqueleto` e comece a construir.

## Entra

1. Projeto TypeScript com `npm run dev`, `npm start`, `npm test` e `npm run confere` (tipos, código sem uso, documentos e acervo).
2. A trilha de `conteudo/mapa.json`, já pronta: seis tipos de casa, dois caminhos e as seis primeiras de profissão. O desenho da ilha vem na Fase 3.
3. Os 12 bonecos genéricos de `conteudo/personagens.json`. Os amigos entram na Fase 4.
4. Regras puras: ordem sorteada, roleta, andar, bifurcação, os seis tipos de casa, passarela em dobro, pagamento ao passar, empréstimo, chegada, votação, patrimônio e classificação.
5. Servidor local: uma sala, WebSocket, mensagens conferidas por Zod, partida gravada a cada turno e retomada ao reabrir. Só aceita conexão do próprio PC, mas já trata cada tela como um jogador possível: a Fase 2 abre para fora sem reescrever.
6. Tela simples em HTML: escolher quem joga (até 4 no mesmo PC), ver a trilha, girar, escolher, votar e ver o resultado.
7. **App** com janela, ícone provisório e instalador de Windows, como em `docs/arquitetura/app.md`.
8. **Atualização**: procura no GitHub ao abrir e ao voltar ao título, janela com novidades, *Atualizar agora* e *Depois*.

## Não entra

Arte, PixiJS, sons, menus, loadings, cenas, minigames, online, procurar sala, pacote da turma e efeito das profissões. A casa de profissão só avisa que ainda não faz nada e marca `profissao` como `a-definir`; caindo de novo, vale como Sorte.

## Já nasce preparado

- Estado do jogador com `profissao` vazia, `bens` vazio e `divida`.
- Todo movimento de dinheiro passa por uma função e fica no extrato.
- A ordem sorteada sai como acontecimento, para a animação entrar depois.
- Todos os valores já estão em `conteudo/economia.json`. Casa de Sorte usa `conteudo/situacoes/`; faltando, repete.
- O estado que vai para a tela é separado do estado completo: depois da primeira chegada, os totais dos outros não são enviados.

## Pronto quando

- Mil partidas simuladas, de 2 a 12 jogadores, terminam sem travar, e o extrato fecha com o dinheiro.
- A simulação informa a média de turnos por número de jogadores. Referência, com 100 casas: cerca de 58 turnos com 2 pessoas, 116 com 4 e 262 com 9. O último colocado da metade da partida deve vencer perto de 15% com 4 pessoas e 5% com 9.
- Há teste de: empréstimo, bifurcação, chegada, votação aprovada, votação recusada, voto que muda, vencedor que ainda estava na trilha, personagem repetido recusado, faixas da reviravolta com 2 e 3 jogadores e com empate, totais escondidos depois da primeira chegada.
- Fechar o app no meio e reabrir continua a partida.
- **Atualização testada de verdade:** instalar a 0.1.0, publicar uma 0.1.1 de teste com o ok da pessoa, ver a janela, atualizar e continuar a partida salva. Também *Depois* e sem internet.
- Nada de `turma/` dentro do instalador: abra e confira.
- Uma partida inteira foi jogada no navegador, sem erro no console.
- Nenhuma função repetida ou sem uso: revise o conjunto inteiro antes de encerrar, não só o último arquivo.
- `package.json` em `0.1.0`, `NOVIDADES.md` com a data e a versão aparecendo na tela.
- `docs/estado/ATUAL.md` atualizado, com o que não foi testado.

## Ordem sugerida

Contratos e conteúdo → regras com testes → simulação → servidor → tela → app → atualização. Confira cada etapa antes da próxima.
