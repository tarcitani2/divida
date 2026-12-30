// Porta única do som. O resto do jogo só chama: som.toca('evento'), som.musica('faixa'), som.ambiente(true), som.volume('musica',.6).
// Tudo aqui é gerado na hora, provisório: quando houver gravação, troca-se a receita pelo arquivo sem mexer em quem chama.
import{criarCanais}from'./canais.js';import{receitas}from'./efeitos.js';import{criarMusica}from'./musica.js';import{criarAmbiente}from'./ambiente.js';
let C=null,M=null,A=null,faixa=null,amb=false,abafado=0;const vol={musica:.6,efeitos:.8},cont={};
// o navegador só libera áudio depois de um toque ou tecla
function acorda(){if(!C){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;C=criarCanais(new K);for(const k in vol)C.volume(k,vol[k]);M=criarMusica(C);A=criarAmbiente(C);C.abafa(abafado);M.toca(faixa);A.liga(amb)}if(C.ctx.state!='running')C.ctx.resume()}
for(const e of['pointerdown','keydown','touchend'])addEventListener(e,acorda,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.ctx.suspend():C.ctx.resume()});
export const som={toca(id,o={}){if(!C||!vol.efeitos)return;const r=receitas[id];if(!r){if(!cont[id])console.info('som ainda sem receita: '+id);cont[id]=1;return}cont[id]=(cont[id]||0)+1;r(C.ctx,C.efeitos,C.ctx.currentTime+.004,{n:cont[id],tom:1+(Math.random()-.5)*.1,ruido:C.ruido,...o})},
 musica(id){if(id==faixa)return;faixa=id;M?.toca(id)},ambiente(v){amb=v;A?.liga(v)},abafa(v){abafado=v;C?.abafa(v)},volume(k,v){vol[k]=v;C?.volume(k,v)},get ativo(){return!!C&&C.ctx.state=='running'}};
