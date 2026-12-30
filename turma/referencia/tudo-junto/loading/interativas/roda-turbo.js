import{cor,R,ent,mix,peca,bolha,fumaca,risco,quica,treme}from'../objetos.js';
// Quanto mais apertam, mais ele corre. No talo, a roda sai do suporte e dá a volta na tela.
const CX=200,CY=196,RA=100,VOLTA=2.6;
export default{id:'roda-turbo',nome:'Rodinha turbo',frase:'corre, rato',desenha(g,t,{v,fase,dt,mem,esq,dir,desde}){
 mem.talo=v>.68?(mem.talo||0)+dt:0;if(mem.talo>1.1&&!mem.solta)mem.solta=t;const s=mem.solta?t-mem.solta:-1;if(s>VOLTA+.8){mem.solta=0;mem.talo=0}
 let x=CX,y=CY,am=1+Math.sin(fase*9)*.05*v-treme(desde,24,9)*.035,inc=v*.16;if(s>=0&&s<VOLTA+.8){const k=ent(s,0,1.05),q=ent(s,1.35,VOLTA);if(k<1){x=mix(CX,dir+170,k*k);y=CY+quica(Math.min(1,k*3))*12;am=1-treme(s-.3,20,4)*.24;inc=.3}else{const h=Math.sin(ent(s,2.05,VOLTA)*Math.PI);x=mix(esq-170,CX,q);y=mix(CY+12,CY,ent(s,2.3,VOLTA))-h*50;am=1+h*.16;inc=.3*(1-q)}if(s>VOLTA)am=1-treme(s-VOLTA,20,5)*.3}
 for(const e of[-1,1])peca(g,p=>{const w=v*9*Math.sin(fase*7);p.moveTo(CX,CY);p.quadraticCurveTo(CX+e*38+w,254,CX+e*66,306);p.lineTo(CX+e*80,306);p.quadraticCurveTo(CX+e*50+w,250,CX+e*8,CY-6);p.closePath()});
 g.save();g.translate(x,y+RA);g.transform(1,0,-inc,1,0,0);g.scale(Math.pow(am,-.9),am);g.translate(-x,-y-RA);
 const a=fase*2.6;for(const[w,c]of[[19,'#000'],[11,cor()]])risco(g,w,q=>q.arc(x,y,RA,0,7),c);
 for(let i=0;i<12;i++){const b=a+i*Math.PI/6;risco(g,4,q=>{q.moveTo(x+Math.cos(b)*(RA-5),y+Math.sin(b)*(RA-5));q.lineTo(x+Math.cos(b)*(RA+5),y+Math.sin(b)*(RA+5))},'#000')}
 for(let i=0;i<6;i++){const b=a+i*Math.PI/3,d=b-v*.7;risco(g,2.5,q=>{q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(d)*54,y+Math.sin(d)*54,x+Math.cos(b)*94,y+Math.sin(b)*94)})}bolha(g,x,y,9);
 R(g,x-8+v*22,y+RA-8,0,s>=0&&s<VOLTA?'voa':'corre',fase*.62);g.restore();
 if(v>.35&&s<0)for(let i=0;i<9;i++){const k=(fase*1.7+i*.37)%1,L=26+v*70;risco(g,3.4*(1-k),q=>{const Y=110+i*22;q.moveTo(x-RA-16-k*90,Y);q.lineTo(x-RA-16-k*90-L*(1-k),Y)})}
 if(v>.6&&s<0)fumaca(g,x-20,y+RA,(fase*.8)%1,40)}};
