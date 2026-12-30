{
let prox=2,cofre=[],cofreTodo=[],XL=0,XR=400,giro={n:1,t:9,dur:2.1,de:0},W=400,H=480,JOG=PL.slice(0),fundo='titulo',rodadas=2,aoFim=null;
const $=i=>document.getElementById(i),c=$('c'),x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const F=2.4,esc=l=>l.map(p=>[p[0]*F,p[1]*F]); // F = quanto a ilha é esticada; as peças não crescem junto
const E={a:['fork',[[2,14],[1.5,10],[3.4,6.4],[8,5]]],baixo:['fim',[[8,5],[15,2.2],[22,3.6],[25,9.6],[20.4,15.2],[13.6,16.6],[7,17]]],pass:['fim',[[8,5],[9.4,9.2],[14.4,11.6],[20.6,13.8],[22.8,19],[16.4,23],[9,23],[5.4,20.4],[7,17]],21]};
for(const k in E){const e=E[k],p=e.p=curve(esc(e[1]),false,.3),L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const len=e.len=L[L.length-1],n=Math.round(len/2.75);
 e.at=s=>{let i=1;while(i<L.length-1&&L[i]<s)i++;const f=Math.min(1,(s-L[i-1])/(L[i]-L[i-1]));return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f,(e[2]||0)*Math.max(0,Math.min(1,s/15,(len-s)/15))]};e.q=Array.from({length:n},(_,i)=>e.at((i+1)/n*len))}
const Z=[{u:5,v:8,a:7,b:8,c:'#9a8fd8',m:'papel',n:'CENTRÃO'},{u:19,v:5.6,a:10,b:7,c:'#f3c980',m:'papel',n:'PRAIA'},{u:21,v:17,a:9,b:9,c:'#d9704f',m:'giz',n:'MORRO'},{u:9,v:19.5,a:10,b:7,c:'#57b85e',m:'giz',n:'ROÇA'}];
Z.forEach(z=>{z.u*=F;z.v*=F;z.a*=F;z.b*=F});
const terra=Z.map((z,i)=>{const r=rnd(i*9+3);return curve(Array.from({length:13},(_,n)=>{const t=n/13*TAU,k=1+r()*.24;return iso(z.u+Math.cos(t)*(z.a+.8)*k,z.v+Math.sin(t)*(z.b+.8)*k)}))});
const trilha=Object.values(E).flatMap(e=>[e.at(0),...e.q]).concat([-1,1].flatMap(d=>[[2*F+d*1.6,14*F-d*1.6,0],[2*F+d*2.4,14*F-d*2.4,0]])),livre=(u,v,m)=>!trilha.some(p=>Math.hypot(p[0]-u,p[1]-v)<m);
const TIPO=[['#f2ae2e','?'],['#e2434b','$'],['#f2ae2e','?'],['#9a62e0','?!'],['#e2434b','$'],['#f2ae2e','?'],['#20b39b','↻']];
const azulejo=(q,r,h)=>poly([iso(q[0]-r,q[1]-r,h),iso(q[0]+r,q[1]-r,h),iso(q[0]+r,q[1]+r,h),iso(q[0]-r,q[1]+r,h)]);
function casa(g,q,n,h){const[cor,s]=TIPO[n%7];const[a,b]=iso(q[0],q[1],h+.5);cheio(g,oval(a+1,b+4.2,14,8.6),'rgba(14,8,44,.5)');pc(g,'guache',oval(a,b+2.6,12.6,7.8),shade(cor,-.42),n,{w:1.7,amp:.25,cru:1});pc(g,'guache',oval(a,b,12.6,7.8),cor,n+3,{w:1.7,amp:.25,cru:1});g.save();g.transform(1,0,0,.8,a,b);txt(g,s,.6,1.5,15,'rgba(20,10,50,.55)');txt(g,s,0,.5,15,'#fffaf0');g.restore()}

let chao;const GX=-700,GY=-150,GW=1440,GH=1030;
function criarChao(){const R=3;chao=mkc(GW*R,GH*R);const g=chao.getContext('2d');g.scale(R,R);g.translate(-GX,-GY);g.lineCap=g.lineJoin='round';
 cel(g,rect(GX,GY,GW,GH),'#1d4a8c',rnd(2),{ang:.04});const r=rnd(8);for(let i=0;i<500;i++){const a=GX+r()*GW,b=GY+r()*GH;line(g,[[a-8,b],[a-4,b-3],[a,b],[a+4,b-3],[a+8,b]],1.5,i%3?'#b9e3ea':'#2f7c9b',i,{twice:false})}
 for(const[w,co]of[[46,'#2a74b4'],[24,'#56b6d6']])for(const t of terra)layer(g,box(t,w),0,s=>{s.translate(0,12);s.strokeStyle=co;s.lineWidth=w;trace(s,t);s.stroke()});
 g.save();g.shadowColor='rgba(20,30,60,.5)';g.shadowBlur=26;g.shadowOffsetY=18;for(const t of terra){trace(g,t.map(q=>[q[0],q[1]+16]));g.fillStyle='#a57a48';g.fill()}g.restore();
 for(const t of terra){const p=t.map(q=>[q[0],q[1]+16]);pc(g,'papelao',p,'#b98a55',3,{w:2,amp:.1})}
 for(const t of terra){t.forEach((q,i)=>{if(i%2)line(g,[[q[0],q[1]+2],[q[0]+(i%4?1.6:-1.6),q[1]+9],[q[0],q[1]+15]],1,'#6f4726',i,{twice:false})})}
 Z.forEach((z,i)=>{const t=terra[i];trace(g,hand(t,i+4,2));g.fillStyle='#1c1440';g.fill();g.strokeStyle='#1c1440';g.lineWidth=4;g.stroke();pc(g,z.m,t.map(q=>[q[0],q[1]-.5]),z.c,i+1,{w:1.6,gap:5,ang:[0,0,-.5,-.9][i]});
  g.save();trace(g,t);g.clip();const b=box(t),rr=rnd(i+20),N=[190,700,120,190][i];for(let k=0;k<N;k++){const a=b[0]+rr()*(b[2]-b[0]),d=b[1]+rr()*(b[3]-b[1]);
   if(i==0)line(g,[[a-6,d],[a,d-3.6],[a+6,d]],.9,'#a59cb4',k,{twice:false});if(i==1){g.fillStyle=['#c89a52','#fff3cf','#b5803f'][k%3];g.beginPath();g.arc(a,d,.5+rr()*.9,0,7);g.fill()}if(i==2)line(g,[[a-5,d],[a,d+2],[a+5,d]],1.5,'#a8562f',k);if(i==3)line(g,[[a-3,d],[a-2,d-5],[a,d],[a+2,d-6],[a+3,d]],1.2,'#4f8a3a',k,{twice:false})}
  if(i==3)for(let k=0;k<9;k++){const p=[iso(25+k*.9,48+k*.2),iso(23.5+k*.9,51.5+k*.2)];line(g,p,3,'#a8703a',k)}g.restore()});
 for(const k of['a','baixo','pass']){const e=E[k],f=e.p.filter((_,i)=>k!='pass'||i<9||i>e.p.length-9);const seg=k=='pass'?[f.slice(0,9),f.slice(9)]:[f];for(const s0 of seg){const p=s0.map(q=>iso(q[0],q[1]));layer(g,box(p,14),0,s=>{s.strokeStyle='#241a4e';s.lineWidth=27;trace(s,p,false);s.stroke()});layer(g,box(p,14),0,s=>{s.strokeStyle='#dcbf86';s.lineWidth=21;trace(s,p,false);s.stroke()});g.setLineDash([.1,7]);g.lineWidth=2.6;g.strokeStyle='#a98a52';trace(g,p,false);g.stroke();g.setLineDash([])}}
 let n=0;for(const k of['a','baixo'])E[k].q.forEach(q=>casa(g,q,n++,0));
 const t=chao,w=t.width/2,h=t.height/2;chao=[0,1,2,3].map(i=>{const c=mkc(w,h);c.getContext('2d').drawImage(t,-(i%2)*w,-(i>>1)*h);return c})}

