import{cor,R,ent,mix,peca,bolha,fumaca,risco,treme,suave}from'../objetos.js';
// A rodinha do "carregando" é uma rodinha de hamster. Ele cansa, a roda não.
const CX=200,CY=196,RA=104,giro=t=>t<4.2?t*t*.62:10.94+(t-4.2)*7.2-Math.max(0,t-6.4)**2*1.3;
export default{id:'roda',nome:'Rodinha de hamster',frase:'aquecendo os motores',dur:8.6,desenha(g,t,{dir,esq}){const a=giro(t),vel=t<4.2?t/4.2:t<6.4?1:1-ent(t,6.4,8.6),amas=1+Math.sin(t*26)*.028*vel-treme(t-4.2,24,4)*.13+treme(t-6.4,20,3)*.16;
 g.save();g.translate(CX,306);g.transform(1,0,Math.sin(t*13)*.022*vel+treme(t-6.4,17,2.4)*.13,1,0,0);g.scale(Math.pow(amas,-.8),amas);g.translate(-CX,-306);
 for(const s of[-1,1])peca(g,p=>{p.moveTo(CX,CY);p.quadraticCurveTo(CX+s*(40+vel*7),254,CX+s*66,306);p.lineTo(CX+s*80,306);p.quadraticCurveTo(CX+s*(52+vel*7),250,CX+s*8,CY-6);p.closePath()});
 for(const[w,c]of[[19,'#000'],[11,cor()]])risco(g,w,q=>q.arc(CX,CY,RA,0,7),c);
 for(let i=0;i<12;i++){const b=a+i*Math.PI/6;risco(g,4,q=>{q.moveTo(CX+Math.cos(b)*(RA-5),CY+Math.sin(b)*(RA-5));q.lineTo(CX+Math.cos(b)*(RA+5),CY+Math.sin(b)*(RA+5))},'#000')}
 for(let i=0;i<6;i++){const b=a+i*Math.PI/3,d=b-.32*vel;risco(g,2.5,q=>{q.moveTo(CX,CY);q.quadraticCurveTo(CX+Math.cos(d)*56,CY+Math.sin(d)*56,CX+Math.cos(b)*97,CY+Math.sin(b)*97)})}
 bolha(g,CX,CY,9);
 if(t<4.2){const c=ent(t,2.6,4.2);R(g,CX-4+Math.sin(t*2.6)*7-c*20,CY+RA-8-c*c*4,0,t>3.75?'cansado':'corre',t<3.75?t*(.5+t*.14):t);if(t>1.8)for(let i=0;i<4;i++){const k=(t*2+i/4)%1;bolha(g,CX+26-k*64,CY+20-Math.sin(k*3)*30-i*4,3.6*(1-k*.6))}}
 else if(t<6.4){const b=a-giro(4.2);g.save();g.translate(CX,CY);g.rotate(-b);g.translate(0,RA-8);R(g,0,0,0,'voa',t);g.restore()}g.restore();
 if(t>=6.4){const k=ent(t,6.4,7.15);if(k<1){g.save();g.translate(mix(CX+30,dir+80,k),mix(CY+50,70,k)+k*k*60);g.rotate(k*8);R(g,0,30,0,'voa',t);g.restore()}}
 // o próximo da fila pensa melhor
 const f=ent(t,7.3,8.3);R(g,mix(48,esq-70,f*f),306,2,t<2.4?'acena':t<4.2?'danca':t<7.3?'treme':'corre',t,t<7.3?1:-1,1.45);fumaca(g,CX+30,CY+70,ent(t,6.4,7.2),44)}};
