import{R,ent,mix,suave,quica,letra,treme,lim,fumaca}from'../objetos.js';
// O halterofilista empurra a palavra, atropela o colega, tudo desmonta e eles remontam errado.
const P=[...'CARREGANDO'],X=i=>52+i*33,Y=262,B=2.35;
// posição de cada letra no tempo; a deformação sai da velocidade dela
function onde(i,t,esq){const e=suave(ent(t,0,B)),tranco=Math.sin(t*7-i*.55)*3.2*(1-ent(t,B-.1,B));let x=X(i)+mix(esq-360,0,e)+tranco,y=Y-Math.max(0,Math.sin(t*14-i*.9))*7*(1-ent(t,B-.1,B)),r=Math.sin(t*14-i*.9)*.09*(1-ent(t,B-.1,B));
 if(t>B){const j=i==7?8:i==8?7:i,s=B+(9-i)*.05,d=ent(t,s,s+.85),lado=i%2?1:-1,cx=X(i)+lado*(8+i*5%17);x=mix(X(i),cx,d);r=lado*(1.15+i*.37%.5+Math.PI*2*(i%3==0))*Math.min(1,d*1.3);y=Y-Math.abs(Math.sin(Math.min(1,d*1.05)*Math.PI*2.5))*(1-d)**1.6*(150+i*13%50)+Math.min(1,d*3)*4;
  if(t>3.7){const q=suave(ent(t,3.7+i*.09,4.35+i*.09));x=mix(cx,X(j),q);r=mix(r,0,q);y=mix(y,Y,q)-Math.sin(q*Math.PI)*92}
  if(t>5.6&&t<7.2)y-=Math.max(0,Math.sin((t-5.6)*9-i*.7))*13;
  const k=suave(ent(t,7.3,7.85));if(k&&(i==7||i==8)){x=mix(X(j),X(i),k);y=Y-Math.sin(k*Math.PI)*(i==7?104:40);r=Math.sin(k*Math.PI)*(i==7?-.6:.5)}
  if(i==9){const o=ent(t,8.25,8.6);x+=16*o;r+=1.5*o*o;y+=30*o*o}}return[x,y,r]}
const pouso=(i,t)=>{const a=B+(9-i)*.05+.34,b=4.35+i*.09,c=7.85;return-treme(t-a,26,7)*.4-treme(t-b,26,6)*.42-(i==7||i==8?treme(t-c,24,5)*.45:0)};
export default{id:'letras',nome:'Letras trocadas',frase:'carregando a palavra',dur:9.6,desenha(g,t,{esq}){
 const e=suave(ent(t,0,B)),dx=mix(esq-360,0,e);
 if(t<B)R(g,X(0)+dx-66+Math.sin(t*7)*3,Y,0,'empurra',t);
 R(g,t<1.6?362:t<B?mix(362,356,ent(t,1.6,B)):t<3.7?mix(367,384,ent(t,B,2.9)):mix(380,48,suave(ent(t,3.7,5.2))),t<3.7?Y:Y+52+16*ent(t,3.7,5.2),1,t<1.6?'acena':t<B?'treme':t<3.7?'amassa':t<5.2?'corre':t<8.4?'danca':'treme',t,t<3.7||t>=5.2&&t<5.2?-1:t<5.2?-1:1,t<3.7?1.55:1.25);
 P.forEach((c,i)=>{const[x,y,r]=onde(i,t,esq),[x2,y2]=onde(i,t-.03,esq),vx=(x-x2)/.03,vy=(y-y2)/.03,sy=lim(1+Math.abs(vy)*.0009-Math.abs(vx)*.0003+pouso(i,t),.4,1.7);letra(g,c,x,y,50,r-lim(vx*.0006,-.35,.35),Math.pow(sy,-.7),sy)});
 if(t>=B&&t<3.7)R(g,mix(X(0)-66,62,ent(t,B,2.7)),Y-Math.sin(ent(t,B,2.75)*Math.PI)*46,0,t<2.75?'voa':t<3.4?'cai':'tonto',t);
 if(t>=3.7)R(g,t<5.2?mix(62,352,suave(ent(t,3.7,5.2))):352,Y+68,0,t<5.2?'corre':t<8.55?'danca':'amassa',t,t<5.2?1:-1,1.25);
 const s=ent(t,3.7,5.3);if(t>=3.7)R(g,t<5.3?200+Math.sin(s*9)*92*(1-s*.4):t<6.6?mix(200+Math.sin(9)*55,196,ent(t,5.3,5.5)):mix(196,272,ent(t,6.6,7)),Y+68,2,t<5.3?'corre':t<6.1?'danca':t<6.6?'treme':t<7?'corre':t<7.9?'ergue':'acena',t,t<5.3?(Math.cos(s*9)>0?1:-1):1,1.25);
 fumaca(g,356,Y-6,ent(t,B,B+.6),46);fumaca(g,350,Y+62,ent(t,8.55,9.1),30)}};
