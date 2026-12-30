const RATO=['#8f8f9e','#cfc2ae','#a58552'];
// Peças próprias do estilo noturno desenhado.
const espiral=(x,y,r,d=1,v=1.6,ini=0)=>Array.from({length:18},(_,i)=>{const t=i/17,a=ini+d*t*v*TAU,k=r*(1-t*.86);return[x+Math.cos(a)*k,y+Math.sin(a)*k]});
function galho(g,p,w0,w1,c,seed,o={}){const q=curve(p,false,1.6),n=q.length,L=[],D=[];for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=(w0+(w1-w0)*Math.pow(i/(n-1),.7))/2;L.push([q[i][0]-(b[1]-a[1])/l*w,q[i][1]+(b[0]-a[0])/l*w]);D.unshift([q[i][0]+(b[1]-a[1])/l*w,q[i][1]-(b[0]-a[0])/l*w])}pc(g,'guache',[...L,...D],c,seed,{w:1.4,amp:.08,...o})}
const T3=(n,b,f,o)=>M[n]=[0,1,2].map(i=>sprite(b,g=>f(g,i),o));
// contorno fofo: bolinhas em volta de uma elipse
const fofo=(x,y,a,b,n,k=.2,f=0)=>{const p=[];for(let i=0;i<n*4;i++){const t=i/(n*4)*TAU+f,q=1+k*Math.abs(Math.sin(i/4*Math.PI))-k*.4;p.push([x+Math.cos(t)*a*q,y+Math.sin(t)*b*q])}return curve(p,true,1.5)};
const nuvemP=(k,i)=>curve([[-29,4],[-27,-5],[-17,-7],[-12,-15+i],[-1,-17],[6,-12],[14,-13+i],[19,-5],[28,-4],[29,4],[14,7],[0,5],[-14,7]].map(q=>[q[0]*k,q[1]*k]));

criarMapa=(antes=>()=>{antes();
 T3('arvore',[-20,-54,20,3],(g,i)=>{const d=[1,-1,1][i];galho(g,[[-6*d,2],[-1*d,-4],[1*d,-14],[-1*d,-24]],8,4,'#8d5a4a',i+1);galho(g,[[5*d,2],[2*d,-3],[1*d,-8]],4.5,2,'#8d5a4a',i+5);galho(g,[[1*d,-12],[10*d,-15],...espiral(12*d,-20,4,-d,1.1,1.4)],2.6,1,'#8d5a4a',i+7);
  const c=['#3f9d6a','#d9743a','#7a55b8'][i];pc(g,'giz',fofo(-1*d,-35,14.5,13,8,.24,i),c,i+2,{w:2});line(g,espiral(-3*d,-36,7,d,1.6,.5),1.7,shade(c,-.5),i+3);line(g,[[8*d,-42],[10*d,-39],[10*d,-35]],1.6,shade(c,.5),i+4)});
 T3('arbusto',[-14,-17,14,2],(g,i)=>{const c=['#3f9d6a','#58a84a','#3a8f8c'][i],f=[[[-13,0],[-13,-7],[-6,-9],[-3,-14],[4,-13],[7,-8],[13,-6],[13,0]],[[-13,0],[-12,-9],[-5,-13],[1,-9],[7,-12],[13,-6],[13,0]],[[-13,0],[-13,-6],[-7,-8],[0,-15],[7,-9],[12,-9],[13,0]]][i];pc(g,'giz',curve(f),c,i+1,{w:1.9});line(g,espiral(-4+i*3,-6,3.4,i%2?-1:1,1.4,1),1.2,shade(c,-.5),i+4);for(const[x,y]of[[-9,-4],[7,-4],[3+i,-9]])pc(g,'guache',oval(x,y,1.5),[C.verm,'#ffd35a',C.ros][i],x+20,{w:.8,amp:.05})});
 T3('colina',[-22,-28,22,4],(g,i)=>{const c=['#57b85e','#3fa58a','#d9884f'][i],h=[24,20,27][i],p=curve([[-20,2],[-18,-h*.5],[-9,-h*.92],[2,-h],[12,-h*.86],[19,-h*.42],[20,2],[0,4]]);pc(g,'giz',p,c,i+1,{w:2});g.save();trace(g,p);g.clip();for(let k=0;k<3;k++)line(g,[[-22,-h*.72+k*8],[-6,-h*.62+k*8],[8,-h*.72+k*8],[22,-h*.6+k*8]],1.8,shade(c,k%2?-.32:.26),k+i);g.restore();for(const x of[-11,2,12])line(g,[[x-2,-1],[x-1,-5],[x,-1],[x+2,-6],[x+3,-1]],1.3,shade(c,-.5),x+30)});
 M.nuvem=[0,1,2].map(i=>sprite([-30,-19,30,9],g=>{pc(g,'giz',nuvemP(1,i),'#8d8fd0',i+1,{w:1.7});line(g,espiral(-6+i*4,-5,5,i%2?1:-1,1.4,1),1.3,'#d9d4ff',i)},{R:3}));
})(criarMapa);

