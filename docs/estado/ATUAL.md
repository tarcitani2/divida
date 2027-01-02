# Estado atual

Substitua este texto ao fim de cada tarefa. Máximo de 40 linhas.

**Atualizado em:** 01/01/2027

## Onde estamos

**A 0.10.1 é a versão publicada.** O jogo está completo: abertura, menus, ilha, palco, profissões, minigames, 53 situações, música e cerimônia final; no mesmo PC, na mesma rede e pela internet, como app que se atualiza. Ela trouxe a auditoria de qualidade e de espaçamento: noite simulada com nove jogadores e 80 turnos sem erro, e todas as telas medidas em oito tamanhos.

- **Os amigos começam escondidos.** O código secreto na tela inicial os libera, por setas, WASD ou dedo: `docs/telas/titulo.md`.
- **Modo teste** encena qualquer coisa sem jogar até ela: `docs/arquitetura/modo-teste.md`.
- `npm run celular` abre numa moldura de celular; `npm run portatil` leva o repositório inteiro num zip.
- **Mexeu em tela?** `npm run navegador` e `npm run espacamento` acusam sobreposição, corte e desalinho.
- Equilíbrio medido: `docs/game-design/equilibrio.md`.

## Próxima tarefa

**Noite de teste com a turma**, com o roteiro de `docs/game-design/equilibrio.md`. Depois dela, corrigir e fechar a 1.0.

## Esperando a pessoa

- Jogar e dizer o que não gostou. Cada versão nova continua esperando o pedido dela para ser publicada.
- Apagar o repositório antigo `divida-turma` no GitHub: a IA não tem acesso para isso.
- Trocar o que não gostar nas profissões, nos minigames, nos textos e na música.
- Contar personalidade e piadas internas, e gravar as vozes, se quiserem.

## Referência visual

`turma/referencia/tudo-junto/` é o protótipo aprovado: compare o resultado, não copie o código inteiro. `arte/biblioteca/` tem 103 peças catalogadas.

## Não testado

- Versão portátil em outro PC: aqui rodou sem usar o Node instalado.
- Instalação em outro PC, e os avisos do Windows (aplicativo desconhecido e firewall).
- Duas casas diferentes: o link da internet foi testado de verdade, mas com os dois lados neste PC.
- Radmin e Hamachi com outra pessoa; o endereço do Radmin já aparece no convite.
- Celular de verdade e fluidez em PC sem placa de vídeo.
- O som: nenhuma IA ouviu. Foram medidos volume, estouro e silêncio de cada faixa e voz.
