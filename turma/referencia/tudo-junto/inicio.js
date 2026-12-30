import{criarNavegador}from'./menus/navegador.js';import telas from'./menus/index.js';import{criarHud}from'./hud/index.js';import{criarBico}from'./menus/pecas/bico.js';import{som}from'./som/index.js';
const $=i=>document.getElementById(i),prefs={loading:'alternar',rodadas:2,letra:'1',formato:'auto',musica:'.6',efeitos:'.8'};
// a janela do jogo pode ser presa em 16:9 ou 21:9; menus e HUD medem por ela
function formata(){const W=innerWidth,H=innerHeight,f={'16:9':16/9,'21:9':21/9}[prefs.formato],j=$('janela').style;let w=W,h=H;if(f){w=Math.min(W,H*f);h=w/f}j.inset='auto';j.width=w+'px';j.height=h+'px';j.left=(W-w)/2+'px';j.top=(H-h)/2+'px';const b=document.body,s=b.style,r=w/h;s.setProperty('--vh',h/100+'px');s.setProperty('--vw',w/100+'px');s.setProperty('--u',Math.min(h/720,w/(r<1?620:1120)));s.setProperty('--margem',Math.max(0,(w-h*2.2)/2)+'px');b.toggleAttribute('data-largo',r>2.05);window.jogo?.tam?.()}
addEventListener('resize',formata);formata();
const pronto=()=>{$('abrindo').hidden=true;const vai=criarNavegador({raiz:$('menus'),tela:$('carregando'),aviso:$('pular'),telas,ctx:{prefs,formata,mesa:{jogadores:null}}});window.vai=vai;window.som=som;criarBico($('janela'),$('menus'));criarHud($('hud'));vai('titulo',{abertura:!location.hash.includes('direto')})};
window.jogo?.comeca?pronto():addEventListener('teatro-pronto',pronto,{once:true});
