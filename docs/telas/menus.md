# Menus

**Prioridade do projeto: tudo modular.** Mudar um botão nunca pode exigir refazer a tela.

## Três camadas

| Camada | Onde | Exemplo |
|---|---|---|
| Tema | `menus/tema.css` | Cores, letra, espaçamento, sombra |
| Peças | `menus/pecas/`, uma por arquivo | Botão, cartão, campo, interruptor, janela, lista |
| Telas | `menus/<tela>/`, uma pasta cada | Monta peças; sem cor nem medida própria |

- Cor e medida só existem no tema.
- Peça não sabe em que tela está. Avisa por função: `aoClicar`.
- Tela grande se divide em seções, uma por arquivo.

## Contrato de uma tela

```ts
export const tela: Tela = {
  id: 'configuracoes',
  loading: true,            // mostra um loading ao entrar
  monta(raiz, ctx) {        // ctx: navegar, sala, preferencias, som
    return () => {}         // desmonta: solta eventos e relógios
  },
}
```

Quem troca de tela é só o `navegador.ts`: desmonta, toca o loading, monta. Tela nenhuma chama outra direto.

## Telas previstas

| Tela | Seções |
|---|---|
| Abertura | Duas vinhetas; ver `docs/telas/abertura.md` |
| Título | Marca, começar, sair |
| Principal | Criar sala, procurar sala, jogar neste PC, configurações, tela inicial, versão |
| Criar sala | Nome, senha, valores |
| Procurar sala | Lista de salas da rede, procurar de novo, entrar com código, senha |
| Sala | Escolha de personagem, quem está na sala, código, começar |
| Atualização | Janela com número, novidades, atualizar agora e depois; ver `docs/arquitetura/app.md` |
| Configurações | Som (geral, música, efeitos, vozes, modo chamada), vídeo, controles, acessibilidade, rever abertura |
| Pausa | Continuar, configurações, sair |
| Fim | Cerimônia, placar, rever, jogar de novo; ver `docs/telas/final.md` |

Medidas usam `--jw` e `--jh`, a janela do jogo, e não a tela: é o que deixa prender em 16:9 ou 21:9. Ver `src/tela/nucleo/formato.ts`.

Não existe tela de profissões: ela é sorteada no tabuleiro.

## Procurar sala

- Cada sala mostra nome, dono, quantos e estado: aberta, com senha ou já começou. A que já começou aparece apagada.
- Um rato procura com a lanterna enquanto a lista atualiza. Nenhuma sala: diz isso e oferece o código.

## Quem está escolhendo quem

| Situação | Como aparece |
|---|---|
| Você olhando | O focinho grande, por cima do personagem |
| Outra pessoa olhando | Focinho pequeno com o nome dela em cima. Vários no mesmo personagem empilham os nomes |
| Já escolhido | Holofote aceso e o nome de quem pegou numa mancha branca, embaixo |
| Livre | Silhueta preta |
| Tentou pegar ocupado | Balança, buzina murcha e "Esse já é de Fulano." |

Embaixo, a lista de todos na sala: quem já escolheu e quem ainda está pensando.

## Aparência

**Tudo branco sobre a noite.** Sem caixa, sem painel, sem botão colorido: só letra branca com contorno escuro, em cima do voo sobre a ilha. Vale para todas as telas, inclusive pausa e final.

| Elemento | Como é |
|---|---|
| Cursor | Seta em forma de focinho de rato, toda branca: orelha, bigode, dois dentes. Fareja parado, estica ao pular de item e dá uma dentada ao confirmar |
| Item em foco | Cresce, anda para o lado, letras ondulam, risco à mão embaixo |
| Opção valendo | Mancha branca com letra escura |
| Item travado | Apagado; balança a cabeça se insistir |
| Quem vai jogar | Escolhido fica sob o holofote; os outros, em silhueta preta |

- Todo item é a mesma peça, `botao`. O focinho segue o foco sozinho; tela nenhuma cuida dele.
- Teclado: setas escolhem, Enter confirma, Esc volta. Mouse e toque também movem o focinho.
- Quem escurece o fundo é o tema, um degradê por tela, para o branco ler bem sobre qualquer zona.
- Área de toque com no mínimo 44 pixels.

Voo: `docs/telas/titulo.md`. Sons: tabela "Menus" em `docs/som/partituras.md`.