// ——— bonecos simples: um corpo, uma cabeça, UMA marca de cada um; braço e perna são um traço só ———
[[32,37,27,18,[20,21]],[23,46,30,19,[19,23]],[50,38,14,16,[22,20]]].forEach(([tw,th,leg,ax,hr],i)=>Object.assign(PL[i],{tw,th,leg,ax,hr,n:['Gustavo','Altão','Fortão'][i],col:['#4f7a72','#23a394','#de4250'][i],skin:['#f6c6a4','#a86c48','#f6cbaa'][i]}));
criarBonecos=()=>{NOITE=0;const o={edge:1.9,R:7,sombra:.6},X={w:2.3,amp:.25};
 PL.forEach((P,i)=>{const{tw,th,col,skin}=P,[a,b]=P.hr,w=tw/2;
  P.tro=sprite([-w-(i?3:12),-th-3,w+3,i?4:12],g=>{if(i==0){pc(g,'giz',curve([[-w*.62,-th],[w*.62,-th],[w*.8,-th*.4],[w*.78,2],[-w*.78,2],[-w*.8,-th*.4]]),'#2d2742',2,X);pc(g,'giz',curve([[-5,-th-1],[0,-th+6],[5,-th-1]]),skin,3,{w:1.6,amp:.1});for(const s of[-1,1])pc(g,'guache',curve([[s*4,-th-1],[s*w*.72,-th],[s*w*1.02,-th*.6],[s*w*1.06,5],[s*4.6,7],[s*6.4,-th*.45]]),col,s+5,X);line(g,[[w*.55,-th+1],[-w*.2,-th*.42],[-w*.95,-2]],4.6,'#160f30',8);line(g,[[w*.55,-th+1],[-w*.2,-th*.42],[-w*.95,-2]],2.6,'#9a4f3c',8,{cru:1});pc(g,'guache',poly([[-w*1.45,-6],[-w*.72,-5],[-w*.68,9],[-w*1.5,8]]),'#8a4334',9,{w:2,amp:.2});return}const p=curve([[[-w*.6,-th],[w*.6,-th],[w,-th*.4],[w*.8,2],[-w*.8,2],[-w,-th*.4]],[[-w*.7,-th],[w*.7,-th],[w,-th*.5],[w*.95,2],[-w*.95,2],[-w,-th*.5]],[[-w*.8,-th],[w*.8,-th],[w,-th*.68],[w*.62,2],[-w*.62,2],[-w,-th*.68]]][i]);pc(g,'guache',p,col,1,X);
   if(i==2)pc(g,'papel',curve([[-w*.42,-th*.74],[w*.42,-th*.74],[w*.5,1],[-w*.5,1]]),'#fff6ea',3,{w:1.8,amp:.2})},o);
  P.cab=sprite([-a-9,-2*b-(i==1?13:i==2?24:13),a+9,5],g=>{
   if(i==1)pc(g,'giz',fofo(0,-b*1.36,a*1.28,b*.94,9,.2),'#3a2a5c',2,X);
   const U=q=>q.map(([x,y])=>[x*a,y*b]);if(i==0){NOITE=0;pc(g,'papel',curve(U([[-1.0,-.5],[-1.24,-.62],[-1.17,-1.06],[-1.36,-1.36],[-1.24,-1.86],[-.92,-2.2],[-.5,-2.46],[-.06,-2.4],[.26,-2.6],[.74,-2.44],[1.08,-2.08],[1.35,-1.7],[1.22,-1.24],[1.34,-.84],[1.16,-.6],[1.0,-.52]])),'#30274f',2,{...X,leve:1})}if(i==9)pc(g,'giz',poly([[-a*.8,-b*1.4],[-a*.72,-b*2.0],[-a*.42,-b*1.96],[-a*.3,-b*2.42],[-a*.02,-b*2.08],[a*.28,-b*2.56],[a*.4,-b*2.0],[a*.78,-b*2.02],[a*.8,-b*1.4]]),'#e5582e',2,X);
   const f=i==0?[[0,2],[-a*.8,-3],[-a,-b],[-a*.72,-b*1.8],[0,-b*1.98],[a*.72,-b*1.8],[a,-b],[a*.8,-3]]:i==1?[[0,2],[-a*.7,-4],[-a,-b],[-a*.78,-b*1.75],[0,-b*1.96],[a*.78,-b*1.75],[a,-b],[a*.7,-4]]:[[0,2],[-a*.85,-2],[-a,-b],[-a*.88,-b*1.75],[0,-b*1.95],[a*.88,-b*1.75],[a,-b],[a*.85,-2]];
   pc(g,'giz',curve(f),skin,i+1,{...X,leve:!i});
   if(i==0){const fr=[[1.06,-.98],[.98,-1.42],[.66,-1.72],[.34,-1.86],[.42,-1.5],[.2,-1.22],[.06,-1.56],[-.12,-1.74],[-.12,-1.4],[-.34,-1.12],[-.5,-1.44],[-.62,-1.6],[-.72,-1.2],[-1.06,-.92]],p=curve(U(fr),false),t=curve(U([[-1.2,-1.4],[-.98,-1.95],[-.4,-2.22],[.4,-2.24],[.98,-1.95],[1.2,-1.4]]),false);cheio(g,[...p,...t],'#30274f');ink(g,p,{w:2.2,seed:3,closed:false});
    for(const q of[[[.3,-1.92],[-.1,-2.12],[-.5,-1.98],[-.86,-1.6]],[[.36,-2.1],[.02,-2.38],[-.44,-2.26]],[[.46,-1.98],[.86,-2.0],[1.12,-1.66]],[[-1.02,-1.4],[-1.2,-1.24],[-1.18,-1.0]]])line(g,U(q),1.5,'#7565ad',q[0][0]*9|0)}
   if(i==2){pc(g,'giz',curve([[-a*1.0,-b*.95],[-a*.5,-b*.66],[0,-b*.7],[a*.5,-b*.66],[a*1.0,-b*.95],[a*.92,-3],[a*.4,5],[-a*.4,5],[-a*.92,-3]]),'#a4562c',3,X);pc(g,'papel',curve([[-a*.86,-b*1.5],[-a*1.14,-b*2.3],[-a*.5,-b*2.86],[a*.3,-b*2.96],[a*1.12,-b*2.4],[a*.86,-b*1.5],[0,-b*1.62]]),'#fff6ea',7,X)}
   pc(g,'giz',oval(0,-b*.76,[2.7,3.4,4.6][i],[2.4,3,3.6][i]),shade(skin,i?-.2:-.1),9,{w:i?1.5:1.2,amp:.1});
  },o);P.br=P.an=P.pe=null;P.manga=shade(col,-.14);P.calca=['#8790ad','#4a3a86','#3c4f8a'][i];
 });
 const bo={edge:0,R:6,sombra:0};
 K.bocas.sorriso=sprite([-8,-4,8,7],g=>line(g,[[-5.5,-1],[0,3],[5.5,-1]],2.3,INK,1),bo);
 K.bocas.triste=sprite([-8,-4,8,7],g=>line(g,[[-5.5,3.4],[0,-.4],[5.5,3.4]],2.3,INK,1),bo);
 K.bocas.dentes=sprite([-9,-5,9,8],g=>{const p=curve([[-6.6,-2],[0,-.6],[6.6,-2],[4.2,3.4],[0,4.8],[-4.2,3.4]]);pc(g,'papel',p,'#fffaf2',1,{w:1.4,amp:.08});line(g,[[-4.6,1.4],[0,2.4],[4.6,1.4]],.9,'#a79bc0',2)},bo);
 K.bocas.oh=sprite([-7,-7,7,8],g=>pc(g,'guache',oval(0,.6,4.2,5.4),'#7c2038',1,{w:2.1,amp:.1}),bo);
 K.bocas.riso=sprite([-10,-5,10,9],g=>pc(g,'guache',curve([[-7.6,-2.4],[0,-1.4],[7.6,-2.4],[4.6,4.6],[0,6.4],[-4.6,4.6]]),'#7c2038',1,{w:2.1,amp:.1}),bo);
 K.oculos=sprite([-20,-10,20,10],g=>{for(const s of[-1,1])pc(g,'papel',oval(s*7.6,0,7.4),'#fff6ea',s+3,{w:2.2,amp:.1})},bo);K.tacha=K.olho=null;NOITE=1};