// tamanho de cada peça na tela [meia largura, altura]: serve para nada tapar a trilha nem amontoar
const TAM={predio:[15,62],barraco:[15,46],casa:[16,43],colina:[21,27],arvore:[16,46],palmeira:[19,54],guardasol:[15,28],milho:[12,18],arbusto:[12,16],flor:[9,11],pedra:[8,9],placa:[30,27],farol:[18,94],igreja:[25,84],caixa:[19,68],carrinho:[17,32],vaca:[13,19]};
const tapa=(u,v,nm)=>{const a=iso(u,v),[w,h]=TAM[nm];return trilha.some(p=>{const b=iso(p[0],p[1],p[2]),dx=Math.abs(a[0]-b[0])-w,dy=a[1]-b[1];return dx<17&&dy>-19&&dy-h<13})};
const cola=(u,v,nm,o)=>{const a=iso(u,v),b=iso(o.u,o.v),[w,h]=TAM[nm],[W2,H2]=TAM[o.nm];return Math.abs(a[0]-b[0])<w+W2+5&&a[1]-h<b[1]+7&&b[1]-H2<a[1]+7};
const itens=[];const ponte=[];
function montar(){const add=(s,u,v,nm,o={})=>itens.push({s,u,v,nm,k:1,...o});
 const fixo=(s,u,v,nm,o)=>{let m=[u*F,v*F];if(!o?.mar)busca:for(let R=0;R<16;R+=.5)for(let t=0;t<16;t++){const a=u*F+Math.cos(t/16*TAU)*R,b=v*F+Math.sin(t/16*TAU)*R;if(!tapa(a,b,nm)&&!itens.some(p=>cola(a,b,nm,p))){m=[a,b];break busca}}add(s,...m,nm,o)};
 fixo(M.placas.LARGADA,.2,15.6,'placa');fixo(M.placas['CENTRÃO'],6.4,11,'placa');fixo(M.placas.PRAIA,16.6,.6,'placa');fixo(M.placas.MORRO,24.6,21,'placa');fixo(M.placas['ROÇA'],4.4,22,'placa');
 fixo(M.farol[0],26,2.4,'farol');fixo(M.igreja[0],8.5,21.4,'igreja');fixo(M.caixa[0],27,16,'caixa');fixo(M.carrinho[0],18.4,1.6,'carrinho');fixo(M.vaca[0],13,22.6,'vaca');fixo(M.vaca[0],3.4,18.6,'vaca',{f:-1});
 const L=[['predio','predio','arvore','predio','arbusto','predio','flor'],['palmeira','guardasol','guardasol','palmeira','pedra','arbusto'],['barraco','colina','arvore','barraco','arbusto','barraco','flor'],['casa','arvore','milho','colina','arbusto','flor','milho','arvore']],Q=[26,26,26,34];
 Z.forEach((z,j)=>{const r=rnd(50+j*7);let n=0,t=0;while(n<Q[j]&&t++<14000){const g=Math.sqrt(r())*.98,w=r()*TAU,u=z.u+Math.cos(w)*g*z.a,v=z.v+Math.sin(w)*g*z.b,nm=L[j][(n+(t>>5))%L[j].length];if(Z.some((y,i)=>i>j&&Math.hypot((u-y.u)/y.a,(v-y.v)/y.b)<1)||tapa(u,v,nm)||itens.some(p=>cola(u,v,nm,p)))continue;add(M[nm][n%3],u,v,nm,{vento:/arv|palm|milho|flor|arb/.test(nm)});n++}});
 [[-5,3],[30.5,8],[-1,28],[26,28],[-6,15],[13,-5],[33,22]].forEach(([u,v],i)=>fixo(M.barco[i%3],u,v,'palmeira',{mar:1,k:1.1,f:i%2?-1:1}));
 const Pp=[E.pass.at(0),...E.pass.q];let k=0;for(let i=1;i<Pp.length;i++)if(Pp[i][2]>=3)ponte.push({u:Pp[i][0],v:Pp[i][1],s:M.ponte[k++]})}
function criarPonte(){M.ponte=[];
 const P=[E.pass.at(0),...E.pass.q];for(let i=1;i<P.length;i++){const p=P[i],o=P[i-1],nx=P[i+1]||p,d=[nx[0]-o[0],nx[1]-o[1]],l=Math.hypot(...d);if(p[2]<3)continue;const t=[d[0]/l,d[1]/l],nn=[-t[1],t[0]],bs=iso(p[0],p[1]),top=iso(p[0],p[1],p[2]),at=(a,b,h=0)=>{const q=iso(p[0]+t[0]*a+nn[0]*b,p[1]+t[1]*a+nn[1]*b,p[2]+h);return q};
  M.ponte.push(sprite([bs[0]-26,top[1]-22,bs[0]+26,bs[1]+10],g=>{if(p[2]>9&&i%2)for(const b of[-1,1]){const q=at(0,b);palito(g,[q[0],q[1]+p[2]+2],[q[0],q[1]],3.4,i)}for(let k=0;k<5;k++){const a=-1.08+k*.54;palito(g,at(a,-1.3),at(a,1.3),5.8,i*5+k)}casa(g,p,i+2,p[2]+1);for(const b of[-1.3]){palito(g,at(0,b),at(0,b,9),2,i+40)}},{R:4,edge:.8,sombra:.8}))}}

