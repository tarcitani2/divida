import{el,botao,quadro,escolha,ajuda}from'../pecas/basico.js';import{som}from'../../som/index.js';
export default{id:'configuracoes',fundo:'voo',musica:'tema-titulo',monta(raiz,{vai,prefs,formata}){const vol=[['0','Mudo'],['.3','Baixo'],['.6','Médio'],['1','Alto']];raiz.append(quadro('Configurações',
 escolha('Música',vol,prefs.musica,v=>{prefs.musica=v;som.volume('musica',+v)}),
 escolha('Efeitos',[['0','Mudo'],['.4','Baixo'],['.8','Médio'],['1.2','Alto']],prefs.efeitos,v=>{prefs.efeitos=v;som.volume('efeitos',+v)}),
 escolha('Loadings',[['alternar','Alternar'],['assistir','Assistir'],['apertar','Apertar']],prefs.loading,v=>prefs.loading=v),
 escolha('Formato da tela',[['auto','Automático'],['16:9','16:9'],['21:9','21:9']],prefs.formato,v=>{prefs.formato=v;formata()}),
 escolha('Rodadas',[[1,'1'],[2,'2'],[4,'4']],prefs.rodadas,v=>prefs.rodadas=v),
 escolha('Letra',[['1','Normal'],['1.15','Grande']],prefs.letra,v=>{prefs.letra=v;document.documentElement.style.setProperty('--letra',v)}),
 el('div',{class:'pe'},botao('Voltar',()=>vai('principal'),{tipo:'volta',foco:1}),botao('Rever a abertura',()=>vai('titulo',{abertura:1})))),ajuda()||'')}};
