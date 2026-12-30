import{el,ajusta,mola,papel,reais}from'./base.js';
// VEZ: quem joga agora, grande, saindo do ingresso. É a informação principal do canto esquerdo.
export function criarVez(raiz){const c=el('canvas','vez',raiz),ent=mola(9,.46),din=mola(9,.95);let P=null,m=0,ev=-9,d=0;c.setAttribute('role','img');
 return{pinta(e,dt,t,u){const N=e.JOG[e.cur];if(N!=P){P=N;ent.zera();ent(-1.15,0);din.zera();m=P.m;ev=-9}if(P.m!=m){d=P.m-m;ev=t;m=P.m}const a=ajusta(c);if(!a)return;const{g,h}=a;g.scale(u,u);const H=h/u,k=ent(0,dt),pos=1+e.JOG.filter(q=>q.m>P.m).length,v=din(P.m,dt),dv=t-ev;
  g.translate(k*430,0);const Y=H-128,q=new Path2D;q.moveTo(18,Y+7);q.lineTo(404,Y);for(let i=0;i<5;i++)q.arc(403,Y+14+i*21,6.5,-Math.PI/2,Math.PI/2,true);q.lineTo(404,Y+110);q.lineTo(20,Y+114);q.closePath();papel(g,q,'#f3ecff');
  g.save();g.clip(q);g.fillStyle=P.col;g.fillRect(0,Y-4,158,130);g.fillStyle='rgba(22,15,48,.16)';for(let i=0;i<9;i++){g.beginPath();g.moveTo(79,Y+60);g.arc(79,Y+60,170,i*.7+t*.12,i*.7+.35+t*.12);g.fill()}g.restore();
  g.strokeStyle='#cdbff0';g.lineWidth=2.5;g.setLineDash([5,6]);g.beginPath();g.moveTo(364,Y+8);g.lineTo(364,Y+106);g.stroke();g.setLineDash([]);
  // o amigo passa da moldura por cima, mas não por baixo
  g.save();g.beginPath();g.rect(-20,-60,300,Y+58);g.rect(-20,Y-3,176,112);g.clip();const po=dv<2.6?(d>0?'comemora':'desespero'):e.modo=='girando'?'torce':e.falta>0?'parado':t%7<2.2?'acena':'pensa';boneco(g,82,Y+214,2.15,P,{id:'v',t,pose:po,br:Math.sin(t*3),cara:e.modo=='girando'?'oh':''});g.restore();
  g.fillStyle='#1c1440';g.textBaseline='middle';g.textAlign='left';g.font="34px 'Patrick Hand'";g.fillText(P.n,172,Y+27,140);g.font="18px 'Patrick Hand'";g.fillStyle='#5b4a8a';g.fillText(P.p||'Sem profissão ainda',172,Y+53,184);g.font="36px 'Patrick Hand'";g.fillStyle=dv<2.6?(d>0?'#1f6d4a':'#b92f36'):P.m<0?'#b92f36':'#1c1440';g.fillText(reais(v),172,Y+86,184);
  g.textAlign='center';g.font="27px 'Patrick Hand'";g.fillStyle='#1c1440';g.fillText(pos+'º',383,Y+56,34);c.setAttribute('aria-label',`Vez de ${P.n}, ${P.p||''}, ${reais(P.m)}, ${pos}º lugar`)}}}
