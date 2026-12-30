// Um dos ratos da abertura, em silhueta branca, fazendo um serviço dentro do menu.
import{el}from'./basico.js';import{rato,novoQuadro,esquece}from'../../loading/ratos.js';
// procura: vai e volta com uma lanterna. corrida: segue o progresso, de 0 a 1.
export function ratinho(o={}){const c=el('canvas',{class:'ratinho '+(o.classe||''),'aria-hidden':'true'});let t=0,u=performance.now(),v=0;esquece();
 (function q(n){if(v++&&!c.isConnected)return;requestAnimationFrame(q);const dt=Math.min(.05,Math.max(0,(n-u)/1000||0));u=n||u;t+=dt;const w=c.clientWidth,h=c.clientHeight,p=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!=Math.round(w*p)){c.width=Math.round(w*p);c.height=Math.round(h*p)}const g=c.getContext('2d');g.setTransform(p,0,0,p,0,0);g.clearRect(0,0,w,h);novoQuadro(dt,g.getTransform());g.lineCap=g.lineJoin='round';
  if(o.procura){const f=t%7.6,ida=f<3.8,q=ida?f:f-3.8,x=ida?Math.min(1,q/2.6):1-Math.min(1,q/2.6),X=h*.6+x*(w-h*1.2),d=ida?1:-1,Y=h-5;g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(X+d*h*.16,Y-h*.3);g.lineTo(X+d*h*1.5,Y-h*(.62+Math.sin(t*2)*.08));g.lineTo(X+d*h*1.5,Y+4);g.closePath();g.fill();rato(g,X,Y,h/112,1,q<2.6?'corre':'parado',t,d,'#fff','#0d0826');return}
  if(o.corrida){rato(g,h*.35+o.corrida()*(w-h*.7),h-4,h/112,0,o.corrida()<1?'empurra':'danca',t,1,'#fff','#0d0826');return}})(u);return c}
