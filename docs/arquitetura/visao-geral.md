# Arquitetura

## Ferramentas

| Parte | Escolha | Por quê |
|---|---|---|
| Linguagem | TypeScript, dos dois lados | Uma só linguagem; o tipo pega erro de IA antes de rodar |
| Mapa, palco, personagens | PixiJS 8 | Usa a placa de vídeo e tem malha que deforma imagem |
| Menus | HTML e CSS puros | Texto nítido, acessível, sem biblioteca extra |
| App | Electron | Janela própria, servidor embutido, procura de salas e atualização; ver `docs/arquitetura/app.md` |
| Servidor | Node 24 ou mais novo | Roda dentro do app de quem cria a sala |
| Conexão | WebSocket (`ws`) | Mensagens curtas nos dois sentidos |
| Conferência de dados | Zod | Valida conteúdo e mensagens com o mesmo esquema |
| Testes | Vitest | Rápido e simples |
| Montagem | Vite | Só para a parte da tela |

Em desenvolvimento, o Node executa o TypeScript direto; no app, o código vai compilado. O Node só remove os tipos, não os confere. `npm run confere` roda o `tsc` para isso. Evite `enum` e `namespace`: não funcionam nesse modo.

## Pastas

```
conteudo/          dados em JSON: situações, cenários, economia, mapa, falas, som
src/
  regras/          o jogo em si; funções puras, sem tela e sem rede
  contratos/       mensagens e tipos que servidor e tela dividem
  servidor/        sala, conexão, guarda da partida
  app/             janela, procura de salas e atualização
  tela/
    nucleo/        câmera, molas, carregamento de arte, relógio
    mapa/          ilha, trilha, peças
    palco/         cortina, montador de cenas, movimentos/, cenas/ excepcionais
    personagens/   corpo, braços, poses
    ratos/         um esqueleto só; colorido no palco, silhueta no loading
    menus/         uma pasta por tela
    minigames/     um arquivo por minigame
    final/         cerimônia do pódio
    som/           única pasta que toca áudio
    loading/       uma cena por arquivo
arte/              biblioteca/ de peças, catálogo, entrada/ e folhas/ geradas
som/               musica/, efeitos/, vozes/ e entrada/
ferramentas/       scripts de arte, conferência, celular e versão portátil
docs/              um assunto por arquivo
turma/             repositório privado à parte: tudo o que é dos amigos, e os protótipos
```

## Quem pode usar quem

```
conteudo ← regras ← servidor → contratos ← tela
                      ↑
                     app
```

- `regras` só importa `contratos` e recebe `conteudo` pronto.
- `tela` nunca importa `regras` nem `servidor`. De fora de `src/`, lê só `arte/folhas/` e `conteudo/falas/`.
- Quem junta mapa e palco é `src/tela/partida.ts`; quem junta as telas é `src/tela/inicio.ts`.
- Dentro de `tela/`, quatro pastas são **de uso comum**: `nucleo`, `personagens`, `ratos` e `som`. Qualquer outra pode importar delas.
- `mapa`, `palco`, `menus`, `loading`, `minigames` e `final` não importam umas das outras. Precisou? O pedaço comum sobe para uma das quatro.
- Um teste percorre os `import` e falha se alguém furar isso.

## Código limpo

Antes de escrever uma função, nesta ordem:

1. **Procure** no projeto pelo que ela faz, não só pelo nome que você daria.
2. Existe igual? Use. Existe parecida? Amplie, se continuar fazendo uma coisa só.
3. O navegador, o Node ou uma dependência já instalada faz? Use direto, sem embrulhar.
4. Só então crie, na pasta dona do assunto.

- Cada conta ou regra existe em **um lugar só**. Dinheiro, sorteio e patrimônio principalmente.
- Usada por uma pasta, mora nela. Usada por duas ou mais da tela, sobe para `tela/nucleo/`. Não existe pasta `utils`.
- Parecido por acaso não é repetição: não junte duas coisas que mudam por motivos diferentes.
- Não crie "para o futuro": opção que ninguém liga, camada que só repassa, tipo genérico com um uso.
- Trocou uma função? Apague a antiga na mesma tarefa. Nada de código comentado nem versão `2`.
- Modular é separar assuntos, não picar: função de uma linha usada uma vez fica onde é usada.

Conferência: `npm run confere` acusa código sem uso, com o TypeScript e o Knip. O que a ferramenta não vê, como duas funções iguais de nomes diferentes, é revisado no fim de cada etapa.

## Partida só no mesmo PC

Modo secundário, pouco usado: não ganha código próprio. O servidor roda igual, na própria máquina, com vários lugares na mesma tela.
Até 4 pessoas. Quem quiser tela própria entra pelo navegador do seu aparelho, como no online.

## Fases

| Fase | Entrega | Versão |
|---|---|---|
| 1. Esqueleto | Partida inteira sem arte, **já como app instalável que se atualiza sozinho**. Especificada em `docs/fases/fase-1.md` | 0.1.0 |
| 2. Online | Sala, senha, procurar sala, link, quem escolhe quem, queda e volta, em duas redes diferentes. Ainda sem arte: é quando custa menos | 0.2.0 |
| 3. Mapa | Ilha aumentada para cerca de 100 casas, câmera, bifurcação, passarela, HUD | 0.3.0 |
| 4. Turma | Nove personagens, poses, molas, pacote cifrado da turma, e os ratos num desenho só | 0.4.0 |
| 5. Palco | Cortina, plateia, três situações montadas por JSON, primeiros sons | 0.5.0 |
| 6. Menus | Abertura, título, menus, loadings e final | 0.6.0 |
| 7. Profissões e minigames | Doze profissões ou mais e os três primeiros minigames | 0.7.0 |
| 8. Conteúdo | 40 situações, músicas, vozes e, por último, as piadas internas | 0.8.0 |
| 9. Equilíbrio | Partidas simuladas, ajuste de valores, noite de teste com a turma | 0.9.0 |

Cada fase termina jogável, com teste e **funcionando online**. Antes de começar uma, escreva a especificação dela em `docs/fases/`, no molde da fase 1, e peça a aprovação da pessoa.
