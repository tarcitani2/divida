# Em aberto

Falta a pessoa decidir. Até lá, use o valor provisório e deixe-o em `conteudo/`, nunca preso no código.

| Assunto | Provisório | Sugestão da IA |
|---|---|---|
| Símbolo das casas de Pagamento, Profissão e Minigame | R$ verde, maleta azul e estrela rosa | A pessoa olhar e aprovar |
| Lista de profissões e salários | Doze, em `conteudo/profissoes/` | Ler a lista e trocar as que não tiverem graça para a turma |
| Valores de tudo | `conteudo/economia.json` | Calibrar com partidas simuladas |
| O que conta como patrimônio | Dinheiro menos dívidas; a lista de bens existe, vazia | Somar bens (casa, carro, negócio), com valor que muda |
| Número exato de casas | 102 pela rua, 94 pela passarela | Medir com a turma jogando |
| Zonas além das quatro atuais | Centrão, Praia, Morro e Roça | Duas a mais, ligadas às profissões |
| 12 placares na tela do celular | Varal encolhido | Mostrar vizinhos da vez e abrir o resto |
| Quais minigames ficam | Batata quente, Pega o ônibus e Racha a conta | Jogar os três com a turma antes de fazer outros |
| Como as primeiras casas dão a profissão | Primeira parada de cada um sorteia, sem repetir | Igual: as seis primeiras casas já são de profissão |
| Música | Sete faixas sobre o tema ré, fá, lá, sol sustenido, lá | Ouvir e aprovar; trocar o tema muda todas de uma vez, em `partitura.ts` |
| Vozes dos amigos | Murmúrio genérico | Cada um grava 10 sons no celular |
| Começo com som liberado | Interruptor de luz antes da abertura | Ver `docs/som/tecnica.md` |
| Pular o final no online | Só se todos apertarem | Igual |
| Juros do empréstimo | 20%, cobrados uma vez, na hora do empréstimo | Igual, para a dívida não virar bola de neve |
| Bônus de chegada | 1º R$ 1.000, 2º R$ 600, 3º R$ 300 | Calibrar com partidas simuladas |
| Animação do sorteio da ordem | Lista simples, aparecendo um nome por vez | Definir com os menus |
| Votação para encerrar | Mais da metade dos conectados; quem não vota conta como não | Igual |
| Senha da turma, para o pacote cifrado | Nenhuma; sem ela o instalador sai só com genéricos | A pessoa escolhe uma frase de 5 palavras ou mais e roda `npm run empacota` |
| Personalidade, falas e história de cada um | Falas neutras, iguais para todos | A pessoa manda um áudio por amigo; as piadas internas já têm lugar em `turma/situacoes/` |
| Consulta de marca do nome no INPI | Não feita | Fazer antes de divulgar para fora da turma |