const membro=(g,p,w,c)=>{for(const[l,k]of[[w+3.4,'#160f30'],[w,c]]){g.lineWidth=l;g.strokeStyle=k;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);g.stroke()}};
const bola=(g,x,y,a,b,c,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fillStyle=c;g.fill();g.lineWidth=1.9;g.strokeStyle='#160f30';g.stroke()};
boneco=function(g,x,y,k,P,o={}){const i=PL.indexOf(P),L=o.senta?0:P.leg,br=o.br||0,ps=o.passo||0,[a,b]=P.hr;P.manga=shade(P.col,-.14);P.calca=['#8790ad','#4a3a86','#3c4f8a'][i];g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(k*(o.vira?-1:1),k);g.lineCap='round';
 if(!o.senta)for(const s of[-1,1]){const q=Math.sin(ps)*s*L*.5,h=s*P.tw*.22,al=Math.max(0,Math.cos(ps)*s*(ps?3:0));membro(g,[[h,-L-2],[h+q*.3,-L*.5],[h+q,-3-al]],[9,6,9][i],P.calca);bola(g,h+q+2,-2.4-al,[6.6,6,7.4][i],3.8,'#2b2058')}
 g.translate(0,-L-br);const top=-P.th;put(g,P.tro);
 g.save();g.translate(0,top+3-br*.6);g.rotate(o.tomba||0);put(g,P.cab);const ey=-b*1.12,ol=o.olhar||[0,0];
 if(i==1)put(g,K.oculos,0,ey);
 for(const s of[-1,1]){const ex=s*[8.4,7.4,8][i]+ol[0]*2.6;g.fillStyle='#160f30';g.strokeStyle='#160f30';g.lineWidth=2.2;g.beginPath();if((o.pisca||o.piscadela)&&(i||s<0)){i?(g.moveTo(ex-3.4,ey),g.lineTo(ex+3.4,ey)):(g.moveTo(ex-4,ey+1.4),g.quadraticCurveTo(ex,ey-2.6,ex+4,ey+1.4));g.stroke()}else{g.ellipse(ex,ey+ol[1]*2.2,2.7,o.boca=='oh'?4.6:3.8,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex-.8,ey+ol[1]*2.2-1.5,1,0,7);g.fill()}}
 put(g,K.bocas[!i&&(o.boca||'sorriso')=='sorriso'?'dentes':o.boca||'sorriso'],0,[-b*.36,-b*.36,-b*.24][i]);g.restore();
 const B=o.bra||[.25,.25],E=o.cot||[.2,.2];[-1,1].forEach((s,j)=>{const X=s*P.tw*[.4,.44,.42][i],Y=top+[8,8,10][i],u=B[j]+.12,v=u+E[j],e=[X+s*Math.sin(u)*P.ax,Y+Math.cos(u)*P.ax],m=[e[0]+s*Math.sin(v)*(P.ax+3),e[1]+Math.cos(v)*(P.ax+3)];if(i)membro(g,[[X,Y],e,m],[7,6,10][i],P.manga);else{membro(g,[[X,Y],e,m],5.4,P.skin);const z=.52;membro(g,[[X,Y],[X+(e[0]-X)*z,Y+(e[1]-Y)*z],[X+(e[0]-X)*.86,Y+(e[1]-Y)*.86]],8.6,P.manga)}if(o.sinal===j)for(const d of[-.34,.34])membro(g,[m,[m[0]+Math.sin(d)*5,m[1]-5],[m[0]+Math.sin(d)*11,m[1]-10]],2.6,P.skin);bola(g,m[0],m[1],[5,4.8,6.4][i],[5,4.8,6.4][i],P.skin)});g.restore()};

