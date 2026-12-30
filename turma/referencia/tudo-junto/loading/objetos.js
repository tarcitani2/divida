// Ferramentas e objetos de cena, tudo em silhueta: uma cor só, com um vão preto em volta de cada peça.
import{rato}from'./ratos.js';
export const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ent=(t,a,b)=>lim((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,suave=k=>k*k*(3-2*k),cai=k=>k*k,quica=k=>{const n=7.5625,d=2.75;return k<1/d?n*k*k:k<2/d?n*(k-=1.5/d)*k+.75:k<2.5/d?n*(k-=2.25/d)*k+.9375:n*(k-=2.625/d)*k+.984375};
let COR='#f3ecff';export const FUNDO='#000',tinta=c=>COR=c,cor=()=>COR;
export const R=(g,x,y,i,pose,t,dir=1,k=1.6,o,c=COR,f=FUNDO)=>rato(g,x,y,k,i,pose,t,dir,c,f,o);
/** balanço que morre: para tudo que leva pancada */
export const treme=(d,f=22,m=5)=>d<0?0:Math.exp(-d*m)*Math.cos(d*f);
/** desenha algo amassado/esticado a partir do ponto x,y (o apoio), conservando o volume */
export const borracha=(g,x,y,sy,f,rot=0)=>{sy=lim(sy,.2,2.4);g.save();g.translate(x,y);g.rotate(rot);g.scale(Math.pow(sy,-.6),sy);f(g);g.restore()};
export function peca(g,traco,o={}){const p=new Path2D;traco(p);g.lineJoin='round';g.lineWidth=o.vao??7;g.strokeStyle=FUNDO;if(o.vao!==0)g.stroke(p);g.fillStyle=o.cor||COR;g.fill(p)}
export const risco=(g,w,f,c=COR)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();f(g);g.stroke()};
export function letra(g,ch,x,y,z,rot,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.font=`${z}px 'Patrick Hand','Comic Sans MS',cursive`;g.textAlign='center';g.textBaseline='alphabetic';for(const[w,c]of[[11,FUNDO],[5,COR]]){g.lineWidth=w;g.strokeStyle=c;g.strokeText(ch,0,0)}g.fillStyle=COR;g.fillText(ch,0,0);g.restore()}
export const bolha=(g,x,y,r,c)=>peca(g,p=>p.arc(x,y,r,0,7),{cor:c});
export const fumaca=(g,x,y,k,r=40)=>{if(k<=0||k>=1)return;for(let i=0;i<7;i++){const a=i*.9,d=r*Math.sqrt(k)*(i%2?1:.6);bolha(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.7-k*14,Math.max(.1,r*.27*(1-k)))}};
export function bigorna(g,x,y){peca(g,p=>{p.moveTo(x-34,y);p.lineTo(x+34,y);p.lineTo(x+20,y-14);p.lineTo(x+16,y-26);p.lineTo(x+52,y-36);p.lineTo(x+52,y-46);p.lineTo(x-40,y-46);p.lineTo(x-22,y-26);p.lineTo(x-22,y-14);p.closePath()})}
