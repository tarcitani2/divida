// SZ Boys: recortes das fichas (turma.webp). Uma coluna por pessoa; linhas 0-3 = mão no bolso, 4-7 = sem braço (o braço é desenhado aqui)
const TURMA={img:null,w:194,a:460,cara:{sorriso:0,dentes:1,riso:1,oh:2,triste:3}};
PL.length=0;[["Gustavo", "#6f86b8", 172, 79, 64, [[50.1, 142.4], [133.7, 152.7]], "#43405b", "#df9c75"], ["Juninho", "#de3444", 181, 72, 61, [[41.3, 162.6], [125.3, 165.1]], "#c02837", "#de9061"], ["Lucas", "#5f8a78", 173, 76, 61, [[42.1, 163.8], [131.8, 165.1]], "#44454f", "#dd9167"], ["Vitor", "#e09a2c", 190, 74, 67, [[52.2, 163.9], [135.0, 170.4]], "#363362", "#dfa078"], ["Matheus", "#2f8a78", 167, 82, 68, [[51.9, 153.3], [139.3, 157.2]], "#284a56", "#df9c71"], ["Suzu", "#d79a5a", 171, 80, 66, [[50.3, 161.2], [133.6, 161.2]], "#cd966c", "#df9d72"], ["Baiano", "#efe0d2", 170, 76, 63, [[43.1, 168.3], [124.2, 169.6]], "#e3cbbd", "#dd8353"], ["Stone", "#a184c4", 159, 77, 68, [[48.8, 155.5], [125.9, 156.8]], "#846e92", "#df9f77"], ["Chinês", "#4a62c0", 166, 82, 70, [[52.6, 156.4], [137.6, 161.6]], "#c0b0af", "#df9d74"]].forEach(([n,col,w,cx,corte,S,manga,pele])=>PL.push({n,p:'',col,w,cx,corte,S,manga,pele,leg:50,th:40,hr:[16,12.4]}));
// manga de cada um: [até onde cobre (1 = cotovelo, 2 = punho), largura, cor da barra]
[[.95,8.6],[.95,8.6,'#e3d2b0'],[2,8.4],[.95,8.6],[.95,8.8,'#dfcb9d'],[1.55,9.2,'#b57a4c'],[.95,8.8],[2,8.4,'#ded9d6'],[2,9.4,'#2e2f58']].forEach((m,i)=>PL[i].mg=m);
criarBonecos=()=>{};
// POSES: ombro e cotovelo de cada lado (0 = para baixo, positivo = para fora), mão, cara e balanço. t em segundos
const o2=(t,f,p=0)=>Math.sin(t*f+p);
const POSE={
 parado:t=>({bra:[.2+o2(t,2)*.03,.2-o2(t,2)*.03],cot:[-.25,-.25]}),
 acena:t=>({bra:[.2,1.35],cot:[-.25,1.35+o2(t,9)*.35],mao:['punho','aberta'],boca:'riso',tomba:o2(t,4)*.03}),
 comemora:t=>({bra:[2.45+o2(t,9)*.15,2.45-o2(t,9)*.15],cot:[.35,.35],mao:['punho','punho'],boca:'riso',tomba:o2(t,9)*.05,pulo:Math.abs(o2(t,9))*7}),
 soco:t=>({bra:[2.35+Math.max(0,o2(t,9))*.35,.7],cot:[.25,-1.2],mao:['punho','punho'],boca:'riso',tomba:.05,pulo:Math.max(0,o2(t,9))*5}),
 danca:t=>({bra:[1.3+o2(t,7)*.5,1.3-o2(t,7)*.5],cot:[1.4*(o2(t,7)>0?1:-1),1.4*(o2(t,7)>0?-1:1)],mao:['aberta','aberta'],boca:'riso',tomba:o2(t,7)*.1}),
 desespero:t=>({bra:[2.35,2.35],cot:[1.25,1.25],mao:['aberta','aberta'],boca:'oh',tomba:o2(t,15)*.02}),
 raiva:t=>({bra:[.75,.75],cot:[-1.1,-1.1],mao:['punho','punho'],boca:'triste',tomba:o2(t,24)*.015}),
 ombros:t=>({bra:[.55+o2(t,3)*.05,.55+o2(t,3)*.05],cot:[1.15,1.15],mao:['aberta','aberta'],boca:'sorriso',tomba:.04}),
 murcho:t=>({bra:[.02,.02],cot:[-.1,-.1],mao:['aberta','aberta'],boca:'triste',tomba:.09+o2(t,1.6)*.02}),
 aponta:t=>({bra:[.2,1.35+o2(t,6)*.05],cot:[-.3,.12],mao:['punho','aponta'],boca:'oh'}),
 zoa:t=>({bra:[-.35,1.45+o2(t,8)*.1],cot:[-1.5,.1],mao:['aberta','aponta'],boca:'riso',tomba:o2(t,10)*.05}),
 palmas:t=>({bra:[-.15,-.15],cot:[-1.35-o2(t,14)*.22,-1.35-o2(t,14)*.22],mao:['aberta','aberta'],boca:'riso',frente:1}),
 torce:t=>({bra:[2.3+o2(t,8)*.35,.3],cot:[.3,-1.6],mao:['punho','punho'],boca:'riso',tomba:o2(t,8)*.04}),
 raspa:t=>({bra:[.25,1.2+o2(t,14)*.08],cot:[-.3,.25+o2(t,14)*.12],mao:['punho','punho'],boca:'sorriso',tomba:.05}),
 dirige:t=>({bra:[-.6,.75],cot:[-.75+o2(t,5)*.05,.35+o2(t,5)*.05],mao:['punho','punho'],boca:'sorriso'}),
 cima:t=>({bra:[2.55+o2(t,6)*.05,.7],cot:[.15,-1.2],mao:['aponta','punho'],boca:'oh'}),
 pensa:t=>({bra:[1.5,.75],cot:[2.4+o2(t,3)*.08,-1.25],mao:['punho','punho'],boca:'sorriso',tomba:-.03+o2(t,2)*.02}),
 caido:t=>({bra:[1.9,.1],cot:[.5,-.1],mao:['aberta','aberta'],boca:'oh',deita:1})};
