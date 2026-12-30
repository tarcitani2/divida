// Motor do loading: relógio, porcentagem de mentira, embalo das teclas, texto e troca de cena. Não conhece nenhuma cena.
import{tinta}from'./objetos.js';import{novoQuadro,esquece}from'./ratos.js';
export const PALCO={w:400,h:400,chao:300};
const fonte="'Patrick Hand','Comic Sans MS',cursive",lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const CLARO=[243,236,255],QUENTE=[255,194,60],BRASA=[255,106,60],mistura=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const calor=v=>{v=Math.round(v*10)/10;const c=v<.5?mistura(CLARO,QUENTE,v*2):mistura(QUENTE,BRASA,v*2-1);return`rgb(${c.map(Math.round)})`};
export const DUR_INTERATIVA=10; // o loading dura o mesmo para todos: apertar muda o show, não o tempo
export function criarLoading(tela,cenas){
 const g=tela.getContext('2d'),toque=matchMedia('(pointer: coarse)').matches;let c=null,inter=false,t=0,real=0,v=0,fase=0,golpes=0,desde=9,mem={},ult=null,fim=null,vivo=false;
 const mede=()=>{const d=Math.min(2,devicePixelRatio||1),r=tela.getBoundingClientRect();tela.width=Math.max(1,r.width*d);tela.height=Math.max(1,r.height*d);if(!vivo&&c)quadro(0)};
 const mentira=k=>{const p=[[0,0],[.12,18],[.2,19],[.36,47],[.5,48],[.62,83],[.78,99],[1,99]];let i=1;while(i<p.length-1&&p[i][0]<k)i++;const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*lim((k-a[0])/(b[0]-a[0]))};
 const ritmo=()=>inter?1+v*(c.dur?3.2:1.4):1,total=()=>inter?DUR_INTERATIVA:c.dur;
 function quadro(dt){const W=tela.width,H=tela.height,e=Math.min(W/PALCO.w,H/(inter?500:470));g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);if(!c)return;
  const tr=v>.45?(v-.45)*7:0,q=inter?calor(v):calor(0);tinta(q);g.setTransform(e,0,0,e,W/2-200*e+(Math.random()-.5)*tr*e,H/2-(inter?232:215)*e+(Math.random()-.5)*tr*e);g.lineCap=g.lineJoin='round';
  g.save();const z=c.limpa?Math.max(1,Math.min(1.35,W/e/430)):1;g.translate(200,205);g.scale(z,z);g.translate(-200,-205);novoQuadro(dt*ritmo(),g.getTransform());c.desenha(g,t,{esq:200-W/2/e/z,dir:200+W/2/e/z,v,fase,golpes,desde,dt,mem});g.restore();g.globalAlpha=1;
  if(!c.limpa){const p=Math.round(c.pct?c.pct(t):mentira(real/total()));g.textAlign='center';g.textBaseline='middle';g.font='22px '+fonte;g.fillStyle='#b9add8';g.fillText(c.frase+'.'.repeat(1+(real*2.5|0)%3).padEnd(3,'\u2008'),200,365);g.fillStyle=q;g.fillText(p+'%',200,391)}
  if(inter){const u=1+Math.exp(-desde*9)*.16;g.save();g.translate(200,428);g.scale(u,u);g.font='24px '+fonte;g.fillStyle=q;g.fillText(golpes<3?(toque?'toque na tela sem parar!':'aperte qualquer tecla sem parar!'):v>.72?"NO TALO!":golpes+' toques',0,0);g.restore()}
  const s=Math.max(1-real/.3,1-(total()-real)/.3);if(s>0&&(fim||!inter||real<.3)){g.setTransform(1,0,0,1,0,0);g.globalAlpha=lim(s);g.fillStyle='#000';g.fillRect(0,0,W,H)}}
 function anda(dt){real+=dt;desde+=dt;v*=Math.exp(-dt*.7);if(v<.01)v=0;fase+=dt*(.7+v*4.3);t+=dt*(inter&&c.dur?1+v*3.2:1)}
 function passo(n){if(!vivo)return;const dt=ult===null?0:Math.min(.05,(n-ult)/1000);ult=n;anda(dt);
  if(real>=total()&&(fim||!inter)){if(fim){const f=fim;fim=null;vivo=false;real=total();quadro(0);f();return}real=t=0;esquece()}
  if(c.dur&&t>=c.dur)t%=c.dur;quadro(dt);requestAnimationFrame(passo)}
 const liga=(x,i)=>{c=x;inter=i;t=real=v=fase=golpes=0;desde=9;mem={};ult=null;esquece();if(!vivo){vivo=true;requestAnimationFrame(passo)}};
 const acha=(id,l)=>l.find(x=>x.id===id)||(l=>l[Math.random()*l.length|0])(l.filter(x=>x!==c));
 const golpe=()=>{if(!vivo||!inter)return;golpes++;desde=0;v=Math.min(1,v+.2*(1.15-v))};
 addEventListener('keydown',e=>{if(!e.repeat&&vivo&&inter&&!['Tab','Escape'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();golpe()}});tela.addEventListener('pointerdown',golpe);
 new ResizeObserver(mede).observe(tela);mede();
 return{
  /** toca uma vez (sorteia sem repetir a última) e resolve no fim */
  toca:({id,interativo=false,lista=cenas}={})=>new Promise(ok=>{fim=ok;liga(acha(id,lista),interativo)}),
  /** repete a mesma até mandar parar */
  repete:({id,interativo=false,lista=cenas}={})=>{fim=null;liga(acha(id,lista),interativo);return c},
  golpe,pula(){if(vivo&&fim)real=Math.max(real,total()-.3)},para(){vivo=false},get atual(){return c},
  teste(id,seg,emb=0,n=0,lista=cenas){vivo=false;c=lista.find(x=>x.id===id);inter=!!n;t=real=v=fase=golpes=0;desde=9;mem={};esquece();for(let i=0;i<seg*60;i++){if(n&&i%Math.max(1,Math.round(60/n))==0){golpes++;desde=0;v=Math.min(1,v+.2*(1.15-v))}anda(1/60);if(c.dur&&t>=c.dur)t%=c.dur;quadro(1/60)}}}}