// ——— estado ———
JOG.forEach(P=>Object.assign(P,{m:2000,e:'a',i:0,s:0}));
const LUGAR=[[0,8],[-24,1],[24,1],[-12,-13],[12,-13],[-36,-13],[36,-13],[-24,-27],[24,-27]];
let cam=[...iso(5,22),1.5],cur=0,modo='menu',falta=0,cu=0,sc=2,st=0,bad=0,good=0,pago=false,todo=false,t=0,q=0,volta=0;
const CENA=[{t:'Bateu o carro',v:-800,f:'Era só ter freado, campeão.'},{t:'Raspadinha premiada',v:1000,f:'Agora lembra de mim, né?'},{t:'Boleto vencido',v:-300,f:'Vencido desde quando?'},{t:'Primeiro emprego',v:0,f:'Tem vale-refeição?'}];
const fmt=v=>Math.abs(v).toLocaleString('pt-BR'),mostra=(...a)=>['go','all','o0','o1','bad','good','skip'].forEach(i=>$(i).hidden=!a.includes(i)),diz=s=>$('msg').textContent=s;
const hud=()=>{};
const jit=(id,a=.012)=>{const r=rnd(id*7+q%3*131);return(r()-.5)*2*a},S=(f,p=0)=>Math.sin(q/10*f+p),onde=p=>E[p.e].at(p.s),pisca=i=>(q+i*13)%34<2;

function mar(cy,z){const w=GW/2,h=GH/2,um=()=>{for(let i=0;i<4;i++){const c=chao[i];x.drawImage(c,GX+i%2*w,GY+(i>>1)*h,w+.4,h+.4)}};um();// fora da folha, repete só uma faixa de mar
 const B=70,meio=H/2/z;for(const d of[-1,1])for(let k=0;k<12;k++){const y=d<0?GY-(k+1)*B:GY+GH+k*B;if(y>cy+meio||y+B<cy-meio)continue;x.save();x.beginPath();x.rect(GX,y-.3,GW,B+.6);x.clip();
  if(k%2){x.translate(0,d<0?y-GY:y+B-GY-GH)}else{x.translate(0,d<0?y+B+GY:y+GY+GH);x.scale(1,-1)}um();x.restore()}
 if(W/z>GW)for(const d of[-1,1])for(let k=0;k<8;k++){const X=d<0?GX-(k+1)*B:GX+GW+k*B;x.save();x.beginPath();x.rect(X-.3,GY,B+.6,GH);x.clip();if(k%2)x.translate(d<0?X-GX:X+B-GX-GW,0);else{x.translate(d<0?X+B+GX:X+GX+GW,0);x.scale(-1,1)}um();x.restore()}}
function mapa(dt){const me=JOG[cur],p=onde(me),m=iso(p[0],p[1],p[2]),alvo=todo?[20,W>500?330:350,W>500?Math.min(.6,Math.max(.33,W/GW*.98)):.285]:[m[0],m[1]-20,falta>0?1.42:1.6],kk=still||dt>9?1:Math.min(1,dt*3.6);cam=cam.map((v,i)=>v+(alvo[i]-v)*kk);const z=cam[2];
 x.save();x.fillStyle='#1d4a8c';x.fillRect(0,0,W,H);const cx=W/z>GW?GX+GW/2:Math.max(GX+W/2/z,Math.min(GX+GW-W/2/z,cam[0])),cy=H/z>GH?cam[1]:Math.max(GY+H/2/z,Math.min(GY+GH-H/2/z,cam[1]));x.translate(W/2,H/2);x.scale(z,z);x.translate(-cx,-cy);mar(cy,z);
 const vis=(a,b)=>Math.abs(a-cx)*z<W/2+60*z&&b-cy>-H/2/z-10&&b-cy<H/2/z+100,L=[];
 itens.forEach((o,i)=>{let[a,b]=iso(o.u,o.v);if(!vis(a,b))return;if(o.mar){a+=S(.5,i)*8;b+=S(1.6,i)*1.4}L.push([o.u+o.v,()=>put(x,o.s,a,b,o.k,(o.vento?S(1.5,i)*.035:o.mar?S(1.6,i+1)*.06:0)+jit(i,.006),o.f||1)])});
 ponte.forEach(o=>{const[a,b]=iso(o.u,o.v);if(vis(a,b))L.push([o.u+o.v+.2,()=>put(x,o.s)])});
 JOG.forEach((P,i)=>{const o=onde(P),on=i==cur,anda=on&&falta>0&&modo=='mapa'&&$('o0').hidden,hop=anda?Math.abs(Math.sin(P.s*1.34))*7:0,roda=JOG.map((_,j)=>JOG[(cur+j)%JOG.length]).filter(r=>Math.hypot(onde(r)[0]-o[0],onde(r)[1]-o[1])<1.2),ola=on&&!anda&&falta<=0&&t%7<2.6,lug=roda.length>1&&!anda?LUGAR[roda.indexOf(P)]:[0,0],a=iso(o[0],o[1],o[2]+1+hop),dx=lug[0],fr=E[P.e].at(Math.min(E[P.e].len,P.s+1)),vira=anda&&iso(fr[0],fr[1])[0]<iso(o[0],o[1])[0]-.5;a[1]+=lug[1];
  L.push([o[0]+o[1]+(o[2]>3?1.9:.7)+i*.01+lug[1]/6,()=>{x.fillStyle='rgba(12,6,40,.5)';x.beginPath();x.ellipse(a[0]+dx,a[1]+hop,12,4.2,0,0,7);x.fill();boneco(x,a[0]+dx,a[1]+1,.56,P,{vira,t,pose:ola?'acena':'',bolso:!anda&&!ola,br:S(3,i)*.8,passo:anda?P.s*3.4:0,bra:anda?[.3+Math.sin(P.s*3.4)*.6,.3-Math.sin(P.s*3.4)*.6]:[.3+S(2,i)*.08,.3-S(2,i)*.08],olhar:[S(.7,i)*.8,.2],pisca:pisca(i),tomba:S(1.7,i)*.04,rot:jit(i+300,.01)});if(anda){const yy=a[1]-121*.56-13;x.fillStyle='#160f30';x.beginPath();x.arc(a[0]+dx,yy,10.5,0,7);x.fill();x.fillStyle='#ffc23c';x.beginPath();x.arc(a[0]+dx,yy,8.6,0,7);x.fill();txt(x,''+falta,a[0]+dx,yy+.6,14,'#1c1440')}if(on&&!anda)put(x,M.alfinete,a[0]+dx,a[1]-121*.56-9+S(4)*2)}])});
 L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 [[-420,80,0],[150,-70,1],[520,160,2],[-480,470,1],[330,700,0]].forEach(([a,b,i],n)=>{const X=GX+((a-GX+q*.25*(1+n*.2))%GW);x.globalAlpha=Math.min(.95,Math.max(0,(Math.hypot(X-cx,b-cy)-70)/60));put(x,M.nuvem[i],X,b+S(.7,n)*2,1,jit(n+80,.01))});x.restore()}

