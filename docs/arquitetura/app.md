# App de PC e atualização

O jogo é um **aplicativo de Windows** feito com Electron. É o mesmo TypeScript da tela e do servidor; não existe segunda versão do jogo.

## Identidade

Nome mostrado: **(Dí)vida**. Identificador do app: `com.tarcitani.divida`. Instalador: `divida-<versão>.exe`, sem acento nem parêntese.
O identificador **não muda nunca mais**: é por ele que o Windows sabe que a versão nova é o mesmo programa.

## Peças

| Peça | O que faz |
|---|---|
| `src/app/` | Abre a janela, liga o servidor, procura salas na rede e cuida da atualização |
| `src/tela/` | O jogo. Também abre num navegador comum, para quem entra por link e para a IA testar |
| `src/servidor/` | Roda dentro do app. Já entrega a tela do jogo para a janela, só neste PC |

- A tela não toca no Node: `contextIsolation` e `sandbox` ligados, `nodeIntegration` desligado. Ela pede ao app por uma ponte pequena, com as funções listadas uma a uma.
- A janela só carrega o que o servidor do próprio app entrega, em `127.0.0.1` e numa porta livre. O servidor recusa página de outro site. Link de fora abre no navegador da pessoa.
- `npm run dev` abre no navegador, sem o app: é o caminho rápido para construir e testar.

## Dois repositórios

| Repositório | Visível | Tem |
|---|---|---|
| Principal | **Público** | Código, documentos, arte sem rostos, instaladores |
| Turma | **Privado** | A pasta `turma/`: rostos, nomes, vozes, falas, piadas internas, protótipos |

O principal precisa ser público porque o app busca atualização sem senha. Um repositório privado exigiria colocar uma chave do GitHub dentro do app, e qualquer um a extrairia.

**Pacote da turma.** O instalador é público, então o que é dos amigos vai dentro dele **cifrado**: `turma.pacote`, com AES-256-GCM e chave tirada da *senha da turma* por scrypt. O app pede a senha uma vez e guarda com `safeStorage`. Use uma frase de cinco palavras ou mais: quem baixar o arquivo pode tentar adivinhar com calma.
Sem o pacote ou sem a senha, o jogo funciona com 12 bonecos genéricos. Com ele, entram os amigos, e genéricos completam até 12.

Para montar: `python turma/ferramentas/monta-pacote.py` faz a folha, e `npm run empacota` pede a senha e grava `turma.pacote`, fora do Git. O próximo `npm run instalador` leva o arquivo. Mudou a turma ou a senha? Monte de novo.
Nome e rosto só viajam pela conexão de quem já entrou na sala com a senha; não existe endereço público para eles.

## Atualização

1. Ao abrir, e sempre que voltar ao título, o app pergunta ao GitHub se há versão nova. Nunca durante partida, sala aberta ou loading.
2. Achou? **Abre uma janela** com o número, as novidades e dois botões: *Atualizar agora* e *Depois*. Nada baixa sem a pessoa aceitar.
3. Baixa com o rato empurrando a barra, instala e reabre o jogo.
4. *Depois* não insiste até a próxima abertura.
5. Sem internet ou com erro: segue o jogo, sem janela, e registra o motivo. Atualização nunca impede de jogar no que já está instalado.
6. Versões diferentes na mesma sala: se o protocolo for outro, a pessoa vê o aviso e o botão de atualizar antes de entrar.

Biblioteca: `electron-updater`, com `autoDownload` desligado e instalador NSIS, por usuário, sem pedir administrador. A versão usada (6.8) **não pede chave** para assinar a lista de versões; o arquivo baixado é conferido por SHA-512. Ao trocar de versão grande, leia a documentação de novo: se passar a exigir, a chave fica em `chaves/`, fora do Git e com cópia, porque perdê-la impede atualizar quem já instalou.

O Windows avisa "aplicativo desconhecido" na primeira instalação, porque certificado custa dinheiro. Explique isso no texto do download.

## Versão portátil

`npm run portatil` junta o repositório inteiro num zip em `portatil/`: código com o histórico, dependências, Node e jogo montado. Roda extraído em qualquer pasta, **sem instalar e sem administrador**.

- Sai de um clone: só entra o que está em commit. Partida salva e `turma/` ficam de fora; `turma.pacote`, cifrado, vai se existir.
- Os atalhos `.cmd` abrem o jogo, o modo teste, o celular e uma janela com Node e npm.
- Os dados ficam em `dados/`, ao lado, por `DIVIDA_DADOS`. Não se atualiza sozinha.
- PC da empresa pode proibir programa desconhecido, e o firewall pode barrar a sala na rede de casa. Contra isso não há o que fazer daqui.

## Publicar uma versão

Só depois de a pessoa aprovar a fase ou o conserto:

1. Versão e novidades prontas, como em `docs/receitas/versao.md`.
2. `npm run publica` testa, monta o instalador e cria a publicação no GitHub como **rascunho**.
3. A IA mostra número, novidades e tamanho, e espera o ok.
4. Com o ok, publica. Os apps abertos depois disso já avisam.

Publicou com defeito? Não apague: conserte e lance o próximo número.

## Testar de verdade

Instale uma versão, publique outra maior e veja a janela aparecer, baixar, reabrir na nova e continuar a partida salva. Teste também sem internet e clicando em *Depois*. Rodar em modo de desenvolvimento não vale como teste.

**Sem publicar nada:** instale a versão atual, monte a próxima com `npx electron-builder --win --publish never -c.extraMetadata.version=<número> -c.directories.output=<pasta>`, sirva essa pasta em HTTP e troque o `app-update.yml` da cópia instalada por `provider: generic` com esse endereço. Testa tudo, menos o GitHub.
