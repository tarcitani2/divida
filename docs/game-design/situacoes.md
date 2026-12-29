# Situações

Situação é o que acontece numa casa: um texto curto, um resultado e uma cena no palco.

## Anatomia

| Parte | Regra |
|---|---|
| Título | Até 3 palavras: "Boleto vencido" |
| Fala final | Até 6 palavras, tom de amigo: "Vencido desde quando?" |
| Efeito | Um valor, ou duas opções com valor e chance |
| Montagem | Cenário, objetos, movimentos, poses e som, tudo já existente se possível |
| Filtro | `profissoes`: lista de quem pode receber; vazia vale para todos |

## Como escrever uma boa

1. Parte de algo que já aconteceu com todo mundo.
2. A piada está na imagem, não no texto. Se precisa explicar, troque.
3. Quem se dá mal parece azarado, não burro nem humilhado.
4. Tem três finais visuais: neutro, zoado pela plateia e ajudado pela plateia. O dinheiro é o mesmo nos três.

## Limites

- Provocação entre os amigos da mesa, sim. Deboche de grupo de pessoas, não.
- Sem marca real, político ou pessoa de fora da turma.
- Piada interna sobre alguém só entra com o ok de quem é o alvo.

## Tipos

| Tipo | O que o arquivo traz | Quem dá o valor |
|---|---|---|
| `sorte` | Título, fala e efeito | O arquivo |
| `aposta` | Título, pergunta, dois botões e três falas: `seguro`, `ganhou`, `perdeu` | `economia.json` |
| `mista` | O mesmo, sem `seguro` | `economia.json` |
| `reviravolta` | Título, fala e `lado`: `ganha` ou `perde` | `economia.json` |

Em Aposta e Mista, a pergunta e os botões aparecem no mapa, com os valores; a cena vem depois da escolha, com a fala do resultado.

## Quantas temos

Uma partida de 4 pessoas tem cerca de 115 paradas; uma de 12, cerca de 350. **Repetição é o maior risco do jogo.**

| Tipo | Gerais | Textos |
|---|---|---|
| Sorte | 16 | 48 |
| Aposta | 9 | 27 |
| Mista | 8 | 24 |
| Reviravolta | 8 | 24 |

- `variacoes` usa a mesma montagem e troca o texto. Toda situação geral tem pelo menos duas.
- Cada tipo tem o próprio baralho: nada volta antes de a lista do tipo rodar. Ao voltar, sai a próxima variação.
- Outra forma barata: mesma piada com outro cenário, objeto ou final.

## Ordem de uso

1. Uma em cada quatro vezes, o azar de ofício de quem está na vez, se ainda não saiu.
2. As internas da turma, até acabarem.
3. As gerais, ao acaso.

## Piadas internas

Ficam em `turma/situacoes/`, no mesmo formato, e entram no pacote com `npm run empacota`. Usam os cenários e as peças públicas. **Só entram com o ok de quem é o alvo**, e nunca são citadas aqui.