const LILAS='#cdbff0',TINTA='#160f30';
function mao(g,x,y,v,tipo,c,s,aro){g.save();g.translate(x,y);g.rotate(-v);g.scale(s*1.22,1.22);const esc=shade(c,-.28);
 const dedo=(x0,y0,x1,y1,w=2.1)=>{for(const[l,k]of aro?[[w+3.6,LILAS]]:[[w+1.9,TINTA],[w,c]]){g.lineWidth=l;g.strokeStyle=k;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}};
 const palma=(a,b,cy)=>{g.beginPath();if(aro){g.ellipse(0,cy,a+1.5,b+1.5,0,0,7);g.fillStyle=LILAS;g.fill();return}g.ellipse(0,cy,a,b,0,0,7);g.fillStyle=c;g.fill();g.lineWidth=1.1;g.strokeStyle=TINTA;g.stroke()};
 if(tipo=='aberta'){for(const[a,l]of[[-.42,7.4],[-.13,8.6],[.15,8.4],[.44,7]])dedo(Math.sin(a)*2.4,2.6,Math.sin(a)*l,1.4+Math.cos(a)*l);dedo(-2,1.2,-5.6,3.4,2.2);palma(3.3,3.4,1.8);if(!aro){g.fillStyle=c;g.beginPath();g.ellipse(0,2.6,2.5,2.9,0,0,7);g.fill()}}
 else if(tipo=='aponta'){dedo(1.2,2,1.6,10.2,2.4);palma(3.6,3.5,2);if(!aro){g.strokeStyle=esc;g.lineWidth=.8;for(const k of[-1.6,0]){g.beginPath();g.moveTo(k,3);g.lineTo(k+.2,5);g.stroke()}}dedo(-1.4,1.4,1.6,3,1.7)}
 else{palma(3.7,3.8,2);if(!aro){g.strokeStyle=esc;g.lineWidth=.8;for(const k of[-1.7,0,1.7]){g.beginPath();g.moveTo(k,3.4);g.lineTo(k+.1,5.3);g.stroke()}}dedo(-2.2,1.6,1,2.6,1.7)}g.restore()}
