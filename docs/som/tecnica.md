# Som no código

Web Audio puro, do próprio navegador. Sem biblioteca: precisamos de canais, laço, tom e volume, e isso ele já faz.

## O que já existe

Tudo é gerado na hora, sem nenhum arquivo, em `src/tela/som/receitas/`: uma receita por evento, por família. É **provisório**: serve para decidir ritmo e clima. A gravação substitui a receita, e quem chama não muda.
Nenhuma IA ouviu o resultado; só foram medidos volume, estouro e notas. O ouvido é da pessoa.

## Uma porta só

```ts
som.toca('pancada-lata', { peso: 0.8, x: 0.3 })  // peso muda volume e tom; x vai de -1 a 1
som.abreEspaco(8, 0.6)                            // baixa a música: dB e tempo de volta
som.abafa(true)                                   // atrás da cortina
som.mudaVolume('vozes', 0.5)                      // fica lembrado no aparelho
som.musica('mapa')                                // a mesma de novo não recomeça
som.zona('praia')                                 // troca os instrumentos do mapa
```

- Só `src/tela/som/` cria nó de áudio. O resto chama pelo **evento**, nunca pelo arquivo.
- Evento sem arquivo não quebra nada: avisa uma vez no console e segue mudo. Dá para programar o jogo inteiro antes de existir som.
- `conteudo/som/eventos.json` liga evento a arquivos, canal, volume, variações e limite.

## Online

Áudio não passa pela rede. O servidor manda o que aconteceu; cada tela toca o seu. A variação sai da mesma semente da cena, então todos ouvem a mesma versão.
Toques de Zoar e Ajudar tocam na hora em quem apertou, sem esperar resposta.

## Primeiro toque

O navegador bloqueia o som até a pessoa interagir. Mas a abertura roda antes de qualquer clique.
**Provisório:** antes dela, tela preta com um interruptor de luz e "acenda a luz para começar". O clique libera o som e vira a primeira piada.
Crie o áudio nesse toque; ao voltar de aba escondida ou de ligação no celular, retome.

## Arquivos

| Item | Regra |
|---|---|
| Original | WAV 48 kHz, em `som/entrada/`, fora do pacote do jogo |
| No jogo | MP3: efeito mono a 96 kbps, música estéreo a 160 kbps |
| Laço | MP3 ganha um silêncio nas pontas; use `loopStart` e `loopEnd` do evento |
| Corte | Efeito começa em até 5 ms. Silêncio na frente vira atraso |
| Nome | `som/<canal>/<evento>-<n>.mp3` |

MP3 por ser o mais garantido em todos os navegadores. O Opus é menor, mas o histórico dele no Safari é irregular; só vale trocar depois de testar num iPhone de verdade.

## Peso

| Pacote | Limite | Quando carrega |
|---|---|---|
| Menu e abertura | 0,6 MB | Junto com a primeira tela |
| Tabuleiro e palco | 2 MB | Durante o loading falso |
| Cada música | 1,8 MB | Quando a zona se aproxima |
| Vozes de um amigo | 0,4 MB | Só de quem está na partida |

- Efeito curto fica decodificado na memória. Um minuto estéreo decodificado ocupa cerca de 23 MB: guarde **no máximo duas músicas** ao mesmo tempo.
- Até 24 sons simultâneos no PC e 12 no celular. Passou, corta o menos importante, pela ordem de `docs/som/mixagem.md`.

## Testes

- `node ferramentas/confere-acervo.mjs` acusa evento sem arquivo que diz estar pronto, arquivo solto e som sem licença.
- Teste automático: toda situação e todo movimento citam eventos que existem.
- O resto é ouvido: uma tela de teste com todos os eventos em botões, feita na Fase 5.