// luar: neblina que anda, azul por cima e escuro nas bordas
const VIN=(()=>{const v=mkc(W,H),g=v.getContext('2d'),q=g.createRadialGradient(W/2,H*.52,110,W/2,H*.52,330);q.addColorStop(0,'rgba(10,8,32,0)');q.addColorStop(1,'rgba(12,7,46,.5)');g.fillStyle=q;g.fillRect(0,0,W,H);return v})(),
 NEV=(()=>{const v=mkc(300,120),g=v.getContext('2d'),r=rnd(4);for(let i=0;i<26;i++){const a=40+r()*220,b=40+r()*40,k=22+r()*24,q=g.createRadialGradient(a,b,0,a,b,k);q.addColorStop(0,'rgba(176,196,226,.13)');q.addColorStop(1,'rgba(176,196,226,0)');g.fillStyle=q;g.fillRect(a-k,b-k,k*2,k*2)}return v})();
function nevoa(){const L=modo=='cena'?[[330,9,1.7],[268,-6,1.5],[400,5,2]]:[[60,8,1.8],[210,-6,2],[360,7,1.9]],k=still?0:t;x.globalAlpha=modo=='cena'?.3:.5;L.forEach(([y,v,e],n)=>{const w=300*e,p=((k*v+n*170)%(W+w)+W+w)%(W+w)-w;x.drawImage(NEV,p,y-60*e,w,120*e);x.drawImage(NEV,p-(W+w)*(p>0?1:-1)*.62,y-50*e,w,110*e)});x.globalAlpha=1;x.drawImage(VIN,0,0,W,H)}
const cord=(a,b,X,Y)=>{x.strokeStyle='#e9dcc0';x.lineWidth=2;x.beginPath();x.moveTo(a,b);x.lineTo(X,Y);x.stroke();x.strokeStyle='#8a7350';x.lineWidth=.7;x.setLineDash([2.5,2.5]);x.beginPath();x.moveTo(a,b);x.lineTo(X,Y);x.stroke();x.setLineDash([])};
function pendura(s,a,b,L,n,k=1){const r=S(1.1,n)*.05;x.save();x.translate(a,b);x.rotate(r);cord(0,0,0,L);put(x,s,0,L+12,k,jit(n,.015));x.restore()}
// Ratos de circo: tentam montar a cena e cada um tem o seu desastre
const depois=a=>Math.max(0,st-a),treme=(a,f=17)=>still||st<a?0:Math.sin((st-a)*f)*Math.exp(-(st-a)*2.6);
function equipe(sobe,s0,win){const tt=still?1:t,B=(X,Y,i,p,d=1)=>{if(X>XL-60&&X<XR+60)rato(x,X,Y,1.3,i,p,tt,d)};
 const corda=(X,Y)=>{const p=(tt*70)%14;for(const[w,c]of[[4,'#160f30'],[2,'#ffe2a0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(X,0);x.lineTo(X,Y);x.stroke()}x.strokeStyle='#a9793f';x.lineDashOffset=-p;x.setLineDash([5,9]);x.beginPath();x.moveTo(X,0);x.lineTo(X,Y);x.stroke();x.setLineDash([]);x.lineDashOffset=0};
 // puxa a corda, o cenário pesa mais que ele, sobe voando e despenca
 const foguete=(X,Y,i,d)=>{const a=-1.15;if(st<a){corda(X+43,Y-26);B(X,Y,i,'puxa')}else if(st<-.45){const f=(st-a)/.7,y=Y-f*f*470;corda(X+4,y-84);B(X,y,i,'voa')}else if(st<.1){}else if(st<.5){const f=(st-.1)/.4;B(X,Y-(1-f*f)*430,i,'voa',-1)}else if(st<1.15)B(X,Y,i,'amassa');else if(st<1.8)B(X,Y,i,'tonto');else B(X+(st-1.8)*170*d,Y,i,'corre',d)};
 const levanta=(X,Y,i,d,fim)=>{if(st<fim)return 0;const q=st-fim;q<.7?B(X,Y,i,'tonto'):B(X+(q-.7)*180*d,Y,i,'corre',d);return 1};
 if(st<4){
  if(sc==0){foguete(176,432,2,-1);const s=depois(-.1)*210;B(258-s*.9,352,1,s?'corre':'ergue',s?-1:1);
   if(st<-.3)B(346,388,0,st<-.75?'acena':'ergue');else if(!levanta(338,392,0,1,.8))B(346,390,0,'amassa')} // o poste cai em cima
  if(sc==1){foguete(292,412,1,1);const s=depois(-.1)*200;if(st<-.35){corda(87,386);B(44,412,0,'puxa')}else B(66-s,412,0,'corre',-1);
   if(st<-.4)B(212+sobe*230,404,2,'empurra',-1);else if(!levanta(172,418,2,-1,.75))B(212-Math.min(1,(st+.4)/.4)*40,416,2,'cai',-1)} // tropeça e escorrega
  if(sc==3){foguete(214,424,2,1);if(st<3.6)B(352,410,1,'puxa',-1);else B(352+depois(3.6)*200,410,1,'corre',1)}
  if(sc==2){// o sofá atropela o colega
   if(st<-.42)B(150,404,0,'acena');else if(!levanta(158,408,0,1,.7))B(154,406,0,'amassa');
   if(st<-.25)B(392+sobe*150,404,2,'empurra',-1);else if(!levanta(300,412,2,-1,.95))B(300,410,2,'cai'); // a geladeira devolve o empurrão
   if(st<-.8){corda(303,386);B(260,412,1,'puxa')}else if(st<.2)B(252-Math.min(1,(st+.8)*3)*14,414,1,'cai',-1);else B(238-depois(.2)*180,412,1,'corre',-1)}} // a corda arrebenta
 if(s0>6.2&&win>0){const e=s0-6.2,X=20+e*150;if(e<1.05)B(X,416,2,'varre');else B(178+Math.min(1,(e-1.05)/.5)*70,418,2,'cai',-1);if(e<1.5)B(X-62,418,1,'corre');else B(190,414,1,e<1.75?'cai':'tonto')}}
const mix2=(a,b,k)=>a+(b-a)*k,rep4=(s,y)=>{for(let k=Math.floor(XL/400);k*400<XR;k++){x.save();x.translate(k*400,y);if(k%2){x.translate(400,0);x.scale(-1,1)}put(x,s);x.restore()}},rua=y=>{x.save();x.translate(200,y);x.scale((XR-XL+90)/400,1);x.translate(-200,0);put(x,T.rua);x.restore()};
// casario dos lados, para o palco largo não ficar vazio
const vizinhos=sobe=>[[-62,0],[-190,1],[-318,2],[462,0],[590,1],[716,2]].forEach(([a,n],i)=>{if(sc==0&&i==3)return;if(a>XL-60&&a<XR+60)put(x,T.pred[(n+sc)%3],a,sc==1?330:322+sobe*(220+i*30),1,S(1,i)*.012+(a<200?-1:1)*.16*sobe)});
function cena(){const s0=Math.max(0,st),mont=Math.max(0,Math.min(1,(-.25-st)/1.35)),P=JOG[cur],i=PL.indexOf(P),k=s0-4,hit=k>0,sh=hit&&!still?Math.sin(k*26)*Math.exp(-k*3.4):0,win=hit?(bad>good?1:good>bad?2:0):-1,sobe=still?0:mont*mont*(3-2*mont);
 const olh=[S(1,i)*.7,S(1.4)*.4];
 if(sc!=2){rep4(T.ceu,0);if(sc==0){x.save();x.translate(322,-sobe*190);x.rotate(S(1)*.04);cord(0,0,0,122);put(x,T.sol,0,146,.8);x.restore();pendura(T.nuvem[0],196+S(.4)*8,0,118,1,.72)}
  rep4(T.morro1,196+S(.8)*3+sobe*170);rep4(T.morro2,232-S(.9,1)*3+sobe*220);vizinhos(sobe)}else{rep4(T.sala,0);for(const[a,b,n]of[[-150,140,1],[545,165,2]]){x.save();x.translate(a,b);x.rotate(S(.8,n)*.03);put(x,T.quadro,0,0,.9);x.restore()}}
 if(sc==0){[[86,1],[258,2]].forEach(([a,n])=>put(x,T.pred[n],a,322+S(1.2,n)*2+sobe*(230+n*60),1,(n==1?.22:-.16)*sobe+treme(-.25,13)*(n==1?.13:-.1)+S(.9,n)*.012+jit(n+9,.004)));rua(308);
  put(x,T.poste,350,384-sobe*430,1,treme(-.28)*.1+sh*.12+(hit?.07:0)+S(1)*.006);const e=Math.min(1,s0/4),a=hit?238+sh*7:mix2(XL-90,238,e*e),b=hit?0:Math.abs(S(9))*1.6,rt=-Math.abs(sh)*.07;x.save();x.translate(a,404-b);x.rotate(rt);
  const nk=-58;boneco(x,-14,nk+P.th*1.6+4,1.6,P,{t,pose:!hit?'dirige':win==2?JEITO[i].festa:win==1?'desespero':JEITO[i].ruim,cara:!hit&&s0>2.6?'oh':hit&&win==2?'riso':hit?'oh':'',senta:1,br:S(3)*.6,boca:hit?(win==2?'riso':'oh'):s0>2.6?'oh':'sorriso',bra:hit?[2.5+sh*.4,2.5-sh*.4]:[.5,.7],cot:hit?[.3,.3]:[1.2,1.3],tomba:sh*.3+(hit?.04:0),olhar:hit?[sh*2,sh*2.5]:[.9,.1],pisca:!hit&&pisca(i)});
  put(x,hit?T.carroB:T.carro,0,0,1,jit(20,.006));const g=hit?1.2*e:s0*3.4;put(x,T.roda,-60,2,1,g*2.4);if(win==1&&k>.5){const f=Math.min(1.6,k-.5);put(x,T.roda,58-f*125,4-Math.abs(Math.sin(f*6))*16*(1.6-f),1,-f*7)}else put(x,T.roda,58,2,1,g*2.4);
  if(win==2)put(x,T.balao,34,-62+Math.abs(sh)*5,Math.min(1,k*4)*(1+S(6)*.03),S(4)*.08);x.restore();
  if(hit)for(let n=0;n<4;n++){const f=(k*.55+n*.25)%1;x.globalAlpha=1-f;put(x,T.fumaca[n%3],a+84+S(2,n)*7,356-f*110,.5+f*.9,f*2)}x.globalAlpha=1;}
 if(sc==1){x.save();x.translate(200,40);x.rotate(sobe*.16-treme(-.3,12)*.07);x.translate(-200,-40);put(x,T.loterica,0,22-sobe*360,1,jit(9,.003));x.restore();rua(322);const ra=Math.max(0,Math.min(6,(s0-.8)*2)),R=!hit&&ra<6;
  boneco(x,122,406+(hit?-Math.abs(S(9))*9:0),1.7,P,{t,pose:hit?JEITO[i].festa:'raspa',cara:!hit&&s0>2.6?'oh':'',br:S(3),boca:hit?'riso':s0>2.6?'oh':'sorriso',bra:hit?[2.6+S(9)*.3,2.6-S(9)*.3]:[.35,1.25+S(14)*(R?.1:0)],cot:hit?[.2,.2]:[.3,.35],tomba:hit?S(9)*.1:.08,olhar:hit?[S(9)*.8,-.5]:[.9,.3],pisca:!hit&&pisca(i)});
  const bx=272+sobe*230,by=300+S(1.4)*3;x.save();x.translate(bx,by);x.rotate(-.06+treme(-.4,14)*.3+S(1.1)*.025);x.scale(1.5,1.5);put(x,T.bilhete);for(let n=0;n<6;n++){const f=ra-n;if(f<1)put(x,T.prata[n],-44+n*14.6,-13,1)}if(R)put(x,T.moeda,-38+ra*14.6,7+S(16)*15,1,q*.5);x.restore();}
 if(sc==2){x.save();x.translate(82,150);x.rotate(.16+treme(-.8,15)*.4);put(x,T.quadro,0,0,.9);x.restore();cord(82,0,82,122);put(x,T.geladeira,342+sobe*150,372,1.12,-treme(-.25,11)*.2+jit(3,.004)+sh*.03);put(x,T.sofa,84-sobe*190,392,1.02,jit(4,.004));const cai=hit?1:Math.min(1,s0/4)**2.4,tp=404-1.5*121,y=hit?tp-44-Math.abs(sh)*26:130+(tp-184)*cai;
  boneco(x,204,404,1.5,P,{t,pose:hit?(win==2?'ombros':JEITO[i].ruim):s0<1.1?'parado':s0<2.3?'pensa':i%2?'cima':'desespero',br:S(3),boca:hit?(win==2?'sorriso':'triste'):s0>2?'oh':'sorriso',bra:hit?[.15,.15]:s0>2?[2.1+S(8)*.15,2.1-S(8)*.15]:[.3,.3],cot:[.35,.35],tomba:hit?sh*.25+.07:S(1.5)*.05,olhar:[S(1.2)*.3,s0>1.2?-1:.2],pisca:s0<1&&pisca(i)});
  if(!hit)cord(204,0,204,y-48);put(x,T.boleto,204,y,1,hit?-.09+sh*.2:S(2)*.09)}
 if(sc==3){rua(322);put(x,T.pred[1],80,336,1,S(1,2)*.01);
  // só peças que já existiam: a placa de papel vira caça-níquel de profissões
  const L=cofreTodo.length||1,k2=Math.min(1,s0/3.7),pos=hit?0:(1-k2)**2*26,n=Math.floor(pos),f=pos-n,y=205-sobe*330+treme(-.3,14)*14+(hit?sh*9:0),nome=j=>j==0?P.sorte||P.p||'':cofreTodo[(j*5+i)%L];for(const s of[-72,72])cord(272+s,0,272+s,y-26);put(x,T.placa,272,y,1.12,S(1.3)*.02+sh*.05);x.save();x.beginPath();x.rect(172,y-22,200,44);x.clip();for(const j of[n,n+1])txt(x,nome(j),272,y+(j-n-f)*-42+1,27,j==0&&hit?'#5b2f9a':'#1c1440');x.restore();
  boneco(x,118,406+(hit?-Math.abs(S(9))*7:0),1.62,P,{t,pose:hit?(win==1?'desespero':JEITO[i].festa):s0<1.2?'parado':s0<2.6?'pensa':'torce',cara:!hit&&s0>2.6?'oh':'',br:S(3)})}
 equipe(sobe,s0,win);
 if(hit){for(let n=0;n<9;n++){if(win==1){const f=Math.min(1,Math.max(0,k*1.5-n*.13));if(f>0){const rr=rnd(n+3),[X,Y0]=PLATEIA.daMao(n),A=X+(([215,128,200,118][sc]-52+rr()*110)-X)*f,B=Y0+(262+rr()*118-Y0)*f-Math.sin(f*3.14)*70;f<1?put(x,T.tomate,A,B,1,f*9):put(x,T.splat[n%3],A,B+Math.min(12,(k*1.5-n*.13-1)*4),.8,n)}}}
  if(win==2)for(let n=0;n<Math.round((XR-XL)/8);n++){const v=(k*95+n*41)%470;put(x,T.confete[n%6],XL+(n*83.7)%(XR-XL)+S(3,n)*6,v,1,q*.2+n,Math.cos(q*.35+n))}
  if(win==0)[[54,-1],[330,1]].forEach(([a,d],n)=>{put(x,T.grilo,a-20*d,384-Math.abs(S(4,n*2))*12,1.15,0,-d);if((q>>3)%2==n)txt(x,'cri cri',a-20*d,346,17,'#33222b')})}
 if(hit){const e=still?1:1+Math.exp(-k*5)*Math.sin(k*16)*.3,z=CENA[sc];put(x,T.placa,200,102,e,-.02+jit(50,.008));txt(x,z.t,204,92,21);if(sc==3)txt(x,P.p||'',204,114,21,'#5b2f9a');else txt(x,(z.v>0?'+ ':'− ')+'R$ '+fmt(z.v),204,114,21,z.v>0?'#1f6d4a':'#c4303a');}
}
// cortina em panos de 200: a distância do centro diz o quanto está aberta
function cortina(D,alt=1){const n=Math.ceil(W/400)+1;for(const s of[-1,1]){x.save();x.translate(W/2+s*D,0);x.scale(-s,alt);for(let k=n;k>=0;k--){x.save();x.translate(-200*(k+1),0);x.transform(1+S(1.7,k)*.012,0,0,1,0,0);put(x,T.cortina,0,8);x.restore()}x.restore()}}
const sanefa=(y=0)=>{x.save();x.beginPath();x.rect(0,y,W,56);x.clip();for(let k=-3;k<=3;k++)put(x,T.moldura,W/2-200+k*400,y);x.restore()},
 tabuas=y=>{x.save();x.beginPath();x.rect(0,y,W,17);x.clip();for(let k=-3;k<=3;k++)put(x,T.moldura,W/2-200+k*400,y-463);x.restore()};
const empurraCortina=(D,y,k)=>{if(cu>.02&&cu<.995){const d=modo=='volta'||(modo=='cena'&&st<0)?-1:1;for(const s of[1,-1])rato(x,W/2-s*(D+15*k),y,1.45*k,s>0?0:1,s>0?'empurra':'cai',still?1:t,s*d)}};
function medidor(){if(st<0||st>=4)return;const tot=bad+good,p=tot?good/tot:.5,L=170;put(x,T.placa,200,96,.9);txt(x,'zoeira '+bad,152,87,18,'#b92f36');txt(x,good+' ajuda',252,87,18,'#1f6d4a');x.fillStyle='#160f30';x.fillRect(200-L/2-2,100,L+4,12);x.fillStyle='#d8432f';x.fillRect(200-L/2,102,L*(1-p),8);x.fillStyle='#3fa06a';x.fillRect(200-L/2+L*(1-p),102,L*p,8);x.fillStyle='#ffc23c';x.fillRect(200-L/2+L*(1-p)-2,98,4,16);x.fillStyle='#160f30';x.fillRect(118,117,164*(1-st/4),3)}
// palco de ponta a ponta, com o fosso da plateia embaixo
let PALCO={z:1,y:0,chao:480};
function palcoLargo(dt){const z=W>500?.87:1,y=W>500?0:Math.max(0,(H-480)*.3),w=W,h=H;PALCO={z,y,chao:y+466*z};XL=200-w/2/z;XR=200+w/2/z;x.fillStyle='#07040f';x.fillRect(0,0,W,H);
 x.save();x.beginPath();x.rect(0,y,W,466*z);x.clip();x.translate(W/2-200*z,y);x.scale(z,z);W=400;H=480;cena();x.save();x.translate(XL,0);W=XR-XL;nevoa();x.restore();medidor();x.restore();W=w;H=h;
 const D=(1-cu)*(W/2-(W>500?58:16));cortina(D,(y+470*z)/486);empurraCortina(D,PALCO.chao-8,z);sanefa(0);tabuas(PALCO.chao-6);
 const g=x.createLinearGradient(0,PALCO.chao+11,0,H);g.addColorStop(0,'#1c1442');g.addColorStop(1,'#07040f');x.fillStyle=g;x.fillRect(0,PALCO.chao+11,W,H);
 PLATEIA.quadro(x,{W,H,t,dt:TURMA.dt,fala:CENA[sc].f,JOG,cur,st,sc,bad,good,cu,PALCO})}

// ——— o teatro aberto atrás dos menus ———
let podio=[];const MIL=['danca','acena','comemora','parado','soco','ombros','palmas','pensa','torce'];
function menu(){if(fundo=='voo')return;const X0=W/2-200,dy=H-480,largo=W>520,rep=(s,y)=>{for(let k=-2;k<=2;k++){if(X0+k*400>W||X0+k*400+400<0)continue;x.save();x.translate(X0+k*400,y);if(k%2){x.translate(400,0);x.scale(-1,1)}put(x,s);x.restore()}};
 x.fillStyle='#1b1650';x.fillRect(0,0,W,H);rep(T.ceu,dy);x.save();x.translate(largo?W*.84:W-74,0);x.rotate(S(1)*.04);cord(0,0,0,largo?96:H*.16);put(x,T.sol,0,(largo?96:H*.16)+24,.8);x.restore();
 pendura(T.nuvem[0],W*.12+S(.4)*8,0,largo?96:H*.2,1,.8);pendura(T.nuvem[1],W*(largo?.63:.42)+S(.3)*8,0,largo?70:H*.13,3,.62);
 rep(T.morro1,dy+206+S(.8)*3);rep(T.morro2,dy+250-S(.9,1)*3);rep(T.rua,dy+(fundo=='titulo'||fundo=='lados'?300:330));
 if(fundo=='titulo'||fundo=='lados'){const n=PL.length,vao=fundo=='lados'?Math.min(112,W*.14):0,pas=Math.min(96,(W-262-vao*2)/(n-1));PL.map((P,i)=>{const f=largo?0:i%2,sx=largo?W*.5+(i-(n-1)/2)*pas+(vao?(i<4?-vao:i>4?vao:-vao-pas*4.5):0):200+(f?[-126,-42,42,126][(i-1)/2]:[-158,-80,0,80,158][i/2]),y=largo?H-34-(i%2)*16:H-(f?30:112),k=largo?1.5:f?1.42:1.28;return{P,i,sx,y,k}}).sort((a,b)=>a.y-b.y).forEach(({P,i,sx,y,k})=>{const v=Math.floor((t+i*1.7)/4.2);x.fillStyle='rgba(12,6,40,.45)';x.beginPath();x.ellipse(sx,y+2,24*k*.8,6,0,0,7);x.fill();boneco(x,sx,y,k,P,{id:'t',t:t+i*.3,pose:MIL[(v*2+i*4)%9],br:S(3,i),vira:sx>W/2+20})})}
 if(fundo=='calmo'){const f=t%15,L=W+240;const Y=H-26;if(f<6.5){const X=-60+f/6.5*L;rato(x,X-150,Y,1.5,0,'corre',t);rato(x,X-60,Y,1.5,2,'corre',t);rato(x,X+20,Y,1.5,1,f>2.6&&f<3.2?'cai':'corre',t)}else if(f>8&&f<14){const X=W+90-(f-8)/6*L;rato(x,X,Y,1.5,1,'corre',t,-1);rato(x,X+110,Y,1.5,0,'martela',t,-1)}}
 if(fundo=='fim')CERIMONIA.cena(x,W,H,TURMA.dt);
 if(!still){x.globalAlpha=.4;for(let n=0;n<3;n++){const w=520,p=(t*[7,-5,6][n]+n*300)%(W+w),X=(p+W+w)%(W+w)-w;x.drawImage(NEV,X,dy+[250,310,370][n],w,150)}x.globalAlpha=1}
 if(fundo=='fim'&&CERIMONIA.abre()<1)cortina(CERIMONIA.abre()*W/2,H/480);
 for(const s of[-1,1]){x.save();x.translate(s<0?0:W,0);x.scale(-s*(largo?.36:.2),H/480);x.transform(1+S(1.2,s)*.02,0,0,1,0,0);put(x,T.cortina,-10,10);x.restore()}
 x.save();x.beginPath();x.rect(0,0,W,56);x.rect(0,H-17,W,17);x.clip();for(let k=-2;k<=2;k++){put(x,T.moldura,X0+k*400,0);if(dy>0){x.save();x.beginPath();x.rect(0,H-17,W,17);x.clip();put(x,T.moldura,X0+k*400,dy);x.restore()}}x.restore();if(fundo=='fim')CERIMONIA.luzes(x)}

$('go').onclick=()=>{const p=JOG[cur];todo=false;$('all').ariaPressed='false';if(p.e!='a'&&p.i>=E[p.e].q.length){p.e='a';p.i=p.s=0}giro={n:1+(Math.random()*6|0),t:0,dur:still?.4:2.1,de:giro.para||0};modo='girando';diz('');mostra()};
$('all').onclick=()=>{todo=!todo;$('all').ariaPressed=String(todo)};
['baixo','pass'].forEach((k,i)=>$('o'+i).onclick=()=>{const p=JOG[cur];p.e=k;p.i=p.s=0;diz('');mostra();if(!falta)modo='fecha'});
$('bad').onclick=()=>{bad++;PLATEIA.toque('zoa')};$('good').onclick=()=>{good++;PLATEIA.toque('ajuda')};$('skip').onclick=()=>{st=st<4?4:Math.max(st,8.8)};
function passo(dt){const p=JOG[cur];
 if(modo=='mapa'&&falta>0&&$('o0').hidden){const e=E[p.e],a=(p.i+1)/e.q.length*e.len;p.s=Math.min(a,p.s+dt*4.4);if(p.s>=a){p.i++;falta--;if(p.i>=e.q.length){if(p.e=='a'){mostra('o0','o1');diz('Bifurcação! Para onde?');return}falta=0}if(!falta)modo='fecha'}}
 else if(modo=='girando'){giro.t+=dt;if(giro.t>=giro.dur){falta=giro.n;modo='mapa';diz('')}}
 else if(modo=='fecha'){cu=Math.min(1,cu+dt*1.5);if(cu>=1){modo='cena';st=-2.3;bad=good=0;pago=false;if(p.p)sc=prox=(prox+1)%3;else{sc=3;p.sorte=cofre.pop()||'Autônomo'}mostra('bad','good','skip');diz('')}}
 else if(modo=='cena'){st+=dt;cu=Math.max(0,Math.min(1,st<8.8?1-(st+2.3)*1.7:(st-8.8)*1.6));if(st>=4&&!pago){pago=true;p.m+=CENA[sc].v;if(sc==3)p.p=p.sorte;hud();mostra('skip');diz('')}if(st>=9.45){modo='volta';cu=1;P0(cur).turnos=(P0(cur).turnos||0)+1;cur=(cur+1)%JOG.length;if(JOG[cur].turnos>=rodadas){modo='menu';mostra();setTimeout(()=>aoFim?.(),0);return}cam=[...iso(...onde(JOG[cur])),1.3];hud()}}
 else if(modo=='volta'){cu-=dt*1.5;if(cu<=0){cu=0;modo='mapa';mostra('go','all');diz('')}}}
function quadro(dt){const d=c.height/H;x.setTransform(d,0,0,d,0,0);x.lineCap=x.lineJoin='round';q=still?0:Math.floor(t*10);TURMA.dt=dt>1?0:dt;TURMA.n++;
 if(modo=='menu'){menu();return}
 if(modo=='cena')palcoLargo(dt);
 else{mapa(dt);nevoa();if(cu>0){const D=(1-cu)*(W/2+20);cortina(D,H/480);empurraCortina(D,H-24,1);x.save();x.translate(0,-60*(1-cu));sanefa(0);x.restore()}}}
const tam=()=>{const p=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const a=w/h;if(a>=.832){H=480;W=Math.max(400,Math.round(480*a))}else{W=400;H=Math.round(400/a)}const cw=Math.round(w*p),ch=Math.round(h*p);if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}};new ResizeObserver(tam).observe(c);tam();
// As peças são pintadas uma vez (abra com #oficina) e guardadas nas folhas folha*.webp + folhas.json.
const P0=i=>JOG[i];
const lista=()=>{const o={};const f=(p,v)=>{if(v&&v.c)o[p]=v;else if(v)for(const k in v)f(p+'/'+k,v[k])};f('M',M);f('T',T);f('K',K);[].forEach((P,i)=>['cab','tro','br','an','pe'].forEach(k=>f('P/'+i+'/'+k,P[k])));return o};
const guarda=(p,s)=>{const k=p.split('/'),r={M,T,K,P:PL}[k[0]];let o=r;for(let i=1;i<k.length-1;i++)o=o[k[i]]||(o[k[i]]=/^\d+$/.test(k[i+1])?[]:{});o[k[k.length-1]]=s};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function pintar(){for(const f of[criarChao,criarMapa,criarBonecos,criarPalco,criarPonte]){await espera(30);f()}}
function empacotar(){const N=2048,o=lista(),k=Object.keys(o).sort((a,b)=>o[b].c.height-o[a].c.height),fs=[],j={};for(const n of k){const c=o[n].c,w=c.width+4,h=c.height+4;let ok;for(const f of fs){for(const r of f.r)if(r.h>=h&&N-r.x>=w&&r.h<h*1.6){ok=[f,r];break}if(!ok&&N-f.y>=h){const r={x:0,y:f.y,h};f.y+=h;f.r.push(r);ok=[f,r]}if(ok)break}
  if(!ok){const f={c:mkc(N,N),y:h,r:[{x:0,y:0,h}]};fs.push(f);ok=[f,f.r[0]]}const[f,r]=ok;f.c.getContext('2d').drawImage(c,r.x+2,r.y+2);const s=o[n];j[n]=[fs.indexOf(f),r.x+2,r.y+2,c.width,c.height,s.x,s.y,s.w,s.h].map(v=>+v.toFixed(2));r.x+=w}
 return{json:j,folhas:fs.map(f=>{const c=mkc(N,f.y);c.getContext('2d').drawImage(f.c,0,0);return c.toDataURL('image/webp',.86)}),chao:[0,1,2,3].map(i=>chao[i].toDataURL('image/webp',.8))}}
async function carregar(){const j=await(await fetch('folhas.json')).json(),n=Math.max(...Object.values(j).map(v=>v[0]))+1;let f=0;const im=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{diz('Abrindo a caixa de papéis… '+Math.round(++f/(n+5)*100)+'%');ok(i)};i.onerror=no;i.src=s}),L=await Promise.all([...[0,1,2,3].map(i=>im('chao'+i+'.webp')),...Array.from({length:n},(_,i)=>im('folha'+i+'.webp'))]);chao=L.slice(0,4);TURMA.img=await im('turma.webp');
 for(const k in j){const[a,sx,sy,sw,sh,X,Y,w,h]=j[k];guarda(k,{c:L[a+4],sx,sy,sw,sh,x:X,y:Y,w,h})}}
async function abrir(){try{await Promise.race([document.fonts.load("20px 'Patrick Hand'",'Ação R$'),espera(2500)])}catch(e){}
 const t0=performance.now();if(location.hash=='#oficina'){await pintar();window.pacote=empacotar()}else{try{await carregar()}catch(e){diz('Não consegui abrir as folhas de desenho. Recarregue a página.');return}}montar();window.MAPA={terra,Z,E,itens,TIPO,iso,F};
 window.jogo={ms:performance.now()-t0,set:o=>{if('sc'in o)sc=o.sc;if('st'in o){st=o.st;modo='cena';cu=0;pago=true}if('bad'in o)bad=o.bad;if('good'in o)good=o.good;if('cur'in o)cur=o.cur;if('t'in o)t=o.t;if('modo'in o)modo=o.modo;if('todo'in o)todo=o.todo;if('pos'in o)Object.assign(JOG[cur],o.pos);if('cu'in o)cu=o.cu;falta=0;quadro(99)},para:0};
 let ult=null;(function loop(n){const dt=ult===null||!n?0:Math.min(.05,(n-ult)/1000);ult=n||null;if(!window.jogo.para){if(document.body.dataset.modo!=modo)document.body.dataset.modo=modo;t+=dt;passo(dt);quadro(dt||.001)}requestAnimationFrame(loop)})();
 Object.assign(window.jogo,{comeca(l,o={}){JOG=l;rodadas=o.rodadas||2;cofreTodo=o.profissoes||['Autônomo'];cofre=[...cofreTodo].sort(()=>Math.random()-.5);prox=2;JOG.forEach(P=>P.p='');aoFim=o.aoFim;JOG.forEach(P=>Object.assign(P,{m:2000,e:'a',i:0,s:0,turnos:0}));cur=0;falta=0;cu=1;sc=2;todo=false;modo='volta';mostra();hud();cam=[...iso(...onde(JOG[0])),1.3];diz('')},fundo(f,l=[]){fundo=f;modo='menu';if(f=='fim')CERIMONIA.comeca(l)},estado:()=>({modo,cur,JOG,falta,todo,giro,st,sc,rodadas,cu}),mini:()=>({chao,GX,GY,GW,GH,pos:JOG.map(P=>{const o=onde(P),a=iso(o[0],o[1],o[2]);return[a[0],a[1],P.col]})}),placar:()=>[...JOG].sort((a,b)=>b.m-a.m),tam});window.dispatchEvent(new Event('teatro-pronto'))}
abrir();
}
