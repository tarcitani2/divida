// Silhueta de borracha dos três ratos do circo: 0 halterofilista, 1 trapezista, 2 palhaço.
// Cada pose só diz ONDE as partes querem estar; molas levam o corpo até lá, com atraso e balanço. Por isso tudo se deforma sozinho.
import{poses}from'./poses.js';
const TIPO=[{hip:11.6,peito:10.8,cab:9,foc:25,braco:2.5,orelha:[6.8,8.2],nariz:2.9},{hip:8.6,peito:6.4,cab:7.6,foc:27,braco:1.7,orelha:[5.4,8.6],nariz:2.4},{hip:11,peito:8,cab:8.6,foc:25,braco:2,orelha:[6.2,7.6],nariz:4.6}];
// [velocidade da mola, amortecimento]: pés e mãos obedecem na hora, cabeça e orelhas chegam depois e passam do ponto
const MOLA={hx:[30,.55],hy:[30,.55],cx:[25,.48],cy:[25,.48],nx:[20,.4],ny:[20,.4],a:[18,.36],b:[34,.6],e:[13,.26],sq:[25,.28],rot:[24,.5],q:[12,.4],w:[14,.6]},DURA=[42,.7];
const E={};let N=0,dt=0,BASE=new DOMMatrix,usados={};
/** o motor chama uma vez por quadro */
export function novoQuadro(d,base){N++;dt=Math.min(.1,d);BASE=base.inverse();usados={}}
export const esquece=()=>{for(const k in E)delete E[k]};
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;

function anima(g,x,y,k,i,pose,t,dir,o){const n=usados[i]=(usados[i]||0)+1,id=i+'/'+n,m=BASE.multiply(g.getTransform()),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;let s=E[id];
 const novo=!s||N-s.n>2;if(novo)s=E[id]={v:{},p:null,vx:0,vy:0,ry:0,px,py,t0:t,pose};if(s.pose!=pose){s.pose=pose;s.t0=t}s.n=N;
 // velocidade real na tela, trazida para o eixo do rato
 let dx=px-s.px,dy=py-s.py;s.px=px;s.py=py;if(Math.hypot(dx,dy)>130||dt<=0)dx=dy=0;const h=Math.max(dt,1/120),r=Math.atan2(m.b,m.a),esp=Math.sign(m.a*m.d-m.b*m.c)||1,c=Math.cos(-r),z=Math.sin(-r),ux=(dx*c-dy*z)/h/k*dir,uy=(dx*z+dy*c)/h/k*esp,f=1-Math.exp(-dt*22),ant=s.vy;s.vx+=(ux-s.vx)*f;s.vy+=(uy-s.vy)*f;
 const q=(poses[pose]||poses.parado)(t,Math.max(0,t-s.t0),o,i);
 q.cx-=lim(s.vx*.013,-5,5);q.nx-=lim(s.vx*.024,-9,9);q.cy-=lim(s.vy*.008,-4,4);q.ny-=lim(s.vy*.016,-8,8);q.e-=lim(s.vx*.0035+s.vy*.003,-1.1,1.1);
 if(novo||!s.p){s.p={...q}}else{const passos=Math.max(1,Math.ceil(dt/.006)),e=dt/passos;if(ant>60&&s.vy<ant)s.v.sq=(s.v.sq||0)-Math.min(9,(ant-s.vy)*.02);
  for(const K in q){const[w,d]=MOLA[K]||DURA;let P=s.p[K],V=s.v[K]||0;for(let j=0;j<passos;j++){V+=(w*w*(q[K]-P)-2*d*w*V)*e;P+=V*e}s.p[K]=P;s.v[K]=V}}
 return s}

// peças da silhueta: círculos e trechos afinados somados num caminho só
const circ=(p,x,y,r)=>{p.moveTo(x+r,y);p.arc(x,y,Math.max(.1,r),0,7)};
const pol=(p,L)=>{let A=0;L.forEach((a,i)=>{const b=L[(i+1)%L.length];A+=a[0]*b[1]-b[0]*a[1]});if(A<0)L=[...L].reverse();L.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));p.closePath()};
const trecho=(p,a,b,r0,r1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;pol(p,[[a[0]+nx*r0,a[1]+ny*r0],[b[0]+nx*r1,b[1]+ny*r1],[b[0]-nx*r1,b[1]-ny*r1],[a[0]-nx*r0,a[1]-ny*r0]])};
function tubo(p,P,R,v,n=5){const at=i=>P[lim(i,0,P.length-1)],ar=i=>R[lim(i,0,R.length-1)],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let u=null,ur=0;
 for(let i=0;i<P.length-1;i++)for(let j=i?1:0;j<=n;j++){const t=j/n,q=[0,1].map(e=>cr(at(i-1)[e],at(i)[e],at(i+1)[e],at(i+2)[e],t)),r=Math.max(.2,mix(ar(i),ar(i+1),t*t*(3-2*t))+v);circ(p,q[0],q[1],r);if(u)trecho(p,u,q,ur,r);u=q;ur=r}return u}