criarPalco=(antes=>()=>{antes();const o3={R:3,edge:2.2,sombra:1.4};
 T.ceu=(()=>{const c=mkc(1200,1440),g=c.getContext('2d'),r=rnd(6);g.scale(3,3);g.lineCap=g.lineJoin='round';g.fillStyle='#1b1650';g.fillRect(0,0,400,480);[['#2a2370',120],['#3b3390',178],['#5247ab',232],['#7a62bd',282],['#b57fb8',326]].forEach(([k,y],n)=>{const p=[[-10,490],[-10,y]];for(let x=0;x<=410;x+=34)p.push([x,y+Math.sin(x/47+n*2)*11+(r()-.5)*5]);p.push([410,490]);cheio(g,curve(p),k)});
  for(let k=0;k<44;k++){const x=r()*400,y=40+r()*200,z=1+r()*2.1;g.strokeStyle='#ffeec0';g.lineWidth=1;for(const t of k%3?[0,1.57]:[0,1.05,2.1]){g.beginPath();g.moveTo(x-Math.cos(t)*z,y-Math.sin(t)*z);g.lineTo(x+Math.cos(t)*z,y+Math.sin(t)*z);g.stroke()}}
  for(const[x,y,z,d]of[[262,158,24,1],[60,214,17,-1],[336,232,15,1]]){line(g,espiral(x,y,z,d,2,.3),3.2,'#6a5fc4',x,{cru:1})}return{c,x:0,y:0,w:400,h:480}})();
 T.sol=sprite([-60,-60,60,60],g=>{const q=g.createRadialGradient(0,0,20,0,0,58);q.addColorStop(0,'rgba(255,240,190,.5)');q.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=q;g.fillRect(-60,-60,120,120);pc(g,'giz',oval(0,0,28),'#ffeeb8',3,{cru:1,w:2.4});for(const[x,y,z]of[[-9,-10,4.5],[9,2,6],[-7,11,3.6],[11,-14,2.6]])pc(g,'giz',oval(x,y,z),'#e6cd8c',x+20,{cru:1,w:1.1})},{R:3,edge:0});
 T.nuvem=[0,1,2].map(i=>sprite([-44,-27,44,14],g=>{pc(g,'giz',nuvemP(1.42,i),'#9a93dc',i+1,{w:2.4});line(g,espiral(-10+i*7,-8,8,i%2?1:-1,1.5,1),2,'#e0dbff',i)},o3));
 {const p=T.morro2;T.morro2=sprite([-30,-60,430,190],g=>{g.drawImage(p.c,p.x,p.y,p.w,p.h);const ar=(x,y,k,d,n)=>{g.save();g.translate(x,y);g.scale(k*d,k);galho(g,[[-5,6],[0,-10],[3,-34],[-2,-52]],9,4,'#8d5a4a',n);galho(g,[[2,-26],[16,-34],...espiral(19,-43,7,-1,1.2,1.3)],4.4,1.4,'#8d5a4a',n+1);pc(g,'giz',fofo(-5,-68,25,21,9,.24),n>3?'#d9743a':'#3f9d6a',n+2,{w:2.6});line(g,espiral(-8,-69,12,1,1.7,.5),2.4,n>3?'#8a3d1c':'#1f6144',n+3);g.restore()};ar(166,62,.9,1,1)},{R:2.5,edge:0})}
 // trupe de ratos de circo: 0 halterofilista, 1 trapezista, 2 palhaço
 T.toco=[0,1,2].map(i=>sprite([-16,-50,31,4],g=>{const pelo=RATO[i],o={cru:1,w:1.9,amp:.2},f={cru:1,w:1.5,amp:.12},b=[1.28,.86,1][i];
  pc(g,'giz',curve([[4,1],[-5*b,2],[-11*b,-5],[-10*b,-17],[-3,-26],[5,-25],[6.5*b,-14],[7*b,-4]]),pelo,i+1,o); // corpo corcunda
  if(i==0)for(const y of[-13,-7.4])line(g,[[-12.2,y],[-2,y+2.2],[8,y]],2.9,'#e2434b',y+20,{cru:1});
  if(i==1){const p=[];for(let k=0;k<=6;k++)p.push([-14+k*4.2,-1+(k%2?3:.4)]);pc(g,'guache',poly([[-8,-8],[6,-8],...p.reverse()]),'#5fe0cf',6,f)}
  pc(g,'giz',curve([[6,-22.4],[14,-21.6],[21,-20.4],[19,-17.4],[10,-17]]),shade(pelo,-.2),4,{...o,w:1.6}); // queixo
  pc(g,'giz',curve([[-3,-32],[-12,-39],[-13,-44],[-6,-44.5],[2,-36]]),pelo,5,o);pc(g,'guache',curve([[-4,-34.5],[-10,-39.6],[-9.6,-42],[-5,-41],[-1,-36.6]]),'#e88aa0',6,{cru:1,w:.8,amp:.05}); // orelha
  pc(g,'giz',curve([[-4,-24],[-3.4,-33],[4,-37],[12,-33.6],[21,-28],[28.4,-24.6],[27,-22],[17,-21.4],[6,-20]]),pelo,i+8,o); // focinho comprido
  for(const[x,h]of[[24.4,4.4],[21.4,5],[12.4,2.6]])pc(g,'papel',poly([[x-1.3,-22.2],[x+1.3,-22.4],[x+.9,-22+h],[x-.7,-22.4+h]]),'#fff3c4',x|0,{cru:1,w:1,amp:.08});
  pc(g,'guache',oval(28,-24.6,i==2?3.3:2.2),i==2?'#ff3b4e':'#f08aa2',10,{cru:1,w:1.4,amp:.05});for(const y of[-25.4,-23.8])line(g,[[23,y],[17,y-1.6+(y>-24?3:0)]],.7,'#160f30',y+40,{cru:1});
  if(i==1){line(g,[[2,-36],[1,-41],[-2,-46]],1.8,'#ff5fa2',12,{cru:1});pc(g,'guache',curve([[1,-38],[2,-43],[-2,-49],[-5,-44],[-3,-39]]),'#ff7fb8',13,f)}
  if(i==2){pc(g,'guache',poly([[-1,-35.4],[7.4,-49],[10,-34.4],[4,-36.6]]),'#8a5be0',13,f);pc(g,'guache',oval(7.4,-48.4,2.2),'#ffcf4a',14,{cru:1,w:1.2,amp:.05})}
 },{R:6,edge:1.5,sombra:.5}));
})(criarPalco);

