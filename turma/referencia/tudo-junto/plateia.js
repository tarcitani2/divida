// PLATEIA: quem não está na vez assiste de costas, em silhueta. Cabeça, braços e comentários reagem à cena.
const PLATEIA=(()=>{
const PRETO='#07040f',FIO='rgba(205,191,240,.62)';
// cabelo visto de trás: raio, cachos, profundidade do cacho e a marca de cada um
const NUCA={Gustavo:{a:20,b:21,n:8,k:.17,nuca:5},Juninho:{a:18.5,b:19,n:11,k:.24},Lucas:{a:16.5,b:18.5,n:12,k:.15},Vitor:{a:20.5,b:20,n:6,k:.1,tufo:1,nuca:3},Matheus:{a:17,b:16.5,n:12,k:.13,raspado:1},Suzu:{a:18.5,b:20,n:8,k:.25,brinco:1,nuca:3},Baiano:{a:25,b:24.5,n:11,k:.27,nuca:7},Stone:{a:17.5,b:16,n:8,k:.18,raspado:1},'Chinês':{a:18,b:20.5,n:17,k:.15,capuz:1}};
const FALAS={antes:['Começou, começou!','Passa a pipoca.','Esse cenário tá torto.','Senta aí na frente!','Quem contratou esses ratos?'],
 tenso:[['Freia!','Olha o poste!','Ele não vai frear…','Tira a carteira dele.'],['Raspa logo!','É hoje!','Vai dar zero.','Divide com a gente!'],['Não abre!','Ih, chegou.','Finge que não viu.','É da luz ou da água?'],['Doutor! Doutor!','Vai ser estagiário.','Olha o currículo dele…','Torce, gente!']],
 zoa:['KKKKKK','Eu avisei!','Bem feito!','Filma, filma!','Clássico.'],ajuda:['Força, guerreiro!','A gente racha!','Tamo junto!','Já passou, já passou.'],nada:['…','Próximo!','Acorda ele aí.']};
let L=[],B=[],usados=[],pr=0,vez=0,ult='',t=0,dt=0,geo=null,serie=0;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),S=Math.sin,W2={x:[13,.38],y:[17,.36],a:[12,.34],c:[10,.3],lx:[19,.42],ly:[19,.42],rx:[19,.42],ry:[19,.42]};
const mola=(s,q)=>{const n=Math.max(1,Math.ceil(dt/.006)),e=dt/n;for(const k in q){let p=s.p[k]??q[k],v=s.v[k]||0;const[w,d]=W2[k];if(dt>0)for(let i=0;i<n;i++){v+=(w*w*(q[k]-p)-2*d*w*v)*e;p+=v*e}s.p[k]=p;s.v[k]=v}};
// humor de cada assento. x,y corpo; a inclinação; c cabeça; l/r mãos (em relação ao assento; perto de zero = no colo)
const HUMOR={
 papo:(i)=>({x:S(t*.9+i)*2,y:0,a:(i%2?-1:1)*.07+S(t*1.3+i)*.03,c:(i%2?-1:1)*(.2+S(t*2.1+i)*.1),lx:-26,ly:-6,rx:i%3?26:34+S(t*7)*5,ry:i%3?-6:-62+S(t*9)*7}),
 atento:(i,s,al)=>({x:al*3,y:S(t*2.2+i*1.7)*1.1,a:al*.05,c:al*.2+S(t*1.1+i*2)*.05,lx:-26,ly:-6,rx:26,ry:-6}),
 tenso:(i,s,al)=>{const m=i%3==0,tr=S(t*31+i)*.8;return{x:al*5+tr,y:-5+S(t*6+i)*1.2,a:al*.1,c:al*.24+tr*.02,lx:m?-19:-26,ly:m?-84:-6,rx:m?19:i%3==1?31:26,ry:m?-84:i%3==1?-50+S(t*13)*3:-6}},
 zoa:(i)=>{const q=Math.abs(S(t*10+i)),v=i%4;return{x:S(t*5+i)*3,y:-q*6,a:S(t*5+i)*.1,c:S(t*10+i)*.16,lx:v==1?-12+S(t*8)*2:-26,ly:v==1?-80:-6,rx:v==0?20+S(t*8)*5:v==1?12:v==2?38:26,ry:v==0?-122+q*7:v==1?-80:v==2?-96-q*10:-20+q*16}},
 ajuda:(i)=>{const q=S(t*9+i*.7),v=i%3;return{x:S(t*4.5+i*.5)*5,y:-Math.abs(q)*5,a:S(t*4.5+i*.5)*.12,c:-S(t*4.5+i*.5)*.1,lx:v==1?-7-Math.abs(q)*9:-30+S(t*4.5+i*.5)*9,ly:v==1?-116:-114,rx:v==1?7+Math.abs(q)*9:v==2?26:30+S(t*4.5+i*.5)*9,ry:v==1?-116:v==2?-6:-114}},
 nada:(i)=>{const v=i%4;return{x:0,y:v==1?3:0,a:v==1?.1:0,c:v==1?.42+S(t*1.4)*.05:v==2?S(t*3.4)*.2:0,lx:-26,ly:-6,rx:v==0?17+S(t*11)*2:26,ry:v==0?-88:-6}}};
function humor(st,win){return st<0?'papo':st<2.2?'atento':st<4?'tenso':win>0?'zoa':win<0?'ajuda':'nada'}
const duas=(g,cam,l)=>{g.strokeStyle=FIO;g.lineWidth=l??2.6;g.stroke(cam);g.fillStyle=PRETO;g.fill(cam)};
const cam=p=>{const c=new Path2D;p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();return c};
function braco(g,lado,mx,my,dedo){const ox=lado*25,oy=-45;if(my>-24)return;const d=Math.hypot(mx-ox,my-oy)||1,f=Math.max(0,46-d)*.5+5,cx=(ox+mx)/2+lado*f,cy=(oy+my)/2+4,c=new Path2D;c.moveTo(ox,oy);c.quadraticCurveTo(cx,cy,mx,my);const an=Math.atan2(my-cy,mx-cx);g.lineCap='round';
 const D=dedo=='aponta'?[[0,13]]:[[-.5,8.5],[-.17,10.5],[.17,10.5],[.5,8.5],[1.25*lado,7]],ded=new Path2D;for(const[a,l]of D){ded.moveTo(mx,my);ded.lineTo(mx+Math.cos(an+a)*l,my+Math.sin(an+a)*l)}
 for(const[e,k]of[[2.6,FIO],[0,PRETO]]){g.strokeStyle=k;g.lineWidth=12+e;g.stroke(c);g.lineWidth=3.5+e;g.stroke(ded);g.fillStyle=k;g.beginPath();g.arc(mx,my,6+e/2,0,7);g.fill()}}
function cabeca(g,h){const c=new Path2D;for(const s of[-1,1])c.ellipse(s*(h.raspado?15.5:h.a*.86),2,4,5.6,0,0,7);duas(g,c);
 const p=new Path2D;p.rect(-7.5,8,15,22);g.fillStyle=PRETO;g.fill(p);
 if(h.raspado){const q=new Path2D;q.ellipse(0,1,15.4,18.5,0,0,7);duas(g,q)}
 const y=h.raspado?-6:0;duas(g,cam(fofo(0,y,h.a,h.b,h.n,h.k,.3)));if(h.nuca){const q=new Path2D;q.ellipse(0,h.b*.72,h.a*.66,h.nuca+5,0,0,7);g.fillStyle=PRETO;g.fill(q)}
 if(h.tufo)duas(g,cam(curve([[8,-17],[20,-24],[27,-15],[22,-4],[14,-6]])),2.2);
 if(h.brinco){g.strokeStyle='#cdbff0';g.lineWidth=1.5;for(const s of[-1,1]){g.beginPath();g.arc(s*17.4,10,2.7,0,7);g.stroke()}}}
function corpo(g,s,h,k){const p=s.p;g.save();g.translate(s.x,s.y);g.scale(k,k);g.save();g.translate(p.x,p.y);g.rotate(p.a);
 duas(g,cam(curve([[-34,8],[-33,-32],[-26,-47],[-9,-54],[9,-54],[26,-47],[33,-32],[34,8]])));
 if(h.capuz)duas(g,cam(curve([[-19,-50],[-15,-62],[0,-66],[15,-62],[19,-50],[0,-42]])));
 const maoAlta=j=>p[j+'y']<-66;if(!maoAlta('l'))braco(g,-1,p.lx,p.ly);if(!maoAlta('r'))braco(g,1,p.rx,p.ry,s.dedo);
 g.save();g.translate(p.c*9,-74);g.rotate(p.c*.8);cabeca(g,h);g.restore();if(maoAlta('l'))braco(g,-1,p.lx,p.ly);if(maoAlta('r'))braco(g,1,p.rx,p.ry,s.dedo);g.restore();g.restore()}
const cadeira=(g,x,y,k)=>{g.save();g.translate(x,y);g.scale(k,k);const c=new Path2D;c.moveTo(-31,14);c.lineTo(-30,-23);c.quadraticCurveTo(-29,-34,-17,-35);c.lineTo(17,-35);c.quadraticCurveTo(29,-34,30,-23);c.lineTo(31,14);c.closePath();duas(g,c,2);g.strokeStyle='rgba(205,191,240,.16)';g.lineWidth=1.3;g.beginPath();g.moveTo(-20,-27);g.quadraticCurveTo(0,-31,20,-27);g.stroke();g.restore()};
const ratinho=(g,x,y,k,i)=>{const b=Math.abs(S(t*5+i))*2.4,r=S(t*1.7+i)*.14;g.save();g.translate(x,y-26*k-b);g.scale(k,k);g.rotate(r);const c=new Path2D;for(const s of[-1,1]){c.moveTo(s*12+9.5,-20);c.ellipse(s*12,-20,9.5,10.5,s*.3,0,7)}duas(g,c);const q=new Path2D;q.ellipse(0,-9,11.5,13,0,0,7);duas(g,q);g.fillStyle=PRETO;g.fillRect(-10,-6,20,20);g.restore()};
function balao(g,b){const s=b.s,i=(t-b.t)/b.d;if(i>1||!s)return;const a=t-b.t,e=a<.35?1-Math.exp(-a*13)*Math.cos(a*24):i>.9?Math.max(.01,(1-i)*10):1,z=b.z||15;g.save();g.font=`${z}px 'Patrick Hand',cursive`;const w=Math.max(g.measureText(b.f).width+20,44),h=z+12,Y0=Math.max(geo.PALCO.y+150,s.y-(s.p.ly<-70||s.p.ry<-70?134:112)*geo.k-h/2+(b.sobe||0));
 // não cobre quem está em cena nem outro balão
 const at=geo.W/2+[38,-78,4,-84][geo.sc]*geo.PALCO.z,vao=w/2+(geo.sc==0?78:46)*geo.PALCO.z;let X=s.x;if(geo.W>500&&Math.abs(X-at)<vao)X=at+(s.x<at?-1:1)*vao;X=lim(X,w/2+8,geo.W-w/2-8);let Y=Y0;for(const o of usados)if(Math.abs(o[0]-X)<(o[2]+w)/2+4&&Math.abs(o[1]-Y)<(o[3]+h)/2+5)Y=o[1]-(o[3]+h)/2-6;usados.push([X,Y,w,h]);
 g.translate(X,Y);g.translate(0,h/2);g.scale(e,e*(1+S(t*6+b.t)*.015));g.translate(0,-h/2);const px=lim(s.x-X,-w/2+14,w/2-14),c=new Path2D;c.roundRect(-w/2,-h/2,w,h,7);c.moveTo(px-7,h/2-2);c.lineTo(px+1,h/2+11);c.lineTo(px+8,h/2-2);c.closePath();g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#160f30';g.stroke(c);g.fillStyle='#fff6e6';g.fill(c);g.fillStyle=s.P.col;g.fillRect(-w/2+7,h/2-5,w-14,2.6);g.fillStyle='#1c1440';g.textAlign='center';g.textBaseline='middle';g.fillText(b.f,0,-1.5);g.restore()}
const diz=(f,s,o={})=>{if(B.some(b=>b.f==f)||B.some(b=>b.z)&&!o.z)return;B=B.filter(b=>b.s!=s);B.push({f,s,t,d:1.9,...o})};
return{
 toque(tipo){const V=L.filter(s=>s.P);if(!V.length)return;const s=V[vez++%V.length];s.ate=t+.75;s.tipo=tipo;s.v.y=(s.v.y||0)-90;s.v.c=(s.v.c||0)+(vez%2?5:-5);if(serie++%2==0&&B.length<4){const l=FALAS[tipo];diz(l[serie%l.length],s,{d:1.2})}},
 // de onde sai o tomate, em coordenadas da cena
 daMao(n){const V=L.filter(s=>s.P);if(!V.length||!geo)return[n%2?80:320,410];const s=V[n%V.length],{z,y}=geo.PALCO;return[200+(s.x+16-geo.W/2)/z,(s.y-112*geo.k-y)/z]},
 quadro(g,o){t=o.t;dt=o.dt;const{W,H,JOG,cur,st,sc,PALCO}=o,win=o.bad-o.good,n=JOG.length,passo=lim((W-70)/(n+1.4),44,84),k=lim(passo/70,.66,1.12),tot=Math.max(n+2,Math.floor((W+passo*.6)/passo)),ini=Math.floor((tot-n)/2);geo={W,H,PALCO,k,sc};const base=W>500?H+6:Math.min(H+4,PALCO.chao+128*k);
  const chave=n+'/'+Math.round(W)+JOG.map(p=>p.n).join();if(chave!=ult||L.length!=tot){ult=chave;L=Array.from({length:tot},(_,j)=>({x:W/2+(j-(tot-1)/2)*passo,y:0,p:{},v:{},P:null}));B=[]}
  const hu=humor(st,win);L.forEach((s,j)=>{const i=j-ini,P=i>=0&&i<n&&i!=cur?JOG[i]:null;s.y=base+(j%2?-5*k:0);s.P=P;if(!P)return;const alvo=lim((W/2-s.x)/W*2,-1,1);let q=HUMOR[hu](j,s,alvo),mao='';if(s.ate>t){const f=(s.ate-t)/.75;q=s.tipo=='zoa'?{...q,y:-9,c:.2,rx:18-f*14,ry:-120+f*26}:{...q,y:-7,lx:-30,ly:-116,rx:30,ry:-116};}s.dedo=hu=='zoa'&&j%4==2||hu=='tenso'&&j%3==1?'aponta':'';mola(s,q)});
  // conversa no ritmo da cena; a última fala é sempre a piada da casa
  if(st<pr)B=[];const de=pr;pr=st;const passou=v=>de<v&&st>=v,V=L.filter(s=>s.P),algum=()=>V.filter(s=>!B.some(b=>b.s==s))[Math.random()*V.length|0];
  if(V.length){if(passou(-1.7)||passou(-.7)){const s=algum();s&&diz(FALAS.antes[Math.random()*5|0],s)}if(passou(1)||passou(2.1)||passou(2.9)||passou(3.5)){const s=algum();s&&diz(FALAS.tenso[sc][Math.random()*4|0],s,{d:1.5})}
   if(st>=4&&(passou(4.35)||passou(4.8)||passou(6.9)||passou(7.7))){const l=win>0?FALAS.zoa:win<0?FALAS.ajuda:FALAS.nada,s=algum();s&&diz(l[Math.random()*l.length|0],s)}
   if(passou(5.5)){B=[];diz(o.fala,V.reduce((a,b)=>Math.abs(a.x-W*.66)<Math.abs(b.x-W*.66)?a:b),{d:3.2,z:20})}}
  g.save();g.lineCap=g.lineJoin='round';const lz=g.createLinearGradient(0,PALCO.chao-30,0,H);lz.addColorStop(0,'rgba(120,90,200,.0)');lz.addColorStop(.5,'rgba(120,90,200,.16)');lz.addColorStop(1,'rgba(7,4,15,.7)');g.fillStyle=lz;g.fillRect(0,PALCO.chao-30,W,H);
  for(const par of[1,0]){L.forEach((s,j)=>{if(j%2!=par)return;if(s.P)corpo(g,s,NUCA[s.P.n]||NUCA.Lucas,k);else if(j==0||j==tot-1)ratinho(g,s.x,s.y,k,j)});L.forEach((s,j)=>{if(j%2==par)cadeira(g,s.x,s.y,k)})}
  B=B.filter(b=>t-b.t<b.d);usados=[];[...B].sort((a,b)=>(b.z||0)-(a.z||0)).forEach(b=>balao(g,b));g.restore()}}})();
