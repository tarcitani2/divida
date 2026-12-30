# Fase 5: palco

A casa de Sorte vira cena de teatro, montada pelo JSON da situação, com a plateia mandando no show e nunca no dinheiro.
Leia antes: `docs/animacao/cenas.md`, `docs/animacao/movimentos.md`, `docs/visual/palco.md`, `docs/visual/plateia.md`, `docs/gameplay/plateia.md`, `docs/som/tecnica.md`.

## Entra

1. **Montador único**: cenário, objetos, ator, ratos e placa saem do JSON. Nenhuma situação tem código próprio.
2. **Movimentos** de objeto, um por arquivo.
3. **Plateia** de costas, em silhueta, com balões, e a cadeira de quem está em cena vazia.
4. **Zoar e Ajudar** por 4 segundos. O servidor conta, limita a 12 toques por segundo por pessoa e decide o final: neutro, zoado ou ajudado.
5. **Pular**, de quem está na vez. Mostra o resultado na hora.
6. **Ratos** que montam o cenário e se dão mal, um desastre por cena.
7. **Primeiros sons**, gerados na hora, sem arquivo: roleta, passos, cortina, pancada, dinheiro e plateia.

## Não entra

Aposta, mista e reviravolta no palco (Fase 8, junto com o conteúdo), pódio, música de verdade.

## Pronto quando

- As três situações rodam nos três finais, com o mesmo valor em todos.
- Zoar e ajudar de outro aparelho aparece para todos, no assento de quem apertou.
- A partida não espera ninguém por causa da animação, e o prazo desconta a cena.
- Sem som liberado ou com "reduzir movimento", tudo funciona.
