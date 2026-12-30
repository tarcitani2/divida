import{el,ajusta,mola,papel,reais}from'./base.js';
// VARAL: a turma inteira pendurada na ordem da vez. Serve de 2 a 12. Cara e tamanho contam o que aconteceu.
const CARA={sorriso:0,riso:1,oh:2,triste:3};
export function criarVaral(raiz){const c=el('canvas','varal',raiz),M=new Map;c.setAttribute('role','img');
 return{pinta(e,dt,t,u){const a=ajusta(c);if(!a)return;const{g,w,h}=a,n=e.JOG.length,larga=w/u,passo=Math.min(larga>1500?142:112,(larga-250)/n),A=TURMA.a,lider=[...e.JOG].sort((a,b)=>b.m-a.m)[0],empate=e.JOG.filter(P=>P.m==lider.m).length>1;g.scale(u,u);
  const meio=larga/2,L=passo*(n-1),y0=14,corda=x=>y0+20*(1-((x-meio)/(meio))**2)+Math.sin(t*1.3+x*.01)*1.4;
  for(const[lw,co]of[[7,'#160f30'],[3.6,'#e9dcc0']]){g.lineWidth=lw;g.strokeStyle=co;g.beginPath();for(let x=-10;x<=larga+10;x+=24)g.lineTo(x,corda(x));g.stroke()}
  g.lineWidth=1;g.strokeStyle='#8a7350';g.setLineDash([4,5]);g.beginPath();for(let x=-10;x<=larga+10;x+=24)g.lineTo(x,corda(x));g.stroke();g.setLineDash([]);
  e.JOG.map((P,i)=>[P,i]).sort((a,b)=>(a[1]==e.cur)-(b[1]==e.cur)).forEach(([P,i])=>{let s=M.get(P);if(!s)M.set(P,s={x:mola(9,.6),g:mola(8,.16),k:mola(15,.36),n:mola(10,.9),y:mola(12,.4),m:P.m,ev:-9,d:0});
   if(P.m!=s.m){s.d=P.m-s.m;s.ev=t;s.m=P.m;s.k.empurra(s.d>0?3.5:-3.5);s.g.empurra(s.d>0?2.5:-4)}const on=i==e.cur,dv=t-s.ev,X=s.x(meio-L/2+i*passo,dt),ro=s.g(Math.sin(t*1.1+i*1.9)*.035,dt)+(dv<1.2&&s.d<0?Math.sin(t*46)*.05*(1.2-dv):0),k=s.k(on?1.22:.94,dt)*Math.min(1,passo/88),dy=s.y(on?9:0,dt),v=s.n(P.m,dt);
   const cara=dv<3?(s.d>0?1:3):on&&e.modo=='girando'?2:0,sw=TURMA.w-4,sh=A*.302,cw=94,ch=cw*sh/sw,cy=corda(X);g.save();g.translate(X,cy);g.rotate(ro);
   g.strokeStyle='#160f30';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,8+dy);g.stroke();g.translate(0,dy);g.scale(k,k);
   g.drawImage(TURMA.img,e.idx(P)*TURMA.w+2,cara*(A+4)+2,sw,sh,-cw*(P.cx+9)/sw,2,cw,ch);
   // etiqueta por cima do pescoço, com nome e dinheiro
   const lw=Math.min(100,passo/k-7),ty=ch+3,et=new Path2D;et.moveTo(-lw/2,ty+4);et.lineTo(-lw/2+5,ty-3);et.lineTo(lw/2-5,ty-3);et.lineTo(lw/2,ty+4);et.lineTo(lw/2-1,ty+37);et.lineTo(-lw/2+1,ty+37);et.closePath();papel(g,et,on?'#ffe08a':'#f3ecff',2);g.fillStyle=P.col;g.fillRect(-lw/2+3,ty+31,lw-6,4);
   g.fillStyle='#1c1440';g.textAlign='center';g.textBaseline='middle';g.font="15px 'Patrick Hand'";g.fillText(P.n,0,ty+7,lw-8);g.font="17px 'Patrick Hand'";g.fillStyle=dv<3?(s.d>0?'#1f6d4a':'#b92f36'):P.m<0?'#b92f36':'#1c1440';g.fillText(lw<64?(v/1000).toFixed(1).replace('.',',')+'k':reais(v),0,ty+22,lw-8);
   g.fillStyle='#e9b86a';g.strokeStyle='#160f30';g.lineWidth=2;g.beginPath();g.roundRect(-4,-7,8,18,2);g.fill();g.stroke();
   if(P==lider&&!empate){const q=new Path2D;q.moveTo(-15,12);q.lineTo(-19,-5);q.lineTo(-8,3);q.lineTo(0,-9);q.lineTo(8,3);q.lineTo(19,-5);q.lineTo(15,12);q.closePath();g.save();g.translate(6,4);g.rotate(.12);papel(g,q,'#ffc23c',1.8);g.restore()}
   if(dv<2.2){const f=dv/2.2;g.globalAlpha=Math.min(1,(1-f)*3);g.font="24px 'Patrick Hand'";g.lineWidth=6;g.strokeStyle='#160f30';const T=(s.d>0?'+':'−')+Math.abs(s.d).toLocaleString('pt-BR'),Y=ty+56+f*16;g.strokeText(T,0,Y);g.fillStyle=s.d>0?'#7be0a0':'#ff8a8a';g.fillText(T,0,Y)}g.restore()});
  c.setAttribute('aria-label',e.JOG.map(P=>P.n+' '+reais(P.m)).join(', '))}}}
