// SZ Boys: recortes das fichas (turma.webp). Uma coluna por pessoa; linhas 0-3 = mão no bolso, 4-7 = sem braço (o braço é desenhado aqui)
const TURMA={img:null,w:@W,a:@A,cara:{sorriso:0,dentes:1,riso:1,oh:2,triste:3}};
PL.length=0;@LISTA.forEach(([n,col,w,cx,corte,S,manga,pele])=>PL.push({n,p:'',col,w,cx,corte,S,manga,pele,leg:50,th:40,hr:[16,12.4]}));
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
boneco=function(g,x,y,k,P,o={}){if(!TURMA.img)return;if(o.pose)o={...o,...POSE[o.pose](o.t||0),...(o.cara?{boca:o.cara}:{})};
 const i=PL.indexOf(P),A=TURMA.a,u=121/A,livre=o.bra&&!o.bolso,X=i*TURMA.w+2,Y=((TURMA.cara[o.boca||'sorriso']||0)+(livre?4:0))*(A+4)+2,ps=o.passo||0,hip=Math.round(A*(1-50/121)),joe=Math.round(A*.8);
 const parte=(x0,x1,y0,y1,dy=0)=>g.drawImage(TURMA.img,X+x0,Y+y0,x1-x0,y1-y0,(x0-P.cx)*u,(y0-A)*u+dy,(x1-x0)*u,(y1-y0)*u);
 g.save();g.lineCap=g.lineJoin='round';g.translate(x,y-(o.pulo||0)*k);if(o.deita){g.translate(-50*k,-9*k);g.rotate(1.5)}g.rotate((o.rot||0)+(o.tomba||0)*.7+Math.sin(ps)*.07);g.scale(k*(o.vira?-1:1),k*(1+(o.br||0)*.006));if(o.senta)g.translate(0,50);
 if(livre){braco(g,P,0,o,'aro');braco(g,P,1,o,'aro');if(!o.frente)braco(g,P,1,o)}
 if(o.senta)parte(0,P.w,0,hip);else if(ps){const s=Math.sin(ps);parte(0,P.corte,joe,A,-Math.max(0,s)*5);parte(P.corte,P.w,joe,A,-Math.max(0,-s)*5);parte(0,P.w,0,joe+1)}else parte(0,P.w,0,A);
 if(livre){if(o.frente)braco(g,P,1,o);braco(g,P,0,o)}g.restore()};

// cada pessoa reage do seu jeito: comemoração, desgosto e torcida
const JEITO=PL.map((_,i)=>({festa:['comemora','soco','danca'][i%3],ruim:['murcho','desespero','raiva'][(i+(i/3|0))%3],plateia:['palmas','torce'][i%2],zoeira:['zoa','aponta','danca'][(i+1)%3]}));