function braco(g,P,j,o,fase){const s=j?1:-1,A=TURMA.a,u=121/A,X=(P.S[j][0]-P.cx)*u,Y=(P.S[j][1]-A)*u,B=o.bra||[.2,.2],E=o.cot||[-.25,-.25],a=B[j],v=a+E[j],U=16.5,F=14,e=[X+s*Math.sin(a)*U,Y+Math.cos(a)*U],m=[e[0]+s*Math.sin(v)*F,e[1]+Math.cos(v)*F],[ate,lw,barra]=P.mg,pw=5.7;
 const L=(p,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.stroke()},mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
 const fim=ate<=1?mix([X,Y],e,ate):mix(e,m,Math.min(.86,ate-1)),mg=ate<=1?[[X,Y],fim]:[[X,Y],e,fim];
 if(fase=='aro'){L([[X,Y],e,m],pw+4.6,LILAS);L(mg,lw+4.6,LILAS);mao(g,m[0],m[1],s*v,o.mao?.[j]||'punho',P.pele,s,1);return}
 const sx=-.9,sy=.9,cel=(p,w,c)=>{L(p,w+2.9,TINTA);L(p,w,shade(c,-.26));L(p.map(q=>[q[0]-.7,q[1]-.7]),w-1.8,c)};
 cel([[X,Y],e,m],pw,P.pele);mao(g,m[0],m[1],s*v,o.mao?.[j]||'punho',P.pele,s);
 g.lineCap='butt';const p0=mg[mg.length-2],d=Math.atan2(fim[1]-p0[1],fim[0]-p0[0]),alem=k=>[fim[0]+Math.cos(d)*k,fim[1]+Math.sin(d)*k];g.lineCap='round';
 // manga: ponta reta com contorno
 const reta=[...mg.slice(0,-1),alem(-lw*.42)];L(reta,lw+2.9,TINTA);g.lineCap='butt';L([alem(-lw*.5),alem(1.45)],lw+2.9,TINTA);g.lineCap='round';L(reta,lw,shade(P.manga,-.3));L(reta.map(q=>[q[0]-.8,q[1]-.8]),lw-2.2,P.manga);g.lineCap='butt';L([alem(-lw*.5),fim],lw,shade(P.manga,-.3));L([alem(-lw*.5),fim].map(q=>[q[0]-.8,q[1]-.8]),lw-2.2,P.manga);
 if(barra){L([alem(-3.4),alem(.2)],lw+2.9,TINTA);L([alem(-2.6),fim],lw,barra)}else L([alem(-1.9),alem(-1.3)],lw-1.4,shade(P.manga,-.42));
 g.lineCap='round';if(ate>1){g.strokeStyle=TINTA;g.lineWidth=.9;const n=[Math.cos(a+E[j]/2)*s,-Math.sin(a+E[j]/2)];g.beginPath();g.moveTo(e[0]-n[0]*3.4,e[1]-n[1]*3.4);g.lineTo(e[0]-n[0]*.4,e[1]-n[1]*.4+.6);g.stroke()}}
// MOLAS (docs/animacao/principio.md): a pose diz o alvo; braço, tronco e altura chegam depois e passam do ponto
TURMA.dt=0;TURMA.n=0;const CORPO={},FORCA={b0:[21,.42],b1:[21,.42],c0:[24,.4],c1:[24,.4],tomba:[17,.4],curva:[14,.3],sq:[21,.26],pulo:[60,.9]};
function molas(id,x,y,k,q,pose){let s=CORPO[id];const dt=TURMA.dt;if(!s||TURMA.n-s.n>3)s=CORPO[id]={p:{...q},v:{},x,y,vx:0,vy:0,pose};if(s.pose!=pose){s.pose=pose;s.v.sq=(s.v.sq||0)-3.4}
 if(TURMA.n!=s.n&&dt>0){s.n=TURMA.n;let dx=x-s.x,dy=y-s.y;s.x=x;s.y=y;if(Math.hypot(dx,dy)>60*k)dx=dy=0;const f=1-Math.exp(-dt*18),ant=s.vy;s.vx+=(dx/dt/k-s.vx)*f;s.vy+=(dy/dt/k-s.vy)*f;q.curva-=Math.max(-9,Math.min(9,s.vx*.09));if(ant>30&&s.vy<ant*.4)s.v.sq=(s.v.sq||0)-Math.min(4,ant*.02);
  const m=Math.ceil(dt/.006),e=dt/m;for(const K in q){const[w,d]=FORCA[K];let P=s.p[K],V=s.v[K]||0;for(let j=0;j<m;j++){V+=(w*w*(q[K]-P)-2*d*w*V)*e;P+=V*e}s.p[K]=P;s.v[K]=V}}s.n=TURMA.n;return s.p}