const dobra=(a,b,lado,comp)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,f=Math.sqrt(Math.max(0,comp*comp-l*l))*.5;return[(a[0]+b[0])/2-(b[1]-a[1])/l*f*lado,(a[1]+b[1])/2+(b[0]-a[0])/l*f*lado]};

function figura(s,i,v,t,o){const T=TIPO[i],p=s.p,c=new Path2D,H=[p.hx,p.hy],C=[p.cx,p.cy],D=[p.nx,p.ny],go=o.gordo||0,inc=T.hip*go*4,pub=i==1;
 H[1]-=inc;C[1]-=inc*1.45;D[1]-=inc*1.72;const rH=T.hip+inc,M=[[p.m1x,p.m1y],[p.m2x,p.m2y]],F=[[p.f1x,p.f1y,p.f1r],[p.f2x,p.f2y,p.f2r]];
 if(inc>3){const w=Math.min(1,inc/12);M[0]=[mix(M[0][0],rH+7,w),mix(M[0][1],H[1]-rH*.5+Math.sin(t*19)*4,w)];M[1]=[mix(M[1][0],-rH-7,w),mix(M[1][1],H[1]-rH*.5-Math.sin(t*19)*4,w)];F[0][0]=mix(F[0][0],rH*.42,w);F[1][0]=mix(F[1][0],-rH*.42,w)}
 // rabo: onda que corre até a ponta e é arrastada pela velocidade
 const L=[],n=9;for(let j=0;j<=n;j++){const k=j/n,a=k**1.5;L.push([H[0]-rH*.72-k*31-lim(s.vx*.07,-22,22)*a,H[1]+rH*.35-k*p.q*22+Math.sin(t*7-k*5.4+i)*p.w*a*9-lim(s.vy*.06,-20,20)*a+k*k*5])}tubo(c,L,L.map((_,j)=>2.5-j/n*1.5),v,2);
 // pernas e pés
 for(const[x,y,r]of F){const q=[H[0]+(x-H[0])*.32,H[1]+rH*.45];tubo(c,[q,dobra(q,[x-1,y-2.4],-1,17),[x-1,y-2.4]],[4.2,2.6,2],v,4);const a=[x-2.6*Math.cos(r),y-1.9-2.6*Math.sin(r)],b=[x+7.4*Math.cos(r),y-1.7+7.4*Math.sin(r)];tubo(c,[a,b],[2.1,1.7],v,2)}
 // tronco inteiro numa coluna só: quadril, peito, cabeça
 const cb=[Math.cos(p.a),Math.sin(p.a)];tubo(c,[H,C,D],[rH,T.peito+inc*.12,T.cab],v,7);
 const foc=T.foc,cv=lim(-(s.v.a||0)*.35-s.vy*.012,-6,6),X=(l,h)=>[D[0]+cb[0]*l-cb[1]*h,D[1]+cb[1]*l+cb[0]*h],pt=X(foc,1.5+cv),mei=X(foc*.52,-.6+cv*.3);
 tubo(c,[X(0,0),mei,pt],[T.cab*.96,5,2.3],v,6);circ(c,...X(foc+.8,.6+cv),T.nariz+v);
 // queixo e dentes
 const bo=lim(p.b,0,1.3),ja=p.a+.12+bo*.75,jl=foc*(.62+bo*.06),jp=[D[0]+Math.cos(ja)*jl-cb[1]*3,D[1]+Math.sin(ja)*jl+cb[0]*3];tubo(c,[X(1,3),[(D[0]+jp[0])/2-cb[1]*2,(D[1]+jp[1])/2+cb[0]*3],jp],[T.cab*.62,3.2,1.6],v,4);
 for(const l of[foc-4.5,foc-8])pol(c,[X(l-1.5-v*.5,2),X(l+1.5+v*.5,2),X(l+1.1+v*.5,6.4+v*.6+cv*.6),X(l-1.1-v*.5,6.4+v*.6+cv*.6)]);
 if(!v)for(const h of[-.5,.55])tubo(c,[X(foc-3,1),X(foc-9,5+h*9),X(foc-14,4+h*16+cv)],[.5,.45,.3],0,4);
 // orelhas balançam atrasadas
 for(const[ox,ang,z]of[[-5.2,-.5,1],[1.2,.05,.92]]){const a=p.a*.6+p.e*(ox<0?1:.8)+ang-Math.PI/2,b=X(ox,-T.cab*.62),l=T.orelha[1]*z,e=[b[0]+Math.cos(a)*l,b[1]+Math.sin(a)*l],f=[b[0]+Math.cos(a+p.e*.25)*l*1.75,b[1]+Math.sin(a+p.e*.25)*l*1.75];tubo(c,[b,e,f],[2.8,T.orelha[0]*z*.86,T.orelha[0]*z*.5],v,5)}
 if(i==2){const a=p.a*.6+p.e*.55-Math.PI/2-.12,b=X(-1,-T.cab*.8),h=17,q=[b[0]+Math.cos(a)*h,b[1]+Math.sin(a)*h],o2=p.e*5,nx=-Math.sin(a),ny=Math.cos(a);pol(c,[[b[0]-nx*(6.4+v),b[1]-ny*(6.4+v)],[q[0]+nx*o2-nx*v*.6,q[1]+ny*o2-ny*v*.6-v*.6],[q[0]+nx*o2+nx*v*.6,q[1]+ny*o2+ny*v*.6-v*.6],[b[0]+nx*(6.4+v),b[1]+ny*(6.4+v)]]);circ(c,q[0]+nx*o2,q[1]+ny*o2,3.3+v)}
 if(pub){const b=X(-1,-T.cab*.95);for(const z of[-1,1])pol(c,[[b[0],b[1]+1],[b[0]+z*(8+v),b[1]-6-v*.7+p.e*z*3],[b[0]+z*(8.6+v),b[1]+2.4+v*.6+p.e*z*3]]);
  // tutu abre com a queda e com o giro
  const m=[(H[0]*1.4+C[0]*.6)/2,(H[1]*1.4+C[1]*.6)/2],ab=13+lim(s.vy*.03,-3,7)+inc,ca=7-lim(s.vy*.035,-4,9),S=[];S.push([m[0]-5-v,m[1]-4-v*.5]);S.push([m[0]+5+v,m[1]-4-v*.5]);for(let j=0;j<=8;j++){const k=j/8;S.push([m[0]+(ab+v)*(1-2*k)-lim(s.vx*.02,-5,5),m[1]+ca+(j%2?4.4:0)+v+Math.sin(t*9+j)*.8])}pol(c,S)}
 // braços de borracha: esticam o quanto precisar
 M.forEach((m,j)=>{const z=j?-1:1,q=[C[0]+z*T.peito*.42+(inc>3?z*inc*.4:0),C[1]+1+(inc>3?inc*.3:0)],l=Math.hypot(m[0]-q[0],m[1]-q[1])||1,d=dobra(q,m,m[1]<q[1]?-z:z,19),w=T.braco*lim(17/l,.72,1.15);tubo(c,[q,d,m],[w*1.35,w,w*.85],v,5);const a=Math.atan2(m[1]-d[1],m[0]-d[0]);circ(c,m[0],m[1],2.5+v);for(const f of[-.75,0,.75])tubo(c,[m,[m[0]+Math.cos(a+f)*4.8,m[1]+Math.sin(a+f)*4.8]],[1.2,.95],v,1)});
 if(o.marreta&&s.p){const m=M[0],a=Math.atan2(m[1]-C[1],m[0]-C[0]),u=[Math.cos(a),Math.sin(a)],w=[-u[1],u[0]],P=(l,h)=>[m[0]+u[0]*l+w[0]*h,m[1]+u[1]*l+w[1]*h];pol(c,[P(-6,-1.4-v),P(18,-1.4-v),P(18,1.4+v),P(-6,1.4+v)]);pol(c,[P(15-v,-9-v),P(25+v,-9-v),P(25+v,9+v),P(15-v,9+v)])}
 return c}

