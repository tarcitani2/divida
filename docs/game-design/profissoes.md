# Profissões

Doze, uma por arquivo em `conteudo/profissoes/`. **A lista é provisória**: a IA escolheu porque a pessoa pediu para seguir sem consulta. Trocar uma é trocar um arquivo.

**Quando:** a primeira parada de cada um, em cena no palco. O objeto do ofício despenca e fica na mão da pessoa até o fim. Ninguém repete.

| Profissão | Salário | Vantagem |
|---|---|---|
| Funcionário de cartório | R$ 400 | Carteira assinada, e só: o salário já é a vantagem |
| Dono de pastelaria | R$ 300 | Bom de caixa: na Mista, ganho rende 30% a mais |
| Técnico de informática | R$ 280 | Desliga e liga de novo: na Mista, perde 40% a menos |
| Salva-vidas | R$ 270 | Nada contra a maré: Reviravolta ruim cai 30% |
| DJ de casamento | R$ 250 | Sabe sair de fininho: na Aposta, perde 30% a menos |
| Motoboy | R$ 250 | Desvia de tudo: na Sorte, prejuízo cai pela metade |
| Criador de galinhas | R$ 220 | De grão em grão: na Aposta, ganho rende 20% a mais |
| Corretor | R$ 200 | Vende até sombra: na Sorte, ganho rende 30% a mais |
| Mágico de festa | R$ 200 | Some com a conta: na Sorte, prejuízo cai 30% |
| Concurseiro | R$ 180 | Estudou o edital: aposta certa rende 40% a mais |
| Coach | R$ 150 | Nunca é prejuízo, é lição: Reviravolta ruim cai pela metade |
| Influencer | R$ 120 | Viraliza: ganho de Reviravolta rende metade a mais |

## Molde

| Campo | O que é |
|---|---|
| `salario` | O que recebe no Dia de Pagamento, parando ou só passando. Sem profissão, R$ 250 |
| `vantagem` | Multiplica o ganho ou o prejuízo de um tipo de casa: Sorte, Aposta, Mista ou Reviravolta. Os valores que a pessoa vê antes de escolher já vêm certos |
| `objeto` | Peça da biblioteca que ela passa a carregar |
| `cenario`, `fala` | Onde a profissão chega, e a piada |

**Azar de ofício:** uma situação normal, em `conteudo/situacoes/`, com o id da profissão em `profissoes`. Na casa de Sorte, uma em cada quatro vezes (`propria` em `economia.json`) sai a da profissão, se ainda não saiu. Hoje há uma por profissão; o alvo é duas ou mais.

## Equilíbrio

- Nenhuma ganha mais de 1,5 vez a média: `npm run simula` mostra a tabela. Hoje todas ficam entre 0,97 e 1,04.
- O objeto entra por cima, sem trocar a roupa: a pessoa tem que continuar reconhecível.
