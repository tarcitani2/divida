import{cor,R,ent,mix,suave,treme,lim,risco,peca,bolha,fumaca}from'../objetos.js';
// "Uma obra Tarcitani Studios": letreiro sem luz, um rato vira a usina, uma letra não acende e alguém resolve na marreta.
const P=[...'TARCITANI'],X=i=>200+(i-4)*37,Y=176,LUZ='#f3ecff',APAG='#3a3258',RX=334,RY=262,RR=44,M=4.75,Q=5.5;
function lt(g,c,x,y,z,r,co,br=0,sy=1){g.save();g.translate(x,y);g.rotate(r);g.scale(Math.pow(sy,-.6),sy);g.font=`${z}px 'Patrick Hand','Comic Sans MS',cursive`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=z*.24;g.strokeStyle='#000';g.strokeText(c,0,0);if(br){g.shadowColor=co;g.shadowBlur=br}g.lineWidth=z*.09;g.strokeStyle=g.fillStyle=co;g.strokeText(c,0,0);g.fillText(c,0,0);g.restore()}
export default{id:'estudio',limpa:1,dur:9.6,desenha(g,t,{esq,dir}){
 const forca=t<1.3?0:t<4.2?ent(t,1.3,3.9):1,pisca=i=>Math.sin(t*11+i*9)>-.35,bate=t>M,flash=bate?Math.exp(-(t-M)*3):0,desce=ent(t,.1,1),yy=mix(-150,0,desce)+treme(t-1,13,3.4)*12;
 const acesa=i=>i==4?bate:forca>(i+.6)/9.4&&(forca==1||forca>(i+2)/9.4||pisca(i));
 // cabos do letreiro e o fio que vem da roda
 for(const x of[X(1),X(7)])risco(g,2,q=>{q.moveTo(x,-500);q.lineTo(x,Y+yy-46)},APAG);if(t>1)risco(g,2.4,q=>{q.moveTo(RX+30,RY-20);q.bezierCurveTo(RX+74,RY-90,X(8)+44,Y+yy+22,X(8)+16,Y+yy-10)},forca?cor():APAG);
 if(t>1.2&&t<4.4){const k=(t*2.2)%1,b=e=>(1-k)**3*[RX+30,RY-20][e]+3*(1-k)**2*k*[RX+74,RY-90][e]+3*(1-k)*k*k*[X(8)+44,Y+22][e]+k**3*[X(8)+16,Y-10][e];bolha(g,b(0),b(1),4,LUZ)}
 // letras
 const cai=ent(t,Q-.35,Q),up=suave(ent(t,6.7,7.4));P.forEach((c,i)=>{let x=X(i),y=Y+yy+Math.sin(t*2.1+i*.8)*1.6,r=Math.sin(t*1.7+i)*.025,sy=1;const a=acesa(i);
  if(i==4)sy=1+treme(t-M,30,5)*.4;if(bate&&i!=4)y+=treme(t-M-Math.abs(i-4)*.03,24,5)*9;
  if(i==0&&t>M+.2){if(t<Q-.35)r=.5*Math.sin(ent(t,M+.2,Q-.35)*4.6);else{r=mix(.4,0,cai);y=mix(Y,276,cai*cai);if(t>Q){y=276+treme(t-Q,22,5)*-10;sy=1-treme(t-Q,26,6)*.4}if(up){y=mix(276,Y+26+Math.sin(t*9)*2.4,up);r=-.13+Math.sin(t*9)*.05}}}
  lt(g,c,x,y,50,r,a?(flash>.25?'#fff':LUZ):APAG,a?14+flash*26:0,sy)});
 const ap=ent(t,M+.1,M+.6);if(ap)[...'STUDIOS'].forEach((c,i)=>{const k=ent(t,M+.1+i*.06,M+.4+i*.06);if(k)lt(g,c,200+(i-3)*24,Y+44+(1-k)*20,29,0,cor(),0,1+treme(t-M-.3-i*.06,24,6)*.5*(k==1))});
 const ob=ent(t,1.5,2.1);if(ob){g.globalAlpha=ob;lt(g,'uma obra',200,Y-62+yy,25,-.03+Math.sin(t*1.5)*.02,cor());g.globalAlpha=1}
 // a usina: roda e corredor
 const giro=t<1.3?0:(t-1.3)**1.6*3.2,pr=ent(t,.5,1.1);if(pr){const am=1+Math.sin(t*28)*.03*forca;g.save();g.translate(RX,310);g.scale(1/am,am);g.translate(-RX,-310);risco(g,5,q=>{q.moveTo(RX,RY);q.lineTo(RX-28,310);q.moveTo(RX,RY);q.lineTo(RX+28,310)});risco(g,13,q=>q.arc(RX,RY,RR,0,7),'#000');risco(g,6,q=>q.arc(RX,RY,RR,0,7));for(let i=0;i<8;i++){const b=giro+i*Math.PI/4;risco(g,3,q=>{q.moveTo(RX+Math.cos(b)*(RR-4),RY+Math.sin(b)*(RR-4));q.lineTo(RX+Math.cos(b)*(RR+4),RY+Math.sin(b)*(RR+4))},'#000')}g.restore();
  R(g,t<1.3?mix(dir+60,RX,suave(ent(t,.4,1.2))):RX,RY+RR-4,1,t<1.3?'corre':t<4.5?'corre':t<6.3?'cansado':'danca',t<4.5?t*(.7+forca*.5):t,t<1.3?-1:1,.86)}
 // o palhaço rege, depois comemora
 R(g,t<1.1?mix(esq-60,92,suave(ent(t,.2,1.1))):92,310,2,t<1.1?'corre':t<3.9?'ergue':t<M?'treme':t<Q+.2?'acena':'danca',t,1,1.1);
 // o halterofilista resolve
 const vai=suave(ent(t,3.6,4.3)),pulo=t>4.3&&t<M+.35?Math.sin(ent(t,4.3,M+.35)*Math.PI)*84:0,volta=suave(ent(t,M+.35,Q-.45));if(t>3.4)R(g,t<4.3?mix(esq-80,X(4)-34,vai):mix(X(4)-34,X(0)+2,volta),310-pulo,0,t<Q-.45?(pulo?'persegue':t<4.3?'corre':'acena'):t<Q?'treme':t<6.6?'amassa':'ergue',t,t>M+.35&&t<Q-.45?-1:1,1.2,{marreta:t<M+.35});
 fumaca(g,X(4),Y-20,ent(t,M,M+.6),40);fumaca(g,X(0),300,ent(t,Q,Q+.6),44)}};
