import{cor,R,ent,mix,peca,suave,treme}from'../objetos.js';
// A barra de carregamento é de queijo. Durou pouco.
const nivel=t=>t<3.6?suave(ent(t,.4,3.6))*.92:t<6.6?.92-Math.floor(ent(t,3.9,6.6)*9)/9*.86:.06,X0=58,L=284,Y=262;
export default{id:'queijo',nome:'Barra de queijo',frase:'enchendo a barra',dur:9,pct:t=>nivel(t)*100,desenha(g,t,{dir}){const p=nivel(t),w=Math.max(12,L*p),fx=X0+w,come=t>=3.9&&t<6.6,m=(t*3.3)%1,mord=come?treme((m+.54)%1/3.3,30,9):0,onda=t<3.6?Math.sin(t*14)*3.2:mord*9;
 const topo=(q,a,b,y,s=1)=>{for(let i=0;i<=16;i++){const x=mix(a,b,i/16),d=Math.max(0,1-Math.abs(x-(t<3.6?fx-44:Math.min(360,fx+44)))/70);q.lineTo(x,y+d*d*(5+onda)*s)}};
 // o tubo afunda onde eles pisam
 peca(g,q=>{q.moveTo(X0-9,Y);topo(q,X0-4,X0+L+4,Y-9);q.lineTo(X0+L+9,Y+42);topo(q,X0+L+2,X0-2,Y+47,.55);q.closePath()});peca(g,q=>{q.moveTo(X0-5,Y);topo(q,X0-4,X0+L+4,Y-4);q.lineTo(X0+L+5,Y+40);topo(q,X0+L,X0,Y+42,.55);q.closePath()},{cor:'#000',vao:0});
 g.save();g.beginPath();g.rect(X0,Y-10,w,70);g.clip();peca(g,q=>{q.moveTo(X0,Y+4);topo(q,X0,X0+L,Y);topo(q,X0+L,X0,Y+38,.55);q.closePath()},{vao:0});g.fillStyle='#000';for(let i=0;i<9;i++){const x=X0+18+i*33;g.beginPath();g.ellipse(x,Y+13+i%3*8+Math.sin(t*9+i)*1.2,6-i%2*2+Math.sin(t*9+i)*.8,5-i%2-Math.sin(t*9+i)*.8,0,0,7);g.fill()}if(t>=3.9)for(let i=0;i<4;i++){g.beginPath();g.arc(fx+1,Y+5+i*11.5,6.6,0,7);g.fill()}g.restore();
 // quem enche
 const af=5+onda;if(t<3.7)R(g,fx-46,Y-9+af,0,'empurra',t);else if(t<6.9)R(g,X0+12,Y-9,0,t<4.3?'cansado':t<5.5?'parado':'treme',t);
 // quem come: engorda a cada mordida
 const go=ent(t,3.9,6.6)*.3;if(t<3.9)R(g,mix(dir+60,366,suave(ent(t,1.8,3))),Y-9+(t>3?af*.3:0),2,t<3?'corre':'danca',t,-1);else if(t<6.9)R(g,Math.min(366,fx+44),Y-9+af,2,t<6.6?'morde':'treme',t,-1,1.6,{gordo:go});
 if(come)for(let i=0;i<6;i++){g.fillStyle=cor();const a=m*1.5;g.save();g.translate(fx+(i-2)*15*a,Y-18-Math.sin(m*3)*(16+i*5));g.rotate(m*9+i);g.fillRect(-3.5,-2.5,7*(1-m),5*(1-m));g.restore()}
 // perseguição
 if(t>=6.9){const k=ent(t,6.9,8.7);R(g,mix(fx+44,dir+150,k),Y-9,2,'corre',t*.85,1,1.6,{gordo:go});R(g,mix(X0+12,dir+70,k*k),Y-9,0,'persegue',t,1,1.6,{marreta:1})}}};
