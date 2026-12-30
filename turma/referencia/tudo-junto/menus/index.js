// Lista de telas. Tela nova: um arquivo em telas/ e um nome aqui.
import titulo from'./telas/titulo.js';import principal from'./telas/principal.js';import configuracoes from'./telas/configuracoes.js';import procurar from'./telas/procurar.js';import sala from'./telas/sala.js';import partida from'./telas/partida.js';import fim from'./telas/fim.js';
export default Object.fromEntries([titulo,principal,configuracoes,procurar,sala,partida,fim].map(t=>[t.id,t]));
