# Em aberto

Falta a pessoa decidir. Até lá, use o valor provisório e deixe-o em `conteudo/`, nunca preso no código.

| Assunto | Provisório | Sugestão da IA |
|---|---|---|
| Símbolo das casas de Pagamento, Profissão e Minigame | R$ verde e maleta azul; Minigame ainda sem | A pessoa olhar e aprovar |
| Lista de profissões e salários | Nenhuma; precisa de pelo menos 12 | Ver `docs/game-design/profissoes.md` |
| Valores de tudo | `conteudo/economia.json` | Calibrar com partidas simuladas |
| O que conta como patrimônio | Dinheiro menos dívidas; a lista de bens existe, vazia | Somar bens (casa, carro, negócio), com valor que muda |
| Número exato de casas | 102 pela rua, 94 pela passarela | Medir com a turma jogando |
| Zonas além das quatro atuais | Centrão, Praia, Morro e Roça | Duas a mais, ligadas às profissões |
| 12 placares na tela do celular | Varal encolhido | Mostrar vizinhos da vez e abrir o resto |
| Quais minigames entram | Nenhum | Começar com três, em `docs/game-design/minigames.md` |
| Como as primeiras casas dão a profissão | Primeira parada de cada um sorteia, sem repetir | Um trecho inicial só de casas de profissão |
| Tema musical | Ré, fá, lá, sol sustenido, lá; já toca no menu | Ouvir e aprovar antes das outras faixas |
| Vozes dos amigos | Murmúrio genérico | Cada um grava 10 sons no celular |
| Começo com som liberado | Interruptor de luz antes da abertura | Ver `docs/som/tecnica.md` |
| Pular o final no online | Só se todos apertarem | Igual |
| Empate no pódio | Sem regra visual | Dois no mesmo degrau |
| Juros do empréstimo | 20%, cobrados uma vez, na hora do empréstimo | Igual, para a dívida não virar bola de neve |
| Bônus de chegada | 1º R$ 1.000, 2º R$ 600, 3º R$ 300 | Calibrar com partidas simuladas |
| Animação do sorteio da ordem | Lista simples, aparecendo um nome por vez | Definir com os menus |
| Votação para encerrar | Mais da metade dos conectados; quem não vota conta como não | Igual |
| Senha da turma, para o pacote cifrado | Nenhuma; sem ela o instalador sai só com genéricos | A pessoa escolhe uma frase de 5 palavras ou mais e roda `npm run empacota` |
| Personalidade, falas e história de cada um | Falas neutras, iguais para todos | A pessoa manda um áudio por amigo; precisa até a Fase 5 |
| Consulta de marca do nome no INPI | Não feita | Fazer antes de divulgar para fora da turma |
