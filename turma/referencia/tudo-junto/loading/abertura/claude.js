import{cor,R,ent,mix,suave,treme,peca,risco,bolha}from'../objetos.js';
// "Desenvolvido com Claude AI": três ratos num teclado gigante. Sai um acento a mais e alguém arranca.
const L1='desenvolvido com',L2='Claude AI',Y=300,TX=[92,200,308],T1=.7,D1=.075,T2=2.25,D2=.27,AC=4.6,GR=5.75;
export default{id:'claude',limpa:1,dur:8.4,desenha(g,t,{esq,dir}){const n1=Math.max(0,Math.min(L1.length,Math.floor((t-T1)/D1))),n2=Math.max(0,Math.min(L2.length,Math.floor((t-T2)/D2)));
 g.fillStyle=cor();g.textBaseline='alphabetic';g.textAlign='left';g.font="29px 'Patrick Hand',cursive";const w1=g.measureText(L1).width;g.fillText(L1.slice(0,n1),200-w1/2,112);
 g.font="66px 'Patrick Hand',cursive";g.lineWidth=5;g.lineJoin='round';g.strokeStyle=cor();const w2=g.measureText(L2).width,x0=200-w2/2;let x=x0;for(let i=0;i<n2;i++){const c=L2[i],w=g.measureText(c).width,d=t-T2-(i+1)*D2,s=1-treme(d,24,6)*.4;g.save();g.translate(x+w/2,184);g.scale(Math.pow(s,-.6),s);g.textAlign='center';g.strokeText(c,0,0);g.fillText(c,0,0);g.restore();x+=w}
 if(n2<L2.length&&Math.sin(t*14)>-.3||n2>=L2.length&&Math.sin(t*6)>0){const cx=n1<L1.length?200-w1/2+(g.font="29px 'Patrick Hand',cursive",g.measureText(L1.slice(0,n1)).width)+4:x+7;g.fillRect(cx,n1<L1.length?90:136,n1<L1.length?3:5,n1<L1.length?24:50)}
 // o acento que ninguém pediu
 g.font="66px 'Patrick Hand',cursive";const ix=x0+w2-g.measureText('I').width/2,iy=128;let ax=ix+3,ay=iy,ar=-.85,pend=0;if(t>AC){if(t>GR-.35&&t<GR)ar=-.85+Math.sin(t*60)*.25;if(t>=GR){const k=ent(t,GR,GR+.75);ax=mix(ix+3,TX[2]-2,k);ay=mix(iy,Y-84,k*k)-Math.sin(k*Math.PI)*26;ar=-.85+k*7.2;if(k==1){ay=Y-84-Math.abs(Math.sin((t-GR-.75)*7))*Math.exp(-(t-GR-.75)*2.4)*26;ar=.12+Math.sin(t*9)*.1}}
  const s=ent(t,AC,AC+.12);g.save();g.translate(ax,ay);g.rotate(ar);g.scale(s,s);risco(g,9,q=>{q.moveTo(-9,0);q.lineTo(9,0)});g.restore()}
 // teclado e digitadores
 const bat=i=>{if(t<T1)return 9;if(t<T1+L1.length*D1)return((t-T1)+i*.09)%.27;if(t<T2+L2.length*D2){const k=Math.floor((t-T2)/D2);return k%3==i?(t-T2)%D2:9}return 9};
 TX.forEach((tx,i)=>{const d=bat(i),af=d<.09?d/.09:Math.max(0,1-(d-.09)*9),h=9*af;peca(g,q=>q.roundRect(tx-48,Y+3,96,26,7));peca(g,q=>q.roundRect(tx-41,Y-12+h,82,24,6));
  const ch=suave(ent(t,.05+i*.12,.65+i*.08)),px=i==2?mix(dir+60,tx,ch):mix(esq-60-i*30,tx,ch),dig=t>=T1&&t<T2+L2.length*D2,h2=dig?Math.max(0,Math.sin(Math.min(1,d/.27)*Math.PI)):0;
  if(i==1&&t>AC+.45){const s=ent(t,AC+.45,AC+1),f=ent(t,GR,GR+.5);if(f<1){const X=mix(tx,ix-20,suave(s)),Z=mix(Y-12,iy+92,suave(s))-Math.sin(s*Math.PI)*24;R(g,mix(X,tx,f),mix(Z,Y-12,f*f),1,s<1?'voa':f>0?'voa':'ergue',t,1,1.15);return}}
  R(g,px,Y-12+h-(dig?h2*20:0),i,ch<1?'corre':dig?'pula':t<GR+.7?'treme':i==2&&t<GR+1.5?'tonto':'danca',t,i==2?-1:1,1.15,{h:h2,solo:af})})}};