boneco=function(g,x,y,k,P,o={}){if(!TURMA.img)return;if(o.pose)o={...o,...POSE[o.pose](o.t||0),...(o.cara?{boca:o.cara}:{})};
 const i=PL.indexOf(P),A=TURMA.a,u=121/A,livre=o.bra&&!o.bolso,X=i*TURMA.w+2,Y=((TURMA.cara[o.boca||'sorriso']||0)+(livre?4:0))*(A+4)+2,ps=o.passo||0,hip=Math.round(A*(1-50/121)),joe=Math.round(A*.8),B=o.bra||[.2,.2],E=o.cot||[-.25,-.25],
  m=molas(i+(o.id||(k>1.7?'a':k>1?'p':'m')),x,y,k,{b0:B[0],b1:B[1],c0:E[0],c1:E[1],tomba:(o.tomba||0)*.7,curva:(o.tomba||0)*34+Math.sin(ps)*3,sq:1+(o.br||0)*.012,pulo:o.pulo||0},o.pose||'');
 o={...o,bra:[m.b0,m.b1],cot:[m.c0,m.c1]};const sq=Math.max(.72,Math.min(1.25,m.sq)),cv=Math.max(-11,Math.min(11,m.curva)),desvio=h=>{const z=Math.min(1,Math.max(0,h)/86);return cv*z*z};
 // o corpo é cortado em fatias que escorregam: o tronco curva, a cabeça vai inteira e o rosto não entorta
 const parte=(x0,x1,y0,y1,dy=0)=>{const pesc=Math.round(A*.29),n=k<1?5:12;if(y0<pesc){const f=Math.min(y1,pesc);g.drawImage(TURMA.img,X+x0,Y+y0,x1-x0,f-y0,(x0-P.cx)*u+desvio(86),(y0-A)*u+dy,(x1-x0)*u,(f-y0)*u);y0=f}if(y1<=y0)return;if(Math.abs(cv)<.25){g.drawImage(TURMA.img,X+x0,Y+y0,x1-x0,y1-y0,(x0-P.cx)*u,(y0-A)*u+dy,(x1-x0)*u,(y1-y0)*u);return}
  const p=Math.max(6,Math.ceil((y1-y0)/(n*2)));for(let yy=y0;yy<y1;yy+=p){const h=Math.min(p,y1-yy);g.drawImage(TURMA.img,X+x0,Y+yy,x1-x0,Math.min(h+1.5,y1-yy+.5),(x0-P.cx)*u+desvio((A-yy-h/2)*u),(yy-A)*u+dy,(x1-x0)*u,Math.min(h+1.5,y1-yy+.5)*u)}};
 g.save();g.lineCap=g.lineJoin='round';g.translate(x,y-m.pulo*k);if(o.deita){g.translate(-50*k,-9*k);g.rotate(1.5)}g.rotate((o.rot||0)+m.tomba+Math.sin(ps)*.05);g.scale(k*(o.vira?-1:1)*Math.pow(sq,-.5),k*sq);if(o.senta)g.translate(0,50);
 const com=(j,f)=>{g.save();g.translate(desvio((A-P.S[j][1])*u),0);braco(g,P,j,o,f);g.restore()};
 if(livre){com(0,'aro');com(1,'aro');if(!o.frente)com(1)}
 if(o.senta)parte(0,P.w,0,hip);else if(ps){const s=Math.sin(ps);parte(0,P.corte,joe,A,-Math.max(0,s)*5);parte(P.corte,P.w,joe,A,-Math.max(0,-s)*5);parte(0,P.w,0,joe+1)}else parte(0,P.w,0,A);
 if(livre){if(o.frente)com(1);com(0)}g.restore()};
// cada pessoa reage do seu jeito: comemoração, desgosto e torcida
const JEITO=PL.map((_,i)=>({festa:['comemora','soco','danca'][i%3],ruim:['murcho','desespero','raiva'][(i+(i/3|0))%3],plateia:['palmas','torce'][i%2],zoeira:['zoa','aponta','danca'][(i+1)%3]}));