/** duas passadas: primeiro o vão (cor de fundo), depois a figura; assim um rato na frente do outro não vira mancha */
export function rato(g,x,y,k,i,pose,t,dir=1,cor='#fff',fundo='#000',o={}){const s=anima(g,x,y,k,i,pose,t,dir,o),p=s.p,ar=pose=='voa'||pose=='pula';
 g.save();g.translate(x,y);g.scale(k*dir,k);g.translate(0,-14);g.rotate(p.rot);g.translate(0,14);
 const sy=lim(p.sq,.13,1.9),sx=Math.pow(sy,-.52),v=Math.hypot(s.vx,s.vy),e=1+Math.min(ar?.55:.16,v*(ar?.0011:.0005)),a=Math.atan2(s.vy,s.vx);
 if(ar)g.translate(0,-25);g.rotate(a);g.scale(e,1/Math.sqrt(e));g.rotate(-a);g.scale(sx,sy);if(ar)g.translate(0,25);
 for(const[c,w]of[[fundo,2.2],[cor,0]]){g.fillStyle=c;g.fill(figura(s,i,w,t,o))}g.restore();
 if(pose=='tonto'||pose=='amassa'){g.save();g.translate(x,y-(pose=='tonto'?62:30)*k);g.scale(k,k);g.fillStyle=cor;for(let n=0;n<4;n++){const b=t*5+n*1.57,X=Math.cos(b)*17,Y=Math.sin(b)*4.5,z=4.4+Math.sin(b);g.beginPath();for(let q=0;q<8;q++){const r=q%2?z*.38:z,w=q*.785+t*3;g.lineTo(X+Math.cos(w)*r,Y+Math.sin(w)*r)}g.closePath();g.fill()}g.restore()}}
