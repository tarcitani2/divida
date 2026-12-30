# Fase 4: turma

Os bonecos ganham corpo, braços, cara e molas; os amigos entram no elenco.
**Mudou na 0.10.0:** saíram o pacote cifrado e a senha da turma. Os amigos vêm no jogo, e o código secreto os libera: `docs/telas/titulo.md`.
Leia antes: `docs/animacao/principio.md`, `docs/animacao/poses.md`, `docs/arquitetura/app.md`, `src/tela/personagens/AGENTS.md`.

## Entra

1. **Um esqueleto só** para genéricos e amigos: corpo em malha que curva e amassa, braços com mola, quatro caras, 18 poses, uma por arquivo.
2. **Bonecos genéricos** refeitos pela oficina no mesmo formato dos amigos.
3. **Amigos** na frente do elenco, completado com genéricos até 12. O elenco viaja pela conexão, para quem já entrou na sala.
4. **Ratos** num desenho só, com a cor como opção. O primeiro cuida da roleta.
5. No mapa, quem está na vez acena, ganhou comemora, perdeu murcha.

## Não entra

Palco, falas, personalidades, vozes, pose sentada.

## Pronto quando

- Sem os amigos liberados, o jogo funciona com os genéricos.
- Um convidado sem a senha da sala não recebe nome nem rosto.
- Partida salva com amigos abre num PC sem eles liberados.