// pose: puxa, ergue, empurra, corre, martela, varre, acena
const estrelas=(g,y,t)=>{for(let n=0;n<4;n++){const a=t*5+n*1.57,X=Math.cos(a)*13,Y=y+Math.sin(a)*4;g.fillStyle='#ffd23c';g.strokeStyle='#160f30';g.lineWidth=1.2;g.beginPath();for(let q=0;q<8;q++){const z=q%2?1.4:3.6,b=q*.785+t*2;g.lineTo(X+Math.cos(b)*z,Y+Math.sin(b)*z)}g.closePath();g.fill();g.stroke()}};
// desastres: voa (pendurado na corda), amassa (panqueca), cai (de costas), tonto (vendo estrelas)
function rato(g,x,y,k,i,pose,t,dir=1){g.save();g.translate(x,y);g.scale(k*dir,k);const ruim=/voa|amassa|cai|tonto/.test(pose);
 if(pose=='amassa'){estrelas(g,-26,t);g.scale(1.75+Math.sin(t*22)*.05,.46)}if(pose=='cai'){g.translate(4,-7);g.rotate(-1.42+Math.sin(t*9)*.06)}if(pose=='tonto'){estrelas(g,-60,t);g.rotate(Math.sin(t*7)*.16)}if(pose=='voa')g.rotate(Math.sin(t*8)*.22);g.lineCap='round';const f=t*13+i*1.7,sn=Math.sin(f),anda=pose=='corre'||pose=='empurra'||pose=='varre',c=RATO[i%3];g.lineCap='round';if(pose!='amassa'){const a=Math.sin(t*(ruim?16:5)+i)*6;for(const[w,k,d]of[[5.4,'#160f30',0],[3,'#e79aa6',0],[3,'#b9637a',1]]){g.lineCap=d?'butt':'round';g.setLineDash(d?[1,3]:[]);g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(-8,-11);g.bezierCurveTo(-18,-3,-24,-16+a,-33,-9+a*.7);g.stroke()}g.setLineDash([]);g.lineCap='round'}
 const inc={empurra:.32,corre:.14,puxa:-.12+sn*.12,varre:.1}[pose]||0,pulo=pose=='ergue'?Math.abs(sn)*3:anda?Math.abs(sn)*1.6:0;
 for(const s of[-1,1]){const q=anda?sn*s*6:pose=='voa'||pose=='cai'?Math.sin(t*20+s)*6:s*.6;membro(g,[[s*3.6-1,-12-pulo],[s*3.6+q*.4-3,-6],[s*3.6+q,-1.6]],2,c);bola(g,s*3.6+q+3,-1.3,5.2,1.6,'#e79aa6')}
 g.translate(0,-10-pulo);g.rotate(inc);put(g,T.toco[i%3]);for(const[X,Y,z]of[[6.6,-31.6,4.4],[13.4,-30.4,3]]){bola(g,X,Y,z,z,'#fff6d8');g.strokeStyle=g.fillStyle='#160f30';g.lineWidth=1.4;g.beginPath();if(ruim&&pose!='voa'){const d=z*.52,w=t*9*(z>4?1:-1);g.arc(X+Math.cos(w)*d,Y+Math.sin(w)*d,z*.3,0,7);g.fill()}else{const u=pose=='voa'?0:.9;g.arc(X+u+(pose=='voa'?0:Math.sin(t*1.3+X)*.5),Y+(pose=='puxa'||pose=='ergue'?-1.2:.4),pose=='voa'?.9:1.5,0,7);g.fill()}}
 const m=(X,Y,s,dob=0)=>{membro(g,[[s*3+1,-18],[(s*3+X)/2+dob,(Y-18)/2+4],[X,Y]],1.9,c);bola(g,X,Y,2.5,1.9,'#e79aa6')};
 if(pose=='voa'){m(3,-55,1,-13);m(1.6,-51,-1,-15)}else if(pose=='cai'||pose=='amassa'){m(13,-18+sn*4,1);m(-13,-16-sn*4,-1)}else if(pose=='puxa'){m(33,-17+sn*6,1);m(32,-17-sn*6,-1)}else if(pose=='ergue'){m(14,-50,1,10);m(-17,-46,-1,-6)}else if(pose=='empurra'){m(30,-14,1);m(28,-7,-1)}
 else if(pose=='martela'){const h=-1.1+Math.max(0,sn)*1.5,X=9+Math.cos(h)*7,Y=-11+Math.sin(h)*7;g.save();g.translate(X,Y);g.rotate(h+.2);g.fillStyle='#b98350';g.strokeStyle='#160f30';g.lineWidth=1.4;g.beginPath();g.rect(-1,-1.3,12,2.6);g.fill();g.stroke();g.fillStyle='#b9c2e0';g.beginPath();g.rect(9,-4.6,5,9.2);g.fill();g.stroke();g.restore();m(X,Y,1);m(-9,-5,-1)}
 else if(pose=='varre'){g.save();g.translate(11,-9);g.rotate(-.35+sn*.3);g.strokeStyle='#160f30';g.fillStyle='#b98350';g.lineWidth=1.4;g.beginPath();g.rect(-1.2,-13,2.4,24);g.fill();g.stroke();g.fillStyle='#ffc93c';g.beginPath();g.moveTo(-2,10);g.lineTo(2,10);g.lineTo(6,18);g.lineTo(-6,18);g.closePath();g.fill();g.stroke();g.restore();m(11,-13,1);m(9,-6,-1)}
 else if(pose=='acena'){m(-16,-44+sn*4,-1,-4);m(12,-8,1)}else{m(8+sn*3,-8,1);m(-8+sn*3,-8,-1)}
 g.restore()}
