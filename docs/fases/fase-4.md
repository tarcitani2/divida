# Fase 4: turma

Os bonecos ganham corpo, braços, cara e molas; os amigos entram pelo pacote cifrado.
Leia antes: `docs/animacao/principio.md`, `docs/animacao/poses.md`, `docs/arquitetura/app.md`, `src/tela/personagens/AGENTS.md`.

## Entra

1. **Um esqueleto só** para genéricos e amigos: corpo em malha que curva e amassa, braços com mola, quatro caras, 18 poses, uma por arquivo.
2. **Bonecos genéricos** refeitos pela oficina no mesmo formato dos amigos.
3. **Pacote da turma**: `npm run empacota` lê `turma/`, pede a senha e grava `turma.pacote`, cifrado com AES-256-GCM e chave por scrypt. Vai no instalador se existir.
4. **Destrancar**: o app pede a senha uma vez e a guarda com `safeStorage`. O elenco passa a ser os amigos, completado com genéricos até 12.
5. **Nome e rosto só depois da senha da sala**: o elenco viaja pela conexão, para quem já entrou, nunca por endereço público.
6. **Ratos** num desenho só, com a cor como opção. O primeiro cuida da roleta.
7. No mapa, quem está na vez acena, ganhou comemora, perdeu murcha.

## Não entra

Palco, falas, personalidades, vozes, pose sentada.

## Pronto quando

- Sem pacote, sem senha ou com senha errada, o jogo funciona com os genéricos.
- Um convidado sem a senha da sala não recebe nome nem rosto.
- Nada de `turma/` legível dentro do instalador.
- Partida salva com amigos abre mesmo se o pacote sumir.
