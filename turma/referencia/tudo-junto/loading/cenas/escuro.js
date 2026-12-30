import{cor,R,ent,mix,suave,lim,risco,treme}from'../objetos.js';
// Acabou a luz. Alguém acende um fósforo. Melhor não ter acendido.
const Y=300,XS=[136,200,264],F=2.7,A=5.9;
const olhos=(g,x,y,d,k,ab)=>{for(const s of[-1,1]){g.fillStyle=cor();g.beginPath();g.ellipse(x+s*d,y,k,k*ab,0,0,7);g.fill()}};
const pisca=(t,p)=>((t+p)%1.7)<.12?.12:1;
export default{id:'escuro',nome:'Acabou a luz',frase:'procurando o disjuntor',dur:9.4,desenha(g,t,{dir}){
 // o fósforo: um clarão chapado com os ratos recortados em preto na frente
 if(t>=F&&t<A){const tr=t>5.1,l=suave(ent(t,F,F+.2))*(1-ent(t,A-.12,A)),r=(108+Math.sin(t*21)*3)*l*(1-treme(t-F,17,4)*.25);g.save();g.beginPath();g.arc(200,Y-66,r,0,7);g.fillStyle=cor();g.fill();g.clip();
  XS.forEach((x,i)=>R(g,x+(tr?(1-i)*22*suave(ent(t,5.1,5.35)):0),Y,i,tr?'treme':i==1?'ergue':'danca',tr?t:t*.35,i==2?-1:1,1.3,{},'#000',cor()));
  const X=tr?214:219,Z=tr?Y-50:Y-76;risco(g,4,q=>{q.moveTo(X,Z);q.lineTo(X+3,Z-15)},'#000');g.fillStyle='#000';g.beginPath();g.moveTo(X+3,Z-36+Math.sin(t*19)*2);g.quadraticCurveTo(X+13,Z-18,X+3,Z-13);g.quadraticCurveTo(X-7,Z-18,X+3,Z-36+Math.sin(t*19)*2);g.fill();g.restore()}
 // o dono da casa
 const ab=t<4.1?0:t<4.9?.8-treme(t-4.1,15,5)*.8:t>8.2&&t<8.35?.06:.8,ol=t<7.2?Math.sin(t*1.2)*.3:mix(.9,0,suave(ent(t,7.5,8)));
 if(ab)for(const s of[-1,1]){const x=200+s*66,y=74;g.save();g.beginPath();g.ellipse(x,y,46,36*ab,s*.16,0,7);g.lineWidth=9;g.strokeStyle='#000';g.stroke();g.fillStyle=cor();g.fill();g.clip();g.fillStyle='#000';g.beginPath();g.ellipse(x+ol*18,y,t<A?7:13,35,0,0,7);g.fill();g.restore()}
 if(t<F)[[.4,0],[.9,1],[1.5,2]].forEach(([a,i])=>{if(t>a)olhos(g,XS[i],Y-62,8,6,pisca(t,i*.6))});
 if(t>=A)XS.forEach((x,i)=>{const k=ent(t,6.2+(2-i)*.12,7.4+(2-i)*.12);if(k<1)olhos(g,mix(x,dir+60,k*k),Y-62-Math.abs(Math.sin(t*16+i))*(8+k*20),8+k*5,7,pisca(t,i*.6))});
 if(t>8.35){g.globalAlpha=lim((t-8.35)*4);g.fillStyle=cor();g.font="34px 'Patrick Hand',cursive";g.textAlign='center';g.fillText('miau.',200,200)}}};
