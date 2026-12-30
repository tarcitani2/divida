// Único lugar que troca de tela. Cada tela é { id, fundo, loading, monta(raiz, ctx) → desmonta }.
import{criarLoading}from'../loading/nucleo.js';import{foca}from'./pecas/bico.js';import cenas from'../loading/cenas/index.js';import proprias from'../loading/interativas/index.js';import abertura from'../loading/abertura/index.js';
import{som}from'../som/index.js';
export function criarNavegador({raiz,tela,aviso,telas,ctx}){
 const L=criarLoading(tela,cenas);let sai=null,ocupado=false,vez=0;
 async function loading(modo){const m=modo=='preferencia'?ctx.prefs.loading:modo;const inter=m=='apertar'||m=='alternar'&&vez++%2==1;som.abafa(1);tela.hidden=false;document.body.dataset.carrega='1';await new Promise(r=>requestAnimationFrame(r));aviso.hidden=inter;
  const pula=e=>{if(!inter&&(e.type!='keydown'||!e.repeat))L.pula()};let ok=false;const h=setTimeout(()=>{ok=true;addEventListener('keydown',pula);tela.addEventListener('pointerdown',pula)},900);
  await L.toca({interativo:inter,lista:inter?proprias:cenas});clearTimeout(h);removeEventListener('keydown',pula);tela.removeEventListener('pointerdown',pula);aviso.hidden=true}
 // vinhetas em sequência; uma tecla pula a vinheta atual
 async function abre(){sai?.();sai=null;raiz.replaceChildren();document.body.dataset.tela='';document.body.dataset.carrega='1';tela.hidden=false;aviso.hidden=false;await new Promise(r=>requestAnimationFrame(r));const pula=e=>{if(e.type!='keydown'||!e.repeat)L.pula()};addEventListener('keydown',pula);tela.addEventListener('pointerdown',pula);for(const c of abertura)await L.toca({id:c.id,lista:abertura});removeEventListener('keydown',pula);tela.removeEventListener('pointerdown',pula);aviso.hidden=true}
 return async function vai(id,dados={}){if(ocupado)return;ocupado=true;if(dados.abertura)await abre();const t=telas[id];if(t.loading&&!dados.semLoading){sai?.();sai=null;raiz.replaceChildren();document.body.dataset.tela='';await loading(dados.loading||t.loading)}
  sai?.();raiz.replaceChildren();document.body.dataset.tela=id;som.abafa(0);som.musica(t.musica||null);som.ambiente(!!t.musica);let f=t.fundo;if(f=='voo'){if(!await VOO.liga(id))f='calmo'}else VOO.desliga();document.body.toggleAttribute('data-voo',f=='voo');if(f)window.jogo.fundo(f,dados.podio);window.jogo.tam();sai=t.monta(raiz,{...ctx,vai,dados})||null;tela.hidden=true;delete document.body.dataset.carrega;ocupado=false;foca(raiz)}}
