# Modo teste

Encena qualquer coisa do jogo na hora, sem jogar até ela aparecer. Serve à pessoa e à IA. **Use sempre que for conferir algo na tela.**

## Como abrir

| Onde | Como |
|---|---|
| No jogo | Configurações, **Modo teste**. Na partida, botão **Teste** ou tecla T |
| Por endereço | `#teste` no fim do endereço. Pula abertura e loading |
| No app | `Modo teste.cmd`, na versão portátil, ou `npm start -- --teste` |
| Numa moldura de celular | `npm run celular`, botão **Modo teste** |

## O que dá para pedir

O painel lista tudo. No endereço, cada campo vai depois de `&`:

| Pedido | Endereço | Observação |
|---|---|---|
| Situação | `#teste&tipo=situacao&id=pescaria&versao=1` | `id` é o nome do arquivo em `conteudo/situacoes/`; sem `versao`, sai o primeiro texto |
| Profissão | `#teste&tipo=profissao&id=dj` | |
| Minigame | `#teste&tipo=minigame&qual=batata` | `batata`, `onibus` ou `racha` |
| Roleta | `#teste&tipo=andar&casas=3` | Para no número pedido |
| Lugar | `#teste&tipo=ir&trecho=inicio` | Fim de um trecho: a próxima casa é a bifurcação ou a chegada |
| Dinheiro | `#teste&tipo=dinheiro&valor=-5000` | Mais do que há vira empréstimo |
| Votação | `#teste&tipo=votacao` | Três na chegada |
| Final | `#teste&tipo=fim` | Falta só apertar "Ver resultado" |

`&quantos=12` muda o número de jogadores, de 2 a 12. Vale com qualquer pedido.

## Regras

- É uma partida **à parte**: a salva espera intacta e volta ao sair, ao criar sala ou se a tela cair. Nada do teste é gravado.
- Só o dono, e só com a sala fechada: não existe trapaça online.
- Passa pelas regras de verdade. O teste escolhe **o que** acontece, nunca **como**.
- No Racha a conta, só a primeira pessoa da tela escolhe. Os outros ficam parados e pagam.
- Não cobre o que precisa de outra máquina: sala online, prazo de 45 segundos e atualização.

## Onde fica

O pedido está em `src/contratos/ensaio.ts`; o que ele faz, em `src/regras/ensaio.ts`; o painel, em `src/tela/ensaio.ts`. Coisa nova no jogo entra sozinha se for situação ou profissão. Tipo novo de pedido é um caso em cada arquivo.

## O celular

`npm run celular` monta `dist/celular/`: o jogo inteiro numa página avulsa, com a sala rodando nela mesma. Sem sala online. O código secreto vale lá também, com o dedo ou com o teclado. O endereço da moldura também aceita `#teste&…`.
