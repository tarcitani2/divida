# Fase 2: online

A mesma partida da Fase 1, com cada pessoa no seu aparelho. Ainda sem arte.
Leia antes: `docs/arquitetura/rede.md`, `docs/telas/menus.md`, `docs/game-design/regras.md`.

## Entra

1. **Criar sala** com nome, apelido e senha. O servidor passa a ouvir também a rede; a porta particular da janela continua só neste PC.
2. **Procurar sala** no app: anúncio por UDP a cada 2 segundos, some depois de 6.
3. **Código ou link**: endereço da rede de casa e, pedindo, link temporário da internet pelo `cloudflared`. Só aparece depois de o próprio app conseguir abri-lo.
4. **Quem escolhe quem**: quem está olhando, quem já pegou, e a lista de quem falta. O dono começa quando todos pegaram, e pode tirar alguém.
5. **Queda e volta**: chave guardada no aparelho; sem a chave, a pessoa pede o lugar e o dono confirma.
6. **Ausência**: 45 segundos sem agir, o servidor joga pela pessoa na opção segura, com aviso aos 15 finais. Só com a sala aberta.
7. **Votação** só com quem está conectado.
8. **Segurança**: cinco senhas erradas bloqueiam a origem por um minuto; limite de mensagens, de tamanho e de conexões; link da internet só com senha.

## Não entra

Arte, som, ponto de encontro próprio, lista mundial de salas, conversa por texto.

## Como funciona

- Duas portas para a mesma sala. A **particular** (`127.0.0.1`) é a da janela do app: quem entra por ela é o dono. A **aberta** é a dos convidados, inclusive pelo túnel, e nunca dá poder de dono.
- Quem entra numa sala pelo app continua usando a tela do próprio app; do outro PC só vêm dados.
- A tela mostra o `momento` que o servidor manda (`escolha` ou `partida`), igual para todos.
- O arquivo salvo guarda também de quem é cada lugar, com a chave embaralhada.

## Pronto quando

- Três navegadores separados jogam uma partida até o fim, sem erro no console.
- Um cai na própria vez, volta com a chave e continua com o mesmo personagem.
- Um perde a chave, pede o lugar e o dono confirma.
- Quem some por 45 segundos não trava a mesa.
- Senha errada cinco vezes bloqueia; convidado não consegue começar, tirar nem fechar.
- Duas instâncias se acham na rede pelo anúncio.
- Link da internet aberto de verdade, com senha.
