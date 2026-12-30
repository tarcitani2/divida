// HUD: junta as peças. Cada uma lê o estado e se desenha; nenhuma conhece a outra nem altera o jogo.
import{el}from'./base.js';import{criarVaral}from'./varal.js';import{criarVez}from'./vez.js';import{criarRoleta}from'./roleta.js';import{criarMinimapa}from'./minimapa.js';
const $=i=>document.getElementById(i);
export function criarHud(raiz){const pecas=[criarVaral(raiz),criarVez(raiz),criarRoleta(raiz,$('go')),criarMinimapa(raiz,$('all'))],placa=$('rodada');let ult=0;
 const TEC={' ':'go',Enter:'go',m:'all',z:'bad',x:'good',s:'skip',ArrowLeft:'o1',ArrowRight:'o0'};
 addEventListener('keydown',e=>{if(document.body.dataset.tela!='partida'||document.body.dataset.carrega||window.jogo.para||e.repeat)return;const b=$(TEC[e.key]||TEC[e.key.toLowerCase()]);if(b&&!b.hidden&&!b.disabled){if(e.target.closest?.('.pausa,.janela'))return;e.preventDefault();b.classList.remove('bate');void b.offsetWidth;b.classList.add('bate');b.click()}});
 (function laco(n){requestAnimationFrame(laco);const dt=Math.min(.05,(n-ult)/1000||0);ult=n;if(document.body.dataset.tela!='partida'||document.body.dataset.carrega||window.jogo.para)return;const e=window.jogo.estado();e.idx=P=>PL.indexOf(P);const u=parseFloat(getComputedStyle(document.body).getPropertyValue('--u'))||1,t=n/1000;
  raiz.classList.toggle('some',e.modo=='cena'||e.modo=='fecha'||e.cu>.35);const r=Math.min(e.rodadas,1+Math.min(...e.JOG.map(P=>P.turnos||0)));placa.textContent=`Rodada ${r} de ${e.rodadas}`;pecas.forEach(p=>p.pinta(e,dt,t,u))})(0)}
