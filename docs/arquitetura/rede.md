# Rede

## Prioridade

**O online é o modo principal.** Entra na Fase 2, antes da arte, e toda fase seguinte só termina se funcionar nele.

## Modelo

Quem cria a sala hospeda: o servidor liga dentro do app dele. Os outros entram pelo próprio app ou, sem instalar nada, por um link no navegador.
Fechou o app de quem hospeda, a sala cai para todos; a partida fica salva no PC dele.

## Como achar a sala

| Caminho | Funciona quando | Precisa de |
|---|---|---|
| **Procurar sala** | Mesma rede, ou mesma rede virtual (Radmin, Hamachi) | Só o app |
| **Código ou link** | Qualquer lugar da internet | Só o app; o link também abre no navegador |

- *Procurar sala*: quem hospeda anuncia na rede, por UDP, a cada 2 segundos: nome, dono, quantos, se tem senha e se já começou. Nunca a senha nem nomes de quem está dentro. Sala que passa 6 segundos sem anunciar some da lista.
- O navegador não consegue procurar na rede; por isso essa tela só existe no app.
- **Não há lista mundial de salas**: isso pediria um servidor ligado o tempo todo. Decidido manter custo zero.
- Na primeira vez, o Windows pergunta sobre o firewall. Avise antes, em linguagem simples.
- Rede virtual nem sempre repassa anúncio. Testar no Radmin e no Hamachi na Fase 2; se falhar, código e link continuam valendo.

O link sai de um túnel temporário (`cloudflared`), sem conta e sem custo; o endereço muda a cada vez. O app baixa uma versão fixa, confere o SHA-256 e só mostra o link depois de conseguir abri-lo: já levou de 17 segundos a 11 minutos. Código da sala = começo do endereço, antes de `.trycloudflare.com`.

O link temporário é um serviço de teste da Cloudflare, sem garantia de disponibilidade e com limite de 200 pedidos simultâneos. Para 12 pessoas em WebSocket sobra. Ele não aceita Server-Sent Events: use só WebSocket.

O Banco Imobiliário da turma tem um ponto de encontro próprio, que abre em menos de 1 segundo e pede uma conta gratuita na Cloudflare, do dono do projeto. Se a demora do túnel incomodar, é o próximo passo.

## Escolha de personagem

- O servidor manda para todos quem está **olhando** cada personagem e quem já **pegou**. Olhar é livre; pegar é de quem o servidor recebeu primeiro.
- Tentou pegar um ocupado? Recusa, com o nome do dono. Pegar outro solta o anterior.
- A partida começa quando todos pegaram, por ordem do dono da sala.

## Duas portas

A janela do app usa uma porta só deste PC (45869): quem entra por ela é o **dono**. Os convidados usam outra (45870), aberta só enquanto a sala está aberta, inclusive pelo túnel, e nunca têm poder de dono. Porta ocupada: o jogo pega outra livre. O anúncio sai na 45871, por UDP.

## Regras das mensagens

- A tela manda **intenção**: `girar`, `escolher`, `zoar`. O servidor responde com o que aconteceu.
- Toda mensagem tem esquema Zod em `src/contratos`. Inválida é ignorada e registrada.
- Animação viaja como nome e semente: `{ cena: "boleto", final: "zoado", semente: 81 }`. Nunca posição de braço nem quadro.
- Mudou uma mensagem de forma incompatível? Aumente a versão do protocolo.

## Queda e volta

- Cada lugar tem uma chave guardada no aparelho. Quem volta com ela retoma o mesmo personagem.
- **Página recarregada**, o que o celular faz sozinho quando a pessoa sai para responder uma mensagem: a aba lembra apelido e senha até fechar, e volta direto para a mesa, sem abertura. Se a senha mudou, volta para a porta.
- **Perdeu a chave** (o endereço do link muda quando a sala reabre)? Escolhe o próprio personagem, e o dono da sala confirma.
- Caiu ou **sumiu sem cair**: 45 segundos sem agir na própria vez e o servidor joga por ele, na opção segura, com aviso aos 15 finais. Vale para tudo que espera alguém.
- Só quem está conectado conta na votação para encerrar.
- O servidor grava a partida em disco a cada turno, com a versão do formato. Fechou sem querer, reabre de onde parou. Versão que não sabe ler: avisa e guarda o arquivo, nunca apaga.

## Segurança mínima

- Sala com senha curta. Cinco erros seguidos bloqueiam a origem por um minuto.
- Nome de jogador é texto, nunca HTML.
- O servidor só entrega arquivos da pasta publicada.
- O elenco só é entregue a quem já entrou na sala. Os amigos aparecem para todos se o dono fez o código secreto.
- Registro sem senha, chave ou endereço das pessoas.
