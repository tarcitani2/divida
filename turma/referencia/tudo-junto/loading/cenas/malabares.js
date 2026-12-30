import{R,ent,mix,cai,quica,bolha,bigorna,fumaca,peca,borracha,treme}from'../objetos.js';
// Malabarismo com bola demais. O júri é duro.
const Y=300,Q=5.6;
function nota(g,x,y,n,s){borracha(g,x,y,s,()=>{peca(g,p=>p.roundRect(-15,-38,30,34,4));g.fillStyle='#000';g.font="28px 'Patrick Hand',cursive";g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,-20)},Math.sin(s*6)*.1)}
export default{id:'malabares',nome:'Malabares',frase:'ensaiando o número',dur:9.2,desenha(g,t){const w=Math.min(t,Q),x=172+Math.sin(w*1.9)*34*(1+w*.07),vx=Math.cos(w*1.9),n=Math.min(5,1+Math.floor(t/.95)),pes=.86+Math.sin(t*7)*.09-Math.abs(vx)*.03,d=t-Q;
 if(t<Q){const r=32,h=r*2*pes;g.save();g.translate(x,Y);g.transform(1,0,-vx*.16,1,0,0);borracha(g,0,0,pes,()=>{bolha(g,0,-r,r);g.save();g.translate(0,-r);g.rotate((x-172)/r);g.strokeStyle='#000';g.lineWidth=5;g.beginPath();g.moveTo(-28,0);g.quadraticCurveTo(0,10,28,0);g.stroke();g.restore()});g.restore();R(g,x+vx*5,Y-h+3,2,t>Q-.45?'treme':'ergue',t,1,1.5);
  for(let i=0;i<n;i++){const k=(t*.75+i/n)%1,s=Math.floor(t*.75+i/n)%2?1:-1,vy=Math.cos(k*Math.PI);borracha(g,x+s*mix(-34,34,k),Y-h-84-Math.sin(k*Math.PI)*(60+n*9),1+Math.abs(vy)*.28,()=>bolha(g,0,0,9),-s*vy*.5)}}
 else{for(let i=0;i<5;i++){const k=ent(d,0,1.5+i*.12),b=Math.abs(Math.cos(k*Math.PI*2.5))*(1-k)**1.4;borracha(g,x+(i-2)*(20+k*34),Y-b*(150+i*12),1+(b<.08&&k<.95?-.35:b*.25),()=>bolha(g,0,-9,9))}
  const bx=mix(x,30,ent(t,Q,Q+1));borracha(g,bx,Y,1-treme(d,20,3)*.4,()=>bolha(g,0,-32,32));R(g,x,Y,2,'amassa',t,1,1.5)}
 if(t>Q-.35){const queda=t<Q?mix(-190,Y-112,cai(ent(t,Q-.35,Q))):mix(Y-112,Y-17,cai(ent(d,0,.1)));borracha(g,x,queda-Math.abs(treme(d-.1,13,4))*(d>.1?14:0),t<Q+.1?1.35:1-treme(d-.1,26,6)*.42,()=>bigorna(g,0,0),d>.1?treme(d-.1,17,3)*.12:0)}
 fumaca(g,x,Y-10,ent(d,.1,.9),78);
 const j=t>6.9;[[316,0,'3'],[372,1,'2']].forEach(([X,i,v],q)=>{const s=t>Q+.1&&t<Q+.5?-Math.sin(ent(t,Q+.1,Q+.5)*Math.PI)*24:0;R(g,X,Y+s,i,j?'ergue':t<Q-.4?'danca':t<Q+1?'treme':'parado',j?t*.45:t,-1,1.3);const e=t-6.9-q*.12;if(e>0)nota(g,X-4,Y-78+Math.sin(t*3.1+q)*4,v,1+treme(e,20,4)*-.75)})}};
