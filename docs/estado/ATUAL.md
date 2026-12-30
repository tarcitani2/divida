# Estado atual

Substitua este texto ao fim de cada tarefa. Máximo de 40 linhas.

**Atualizado em:** 30/12/2026

## Onde estamos

**Fases 1 a 9 prontas e juntas na `main`. A 0.9.1 é a primeira versão publicada**, só com genéricos. O jogo está completo: abertura, menus, ilha, palco, profissões, minigames, 53 situações, música e cerimônia final; no mesmo PC, na mesma rede e pela internet, como app que se atualiza.

- **Modo teste** encena qualquer coisa sem jogar até ela: `docs/arquitetura/modo-teste.md`.
- `npm run celular` abre numa moldura de celular; `npm run portatil` leva o repositório inteiro num zip.
- Equilíbrio medido: `docs/game-design/equilibrio.md`.
- Online, na Fase 6: três navegadores com queda, volta pela chave, lugar confirmado pelo dono e queda do servidor.

## Próxima tarefa

**Noite de teste com a turma**, com o roteiro de `docs/game-design/equilibrio.md`. Depois dela, corrigir e fechar a 1.0.

## Esperando o ok da pessoa

- Jogar e dizer o que não gostou. Cada versão nova continua esperando o pedido dela para ser publicada.
- Escolher a senha da turma e rodar `npm run empacota`: sem isso, o instalador sai só com genéricos.
- Trocar o que não gostar nas profissões, nos minigames, nos textos e na música.
- Contar personalidade e piadas internas, e gravar as vozes, se quiserem.

## Referência visual

`turma/referencia/tudo-junto/` é o protótipo aprovado: compare o resultado, não copie o código inteiro. `arte/biblioteca/` tem 103 peças catalogadas.

## Não testado

- Atualização pelo GitHub: testada com um servidor local no lugar dele (0.1.0 para 0.1.1). Pelo GitHub, só dá para ver quando sair a próxima versão.
- Versão portátil em outro PC: aqui rodou sem usar o Node instalado.
- Instalação em outro PC, e os avisos do Windows (aplicativo desconhecido e firewall).
- Duas casas diferentes: o link da internet foi testado de verdade, mas com os dois lados neste PC.
- Radmin e Hamachi com outra pessoa; o endereço do Radmin já aparece no convite.
- Celular de verdade e fluidez em PC sem placa de vídeo.
- O som: nenhuma IA ouviu. Foram medidos volume, estouro e silêncio de cada faixa e voz.
