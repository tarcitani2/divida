import{el,botao,letras}from'../pecas/basico.js';
// A cerimônia acontece no palco (cerimonia.js). O placar completo e os botões só entram depois do vencedor.
import{foca}from'../pecas/bico.js';
export default{id:'fim',fundo:'fim',loading:'assistir',monta(raiz,{vai,dados}){const l=dados.podio||[],t0=performance.now();let h=0;
 const dica=el('p',{class:'pula-fim',texto:'aperte uma tecla para pular'});raiz.append(dica);
 const pula=e=>{if(performance.now()-t0>1200&&!e.repeat&&!CERIMONIA.pronta)CERIMONIA.pula()};addEventListener('keydown',pula);addEventListener('pointerdown',pula);
 const mostra=()=>{dica.remove();raiz.append(el('h1',{class:'marca venceu','aria-label':(l[0]?.n||'Alguém')+' venceu na vida!'},...letras((l[0]?.n||'Alguém')+' venceu na vida!')),el('ol',{class:'placar'},...l.map((P,i)=>el('li',{style:`--c:${P.col};--i:${i}`},el('span',{texto:`${i+1}º ${P.n}`}),el('span',{texto:(P.m<0?'−':'')+'R$ '+Math.abs(P.m).toLocaleString('pt-BR')})))),el('div',{class:'pe fimpe'},botao('Jogar de novo',()=>vai('sala',{semLoading:1}),{foco:1}),botao('Rever o pódio',()=>vai('fim',{podio:l,semLoading:1}),{}),botao('Menu',()=>vai('principal'),{tipo:'volta'})));foca(raiz)};
 const olha=()=>{if(CERIMONIA.pronta)mostra();else h=requestAnimationFrame(olha)};h=requestAnimationFrame(olha);return()=>{cancelAnimationFrame(h);removeEventListener('keydown',pula);removeEventListener('pointerdown',pula)}}};
