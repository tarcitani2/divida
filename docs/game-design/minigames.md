# Minigames

**Decidido:** algumas casas do mapa são minigames, com a mesa inteira jogando ao mesmo tempo. **Em aberto:** quais serão.

## Para que servem

A partida é longa e quase toda assistida. O minigame acorda a mesa: ninguém é plateia.

## Regras provisórias

| Item | Valor |
|---|---|
| Duração | 15 a 20 s, mais 3 s de explicação |
| Controle | Uma tecla por pessoa, ou um toque |
| Frequência | Cerca de um a cada uma ou duas rodadas |
| Prêmio | Médio: menor que uma reviravolta, maior que uma casa comum |
| Explicação | Uma frase e um rato demonstrando |

- Sempre um pouco de caos: quem é bom ganha mais vezes, não sempre.
- Perder não tira muito dinheiro; o castigo é visual.

É a **única exceção** à regra de que quem está fora da vez não mexe no resultado. Zoar e Ajudar, nas cenas, continuam só visuais.

## Tipos

| Tipo | Como é |
|---|---|
| Todos contra todos | Cada um por si |
| Um contra a mesa | Quem caiu na casa enfrenta o resto |
| Dupla improvável | O primeiro e o último jogam juntos |

## Três sugestões para começar (não decididas)

- **Batata quente:** a bomba passa de mão em mão; aperte para jogar no vizinho.
- **Pega o ônibus:** segure para correr, solte para não tropeçar; quem chega primeiro senta.
- **Racha a conta:** todos escondem uma escolha, pagar ou fugir. Se todo mundo fugir, a mesa toda paga.

## Cuidados técnicos

- O servidor decide. Nada que dependa de reflexo exato: a rede atrasa cada um de um jeito.
- **Pense primeiro no online**, com uma tela por pessoa: é o modo principal, e permite escolha secreta.
- No mesmo PC são até 4 pessoas, com uma tecla cada e toques curtos. Minigame de escolha secreta não sai no sorteio nesse modo.
- Usa as mesmas peças, movimentos e poses das cenas. Um por pasta em `src/tela/minigames/`; a regra fica em `src/regras/minigames/`.
