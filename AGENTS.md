# (Dí)vida, da SZ Boys

Jogo de tabuleiro para 2 a 12 amigos, principalmente **online**; no mesmo PC, até 4. App de Windows que se atualiza sozinho. Teatro noturno desenhado, humor brasileiro, custo zero.
O nome se escreve **(Dí)vida**; em pasta, repositório e identificador, `divida`. Todo o código é feito por IA.

## Como trabalhar aqui

1. Leia `docs/estado/ATUAL.md`. Se já existe repositório, confira o ramo certo e rode `git pull --ff-only`.
2. Ache a tarefa na tabela e leia **só** os documentos dela.
3. Se o código e o documento divergirem, vale o código. Corrija o documento na mesma tarefa.
4. Ao terminar, atualize `ATUAL.md` (substitua, não acumule) e registre decisão nova em `DECISOES.md`.

| Vou mexer em | Leia |
|---|---|
| Construir uma fase | `docs/fases/fase-1.md` (as outras, em `docs/arquitetura/visao-geral.md`) |
| Regra, dinheiro, casa, vitória | `docs/game-design/regras.md`, `src/regras/AGENTS.md` |
| Situação nova (piada, evento) | `docs/receitas/nova-situacao.md` |
| Minigame | `docs/game-design/minigames.md` |
| Valores e equilíbrio | `docs/game-design/equilibrio.md` |
| Profissão | `docs/game-design/profissoes.md` |
| Fluxo do turno, plateia, câmera | `docs/gameplay/turno.md`, `docs/gameplay/plateia.md` |
| Movimento, pose, deformação | `docs/animacao/principio.md`, `docs/animacao/poses.md` |
| Cena no palco | `docs/animacao/cenas.md`, `docs/animacao/movimentos.md` |
| Som, música, voz | `docs/som/direcao.md` e o documento que ele indicar |
| Peça de arte: achar ou criar | `docs/visual/biblioteca.md`, `docs/receitas/novo-asset.md` |
| Pedir arte ao Gemini ou ChatGPT | `docs/visual/prompts.md` |
| Personagem da turma | `turma/personagens.md`, `docs/receitas/novo-personagem.md` |
| Personalidade e falas | `docs/game-design/personalidades.md` |
| Mapa, zona, caminho | `docs/visual/mapa.md` |
| Tela de menu | `docs/telas/menus.md`, `docs/receitas/nova-tela.md` |
| HUD da partida | `docs/telas/hud.md` |
| Loading | `docs/telas/loading.md` |
| Título, voo sobre a ilha, código secreto | `docs/telas/titulo.md` |
| Abertura do jogo | `docs/telas/abertura.md` |
| Pódio, final da partida | `docs/telas/final.md` |
| Servidor, sala, conexão | `docs/arquitetura/rede.md` |
| App, instalador, atualização, publicar | `docs/arquitetura/app.md` |
| Ver qualquer coisa funcionando, sem jogar até ela | `docs/arquitetura/modo-teste.md` |
| Lentidão | `docs/arquitetura/performance.md` |
| Commit, ramo, pull, push, merge | `docs/receitas/commit.md` |
| Versão e novidades | `docs/receitas/versao.md` |
| Onde colocar um arquivo | `docs/arquitetura/visao-geral.md` |

## Regras que valem sempre

- **Modular.** Uma coisa por arquivo: uma tela, uma situação, um loading, uma pose. Listas ficam num `index.ts` por pasta. Mudar um item nunca exige abrir outro.
- O servidor decide tudo. A tela mostra e envia intenção.
- `src/regras` não conhece rede, tela, relógio nem sorteio próprio: tempo e semente chegam como parâmetro.
- **Este repositório é um só e é público**, com os amigos em `turma/`. Rosto, nome, voz, personalidade ou piada interna só entram com o ok de quem é, anotado em `turma/consentimento.md`. Chave e senha não entram nunca.
- Dinheiro é número inteiro de reais, sem centavos.
- Plateia e deformação mudam o show, **nunca** o resultado. Só minigame é exceção.
- **Procure antes de criar** arte, movimento ou som: `node ferramentas/arte/procura.mjs <palavras>` (com `--som` para áudio).
- Situação nova é montada em JSON com peças prontas. Código próprio só em cena excepcional.
- Conteúdo mora em `conteudo/`, em JSON. Texto de situação não entra em código.
- Nomes de pastas, arquivos, funções e textos em português, sem acento nos identificadores.
- Arquivo de código passou de 300 linhas? Divida por assunto.
- **Reaproveite antes de criar.** Procure a função no projeto; se existe, use ou amplie. Função, arquivo, camada ou dependência nova só com necessidade real e imediata. Ver "Código limpo" em `docs/arquitetura/visao-geral.md`.
- Nada pago e nada que exija conta dos jogadores.
- O que estiver em `docs/estado/ABERTO.md` não está decidido: use o valor provisório indicado e não trate como regra.
- Não use personagem, logotipo ou cena de obra existente. As referências de estilo são descritas em palavras em `docs/visual/estilo.md`.
- Commit local é livre, **sempre em português** e agrupado pelo que faz sentido e **sem assinatura de IA**: `docs/receitas/commit.md`. Enviar ao GitHub ou publicar, só quando a pessoa pedir.

## Comandos

| Comando | Faz |
|---|---|
| `npm run dev` | Abre o jogo no navegador, com o servidor junto |
| `npm start` | Monta e abre o app de Windows, com partidas numa pasta só de desenvolvimento |
| `npm test` | Testes |
| `npm run navegador` | Testa tela inicial, partida e convidado num navegador de verdade |
| `npm run espacamento` | Mede o espaçamento de tudo, em oito tamanhos de tela; leva uns dez minutos. `-- menu pe` mede só um momento e um aparelho |
| `npm run confere` | Tipos, código sem uso, documentos e acervo |
| `npm run celular` | Monta o jogo numa moldura de celular e abre no navegador |
| `npm run portatil` | Junta o repositório inteiro num zip que roda sem instalar, em `portatil/` |
| `npm run pinta` | Repinta a ilha em `arte/folhas/`, depois de mudar o mapa ou uma peça de mapa |
| `npm run simula` | Mil partidas por tamanho de mesa: duração e equilíbrio |
| `npm run instalador` | Gera o instalador em `instalador/`, sem publicar |
| `npm run publica` | Cria o **rascunho** da publicação; só com o ok da pessoa |
