import{el,ajusta,mola,papel}from'./base.js';
// ROLETA: é o próprio botão de jogar. O rato dá o tranco e às vezes vai junto.
const COR=['#f2ae2e','#e2434b','#20b39b','#9a62e0','#ee8a35','#3f78b8'],P6=Math.PI/3;
export function criarRoleta(raiz,botao){const c=el('canvas','roda',botao),cresce=mola(14,.34),agu=mola(30,.16),some=mola(9,.6);let ang=0,de=0,ultimo=null,fat=0;
 return{get ang(){return ang},pinta(e,dt,t,u){const a=ajusta(c);if(!a)return;const{g,w,h}=a,G=e.giro,gira=e.modo=='girando';if(G!=ultimo){ultimo=G;de=ang}
  if(gira){const k=Math.min(1,G.t/G.dur),s=1-(1-k)**3,alvo=-(G.n-1)*P6-P6/2,vol=Math.PI*2,fim=Math.ceil((de+vol*4-alvo)/vol)*vol+alvo;ang=de+(fim-de)*s+Math.sin(k*Math.PI*5)*.05*(1-k)}else if(!botao.hidden)ang+=0;
  const f=Math.floor(ang/P6);if(f!=fat){fat=f;agu.empurra(-9)}const ap=agu(0,dt),pode=!botao.hidden&&!gira,z=cresce(botao.matches(':hover,:focus-visible')&&pode?1.05:gira?1.08:1,dt),R=94;
  g.scale(u,u);g.translate(w/u-122,h/u-112+some(gira||pode?0:150,dt));
  // suporte
  const p=new Path2D;p.moveTo(-20,10);p.lineTo(-52,118);p.lineTo(52,118);p.lineTo(20,10);p.closePath();papel(g,p,'#8a5a3c');g.save();g.scale(z,z);
  const o=new Path2D;o.arc(0,0,R+7,0,7);papel(g,o,'#fff6e6');g.save();g.rotate(ang);for(let i=0;i<6;i++){g.save();g.rotate(-Math.PI/2+i*P6);g.fillStyle=COR[i];g.beginPath();g.moveTo(0,0);g.arc(0,0,R,0,P6);g.closePath();g.fill();g.fillStyle='rgba(30,10,60,.2)';g.beginPath();g.moveTo(0,0);g.arc(0,0,R,P6*.72,P6);g.closePath();g.fill();g.strokeStyle='#160f30';g.lineWidth=3.5;g.beginPath();g.moveTo(0,0);g.lineTo(R,0);g.stroke();g.rotate(P6/2);g.translate(R*.66,0);g.rotate(Math.PI/2);g.font="38px 'Patrick Hand'";g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeText(i+1,0,0);g.fillStyle='#fff6e6';g.fillText(i+1,0,0);g.restore()}
  g.fillStyle='#160f30';for(let i=0;i<12;i++){g.beginPath();g.arc(Math.cos(i*P6/2)*(R+3.4),Math.sin(i*P6/2)*(R+3.4),2.6,0,7);g.fill()}g.restore();
  const m=new Path2D;m.arc(0,0,27,0,7);papel(g,m,'#ffc23c',2.5);g.fillStyle='#1c1440';g.textAlign='center';g.textBaseline='middle';g.font=(gira?26:19)+"px 'Patrick Hand'";g.fillText(gira?'?':pode?'Girar':e.falta||'',0,1);
  // ponteiro bate nos pinos
  g.save();g.translate(0,-R-17);g.rotate(ap*.5);const s=new Path2D;s.moveTo(-13,-9);s.lineTo(13,-9);s.lineTo(0,25);s.closePath();papel(g,s,'#ef5a6a',2.5);g.restore();g.restore();
  // o rato
  const q=G.t;if(gira&&q<.3)rato(g,-124,106,1.5,0,'puxa',t);else if(gira&&q<1.15){const b=-2.3+q*9;g.save();g.translate(Math.cos(b)*98,Math.sin(b)*98);g.rotate(b+1.6);rato(g,0,20,1.25,0,'voa',t);g.restore()}else if(gira)rato(g,-124,106,1.5,0,q<1.5?'cai':'tonto',t);else rato(g,-124,106,1.5,0,pode&&t%5<1.6?'acena':'parado',t)}}}
