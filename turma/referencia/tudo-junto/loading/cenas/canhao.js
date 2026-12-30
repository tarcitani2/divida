import{cor,R,ent,mix,cai,peca,bolha,fumaca,suave,treme}from'../objetos.js';
// Rato-bala dá a volta na tela até voltar para casa.
const Y=300,B=2.9;
export default{id:'canhao',nome:'Rato-bala',frase:'enviando os dados',dur:9.2,desenha(g,t,{esq,dir}){const d=t-B,rec=d>0?Math.exp(-d*4)*Math.cos(d*9)*30:0,puxa=suave(ent(t,2.1,B)),bal=t<B?Math.sin(t*(14+puxa*30))*.03*(1+puxa*2):0;
 // o cano engole ar, incha, cospe e fica balançando
 const inch=t<B?1+puxa*.42:1-treme(d,19,3.4)*.38,comp=t<B?1-puxa*.24:1+treme(d,19,3.4)*.42;
 g.save();g.translate(96-rec-puxa*9,Y-34);g.rotate(-.5+bal+rec*.008);g.scale(comp,1);if(t<B){g.save();g.scale(1/comp,1);R(g,70-puxa*24,18,1,t<1.9?'acena':'treme',t,1,1.25);g.restore()}
 peca(g,p=>{p.moveTo(-30,-24);p.quadraticCurveTo(-56,0,-30,24);p.bezierCurveTo(0,24*inch*1.15,30,24*inch*1.15,74,20*(2-inch));p.lineTo(74,-20*(2-inch));p.bezierCurveTo(30,-24*inch*1.15,0,-24*inch*1.15,-30,-24);p.closePath()});const bh=27*(d>0?1+treme(d,19,3.4)*.35:1-puxa*.3);peca(g,p=>p.roundRect(68,-bh,14,bh*2,5));g.restore();
 g.save();g.translate(88-rec,Y-20);g.scale(1+Math.abs(rec)*.006,1-Math.abs(rec)*.006);g.rotate(-rec*.06);bolha(g,0,0,20);g.strokeStyle='#000';g.lineWidth=3;for(let i=0;i<4;i++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(-17,0);g.lineTo(17,0);g.stroke()}g.restore();
 // pavio
 const pv=ent(t,1.4,B);if(t<B){const X=mix(18,54,pv),Z=mix(Y-52,Y-30,pv);g.strokeStyle=cor();g.lineWidth=3;g.beginPath();g.moveTo(56,Y-24);g.quadraticCurveTo(40+Math.sin(t*8)*5,Y-60,X,Z);g.stroke();if(t>1.3)for(let i=0;i<7;i++){const a=t*30+i*1.3,r=8+Math.sin(t*50+i*2)*6;g.beginPath();g.moveTo(X,Z);g.lineTo(X+Math.cos(a)*r,Z+Math.sin(a)*r);g.stroke()}}
 const px=t<1.1?mix(dir+50,258,suave(ent(t,0,1.1))):t<B?mix(258,276,ent(t,2,2.5)):mix(276,262,ent(t,4.3,4.8));if(t<6.95)R(g,px,Y,2,t<1.1?'corre':t<2?'danca':t<B?'treme':t<B+1.2?'tonto':t<5.4?'parado':'acena',t,-1,1.5);
 // voos: um grande, um longe, um de cabeça para baixo
 const v=(a,b,x0,y0,x1,y1,k,r)=>{if(t<a||t>b)return;const q=ent(t,a,b);g.save();g.translate(mix(x0,x1,q),mix(y0,y1,q)-Math.sin(q*Math.PI)*60);g.rotate(r*q);R(g,0,25*k,1,'voa',t,1,k);g.restore()};
 v(B,3.6,165,215,dir+90,40,1.7,1.2);v(4.1,5.1,esq-30,110,dir+30,90,.75,6);v(5.5,6.3,dir+110,130,esq-110,170,2.3,-7);
 const q=cai(ent(t,6.6,6.95));if(t>6.6&&t<6.95){g.save();g.translate(262,mix(-140,Y-70,q));R(g,0,30,1,'voa',t,1,1.6);g.restore()}
 if(t>=6.95){const s=ent(t,8,8.35);R(g,262,Y,2,t<8.1?'amassa':'tonto',t,-1,1.5);R(g,mix(262,326,s),mix(Y-20,Y,s)-Math.sin(s*Math.PI)*60,1,t<8?'amassa':t<8.35?'voa':'acena',t,1,1.5)}
 fumaca(g,178,Y-88,ent(t,B,B+.8),76);fumaca(g,262,Y-10,ent(t,6.95,7.6),62)}};
