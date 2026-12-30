// O nome do jogo contado pelos ratos: "vida" → um deles empurra "(Dú)" → outro troca a letra na marretada → "(Dí)vida".
// Conta a piada uma vez por abertura; depois o letreiro já nasce pronto e um rato só passeia em cima.
import{el,letras}from'./basico.js';import{rato,novoQuadro,esquece}from'../../loading/ratos.js';import{som}from'../../som/index.js';
let contou=false;const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ent=(t,a,b)=>lim((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,suave=k=>k*k*(3-2*k),treme=(d,f=24,m=5)=>d<0?0:Math.exp(-d*m)*Math.cos(d*f),quica=k=>k<.45?(k/.45)**2:1-Math.abs(Math.sin((k-.45)/.55*Math.PI*2))*.28*(1-k);
const T={empurra:1.1,encosta:2.3,chega:3.3,corre:4.3,pula:5.5,bate:5.9,cai:6.1,fim:9.4};
/** recebe o que vem antes e depois da letra trocada: ['(D','vida'] */
export function letreiro([abre,fecha],sub){const pre=el('span',{class:'pre'}),vida=el('span',{class:'vida'}),u=el('i',{class:'troca'},...letras('ú',2)),i=el('i',{class:'certa'},...letras('í',2)),vao=el('i',{class:'vaga'},u,i);pre.append(...letras(abre),vao,...letras(')',3));vida.append(...letras(fecha,4));
 const c=el('canvas',{class:'trupe','aria-hidden':'true'}),l0=el('span',{class:'l0'},pre,vida),no=el('div',{class:'letreiro'},el('h1',{class:'marca','aria-label':`${abre}í)${fecha}, ${sub}`},l0,el('span',{class:'l1'},...letras(sub,8))),c);
 let t=contou?T.fim:0,u0=performance.now(),v=0;const parado=matchMedia('(prefers-reduced-motion: reduce)').matches;if(parado)t=T.fim;const toca={};const uma=(k,q,s)=>{if(t>=q&&!toca[k]&&!contou){toca[k]=1;som.toca(s)}};esquece();
 (function q(n){if(v++&&!no.isConnected)return;requestAnimationFrame(q);const dt=Math.min(.05,Math.max(0,(n-u0)/1000||0));u0=n||u0;const W=c.clientWidth,H=c.clientHeight,p=Math.min(2,devicePixelRatio||1);if(!W)return;t+=dt;if(c.width!=Math.round(W*p)||c.height!=Math.round(H*p)){c.width=Math.round(W*p);c.height=Math.round(H*p)}
  const g=c.getContext('2d');g.setTransform(p,0,0,p,0,0);g.clearRect(0,0,W,H);novoQuadro(dt,g.getTransform());g.lineCap=g.lineJoin='round';
  vao.style.width=mix(u.offsetWidth,i.scrollWidth&&i.querySelector('b').offsetWidth,suave(ent(t,T.cai,T.cai+.4)))+'px';const Lp=pre.offsetWidth,Lv=vida.offsetWidth,z=parseFloat(getComputedStyle(l0).fontSize),x0=(W-Lp-Lv)/2,base=c.offsetTop*-1+l0.offsetTop+l0.parentElement.offsetTop+z*.80,topo=base-z*.70,k=z/118,meio=x0+vao.offsetLeft+vao.offsetWidth/2,R=(x,y,i,pose,d=1,o,e=1)=>rato(g,x,y,k*e,i,pose,t,d,'#fff','#0d0826',o);
  // o "(Dú)" entra empurrado e leva a vida junto
  const chega=t<T.encosta?mix(-(x0+Lp+z),-Lp/2,suave(ent(t,T.empurra,T.encosta))):mix(-Lp/2,0,suave(ent(t,T.encosta,T.chega))),anda=t<T.encosta?-Lp/2:chega,tr=treme(t-T.encosta)*(t<T.encosta+1?z*.03:0),pan=treme(t-T.bate,30,4)*(t>T.bate?1:0);
  pre.style.transform=`translateX(${chega}px) rotate(${pan*-2.5}deg)`;vida.style.transform=`translate(${anda+tr}px,${pan*z*.05}px)`;
  // ú leva a marretada e cai; í despenca no lugar
  const f=ent(t,T.bate,T.bate+.75);u.style.transform=`translate(${-f*z*.5}px,${f*f*z*3.4}px) rotate(${-f*250}deg) scale(1,${t>T.bate&&f<.12?.5:1})`;u.style.visibility=f>=1?'hidden':'';const s=ent(t,T.cai,T.cai+.75);i.style.visibility=s?'':'hidden';i.style.transform=`translateY(${(quica(s)-1)*z*2.6}px) rotate(${(1-s)*28}deg)`;
  if(t<T.fim){if(t>T.empurra&&t<T.corre+1.2){const x=x0+chega-z*.17;t<T.chega?R(x,base,1,'empurra'):t<T.corre-.1?R(x,base,1,'danca'):R(mix(x,-z,ent(t,T.corre-.1,T.corre+1)),base,1,'corre',-1)}
   if(t>T.corre){const a=ent(t,T.corre,T.pula),salto=t>T.pula&&t<T.bate+.1?Math.sin(ent(t,T.pula,T.bate+.1)*Math.PI)*z*.5:0,x=t<7.6?mix(W+z*.5,meio+z*.42,a):mix(meio+z*.42,W+z*.6,ent(t,7.7,T.fim));R(x,topo-salto,0,t<T.pula?'corre':t<T.bate+.1?'persegue':t<7?'ergue':t<7.6?'acena':'corre',t<7.6?-1:1,{marreta:t<7},.92)}
   uma('a',T.encosta,'menu-passa');uma('b',T.bate,'menu-escolhe');uma('c',T.cai+.34,'carimbo')}
  else{contou=true;const a=t-T.fim,F=a%17,m=(b,d,A,B)=>mix(A,B,ent(F,b,d)),x=F<3.2?m(0,3.2,-z*.5,W*.42):F<9?W*.42:F<11?m(9,11,W*.42,W*.62):F<12.8?W*.62:m(12.8,15.4,W*.62,W+z*.6);R(x,topo,Math.floor(a/17)%3,F<3.2?'corre':F<4.4?'acena':F<6.6?'danca':F<7.4?'pula':F<9?'acena':F<11?'corre':F<11.5?'cai':F<12.8?'tonto':'corre',1,undefined,.8)}})(u0);
 return no}
