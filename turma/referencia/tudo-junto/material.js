// Caixa de material escolar: texturas e traço usados por todas as peças.
const ENTORTA={alvo:null};
const TAU=Math.PI*2,INK='#33222b',FONT="'Patrick Hand','Comic Sans MS',cursive";
const rnd=s=>{s=Math.imul((s|0)+77,2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hx(a);b=hx(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const shade=(c,t)=>t<0?mix(c,'#3a1f45',-t):mix(c,'#fff3cf',t);
const al=(c,a)=>`rgba(${hx(c)},${a})`;
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};

// grão do papel: falhas onde o giz não pega
const tooth=(()=>{const n=256,c=mkc(n,n),g=c.getContext('2d'),im=g.createImageData(n,n),r=rnd(5);
 const lat=k=>{const m=n/k,a=Float32Array.from({length:m*m},()=>r());return(x,y)=>{const u=x/k,v=y/k,i=u|0,j=v|0,f=u-i,h=v-j,q=(a,b)=>arr[(b%m)*m+a%m],arr=a;return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h}};
 const a=lat(2),b=lat(4),d=lat(16);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=a(x,y)*.45+b(x,y)*.4+d(x,y)*.15,t=Math.max(0,Math.min(1,(v-.5)/.16));im.data[(y*n+x)*4+3]=t*255}
 g.putImageData(im,0,0);return c})();

const pool=[];let depth=0;
function layer(g,b,grain,fn){const m=g.getTransform(),X=[],Y=[];
 for(const[u,v]of[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]]){X.push(m.a*u+m.c*v+m.e);Y.push(m.b*u+m.d*v+m.f)}
 const x0=Math.max(0,Math.floor(Math.min(...X))-4),y0=Math.max(0,Math.floor(Math.min(...Y))-4),w=Math.min(g.canvas.width,Math.ceil(Math.max(...X))+4)-x0,h=Math.min(g.canvas.height,Math.ceil(Math.max(...Y))+4)-y0;
 if(w<1||h<1)return;const c=pool[depth]||(pool[depth]=mkc(64,64));if(c.width<w)c.width=w;if(c.height<h)c.height=h;
 const s=c.getContext('2d');s.setTransform(1,0,0,1,0,0);s.globalAlpha=1;s.globalCompositeOperation='source-over';s.clearRect(0,0,w,h);
 s.lineCap=s.lineJoin='round';s.setTransform(m.a,m.b,m.c,m.d,m.e-x0,m.f-y0);depth++;fn(s);depth--;
 if(grain){s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='destination-out';s.globalAlpha=grain;s.fillStyle=s.createPattern(tooth,'repeat');s.translate(-(x0%256),-(y0%256));s.fillRect(0,0,w+256,h+256)}
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0,w,h,x0,y0,w,h);g.restore()}

// formas
function curve(p,closed=true,step=2.5){const o=[],n=p.length,at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];
 for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),k=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let j=0;j<k;j++){const t=j/k,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}
 if(!closed)o.push(p[n-1]);return o}
function poly(p,closed=true,step=2.5){const o=[],n=p.length;for(let i=0;i<(closed?n:n-1);i++){const a=p[i],b=p[(i+1)%n],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let j=0;j<k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}if(!closed)o.push(p[n-1]);return o}
const rect=(x,y,w,h)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
const oval=(x,y,a,b=a,n=9)=>curve(Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*TAU),y+b*Math.sin(i/n*TAU)]));
function hand(p,seed,amp=1){const r=rnd(seed),k=[r(),r(),r(),r()].map(v=>v*TAU),n=p.length,q=Math.max(1,Math.round(n/19)),w=Math.max(2,Math.round(n/8));
 return p.map((a,i)=>{const t=i/n*TAU;return[a[0]+amp*(.6*Math.sin(q*t+k[0])+.35*Math.sin(w*t+k[1])),a[1]+amp*(.6*Math.sin(q*t+k[2])+.35*Math.sin(w*t+k[3]))]})}
const trace=(g,p,cl=true)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(cl)g.closePath()};
const box=(p,m=0)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return[a-m,b-m,c+m,d+m]};

// ——— noite colorida: escurece sem apagar a cor ———
let NOITE=1;const LUZ='#ffc94a',memo={};
function tom(c){const k=c+NOITE;if(memo[k])return memo[k];if(c==='#f6c232')return memo[k]=LUZ;if(c===INK)return memo[k]='#160f30';let v=hx(c).map(q=>q/255);const l=(Math.max(...v)+Math.min(...v))/2;if(l>.86)return memo[k]=mix('#efe8f6',c,.2);
 const esc=1-.13*NOITE;v=v.map(q=>Math.max(0,Math.min(1,(l+(q-l)*1.34)*esc)));return memo[k]=mix('#'+v.map(q=>Math.round(q*255).toString(16).padStart(2,'0')).join(''),'#3a2ca0',.13*NOITE)}
function ink(g,p,{w=1.8,c=INK,seed=1,closed=true,cru}={}){c=cru?c:tom(c);const cont=closed&&c===tom(INK);layer(g,box(p,w*2),.1,s=>{s.strokeStyle=c;const r=rnd(seed),a=r()*9,b=r()*9,n=p.length;for(let i=0;i<(closed?n:n-1);i++){const u=p[i],v=p[(i+1)%n];s.lineWidth=w*(cont?1.12:1)*(.86+.24*Math.sin(i*.12+a)+.14*Math.sin(i*.05+b));s.beginPath();s.moveTo(u[0],u[1]);s.lineTo(v[0],v[1]);s.stroke()}})}
const line=(g,p,w,c,seed=1,o={})=>ink(g,hand(p.length>2?curve(p,false):poly(p,false),seed,.3),{w,c,seed,closed:false,...o});

// enchimentos: cor chapada, luz e sombra recortadas; o lápis só aparece na sombra
function strokes(s,b,ang,gap,r,fn){const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,D=Math.hypot(b[2]-b[0],b[3]-b[1])/2+gap;s.save();s.translate(cx,cy);s.rotate(ang);
 for(let y=-D;y<D;y+=gap*(.75+r()*.5)){fn(y);s.beginPath();const t=(r()-.5)*gap*1.6;s.moveTo(-D,y+t);s.quadraticCurveTo(0,y+(r()-.5)*gap*2.4,D,y-t);s.stroke()}s.restore()}
const cheio=(g,p,c)=>{g.fillStyle=c;trace(g,p);g.fill()};
const desl=(p,x,y)=>p.map(q=>[q[0]+x,q[1]+y]);
function cel(g,p,c,r,o={}){const b=box(p),w=b[2]-b[0],h=b[3]-b[1],m=Math.min(w,h);if(m>190){cheio(g,p,c);layer(g,b,.2,s=>strokes(s,b,o.ang??.05,26,r,()=>{s.lineWidth=16+r()*22;s.strokeStyle=al(shade(c,r()<.5?-.2:.14),.3)}));return}
 const L=o.leve?.8:Math.min(4.5,m*.09),D=o.leve?m*.1:Math.min(11,m*.2);cheio(g,p,m>3?shade(c,.34):c);if(m<=3)return;cheio(g,desl(p,L,L),c);
 const fora=s=>{s.beginPath();s.rect(b[0]-9,b[1]-9,w+18,h+18);desl(p,-D,-D*.8).forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.closePath()};g.fillStyle=o.leve?mix(shade(c,-.16),'#a04a6a',.12):mix(shade(c,-.3),'#241a66',.22);fora(g);g.fill('evenodd');
 if(m>12&&!o.leve)layer(g,b,.5,s=>{s.save();fora(s);s.clip('evenodd');strokes(s,b,-.8,Math.max(2.6,m*.06),r,()=>{s.lineWidth=Math.max(.7,m*.016);s.strokeStyle=al(shade(c,-.62),.5)});s.restore()})}
const MAT={giz:cel,guache:cel,canetinha:cel,lapis:cel,papel:cel,
 papelao(g,p,c,r,o){cel(g,p,c,r,o);const b=box(p);if(Math.min(b[2]-b[0],b[3]-b[1])>4)layer(g,b,.25,s=>strokes(s,b,o.ang??0,5,r,()=>{s.lineWidth=.7;s.strokeStyle=al(shade(c,-.5),.42)}))},
 crepom(g,p,c,r){const b=box(p),q=Math.max(7,(b[2]-b[0])/6);cheio(g,p,c);for(let x=b[0];x<b[2];x+=q){g.fillStyle=mix(shade(c,-.36),'#241a66',.2);g.fillRect(x+q*.62,b[1],q*.38,b[3]-b[1]);g.fillStyle=shade(c,.22);g.fillRect(x+q*.1,b[1],q*.13,b[3]-b[1])}},
 aluminio(g,p,c,r){const b=box(p),w=b[2]-b[0];cel(g,p,'#9fa9c9',r);g.fillStyle='rgba(255,255,255,.6)';for(const k of[.2,.55]){g.beginPath();g.moveTo(b[0]+w*k,b[3]);g.lineTo(b[0]+w*(k+.12),b[3]);g.lineTo(b[0]+w*(k+.3),b[1]);g.lineTo(b[0]+w*(k+.18),b[1]);g.fill()}}
};
function pc(g,mat,p,c,seed,o={}){const acesa=c==='#f6c232'&&mat=='guache',h=hand(p,seed,(o.amp??.7)*.7),r=rnd(seed*3+1);c=o.cru?c:tom(c);const b=box(h),w=b[2]-b[0],a=b[3]-b[1];g.save();trace(g,h);g.clip();acesa?(cheio(g,h,'#ffb238'),cheio(g,desl(h,w*.1,a*.2),'#ffe68a')):MAT[mat](g,h,c,r,o);g.restore();
 if(o.w!==0&&!(o.w<.05))ink(g,h,{w:o.w||1.7,c:o.ic||INK,seed});
 if(acesa&&Math.max(w,a)>4&&o.luz!==0){const x=(b[0]+b[2])/2,y=(b[1]+b[3])/2,R=Math.max(w,a)*1.5;g.save();g.globalCompositeOperation='source-atop';const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,190,70,.3)');q.addColorStop(1,'rgba(255,140,30,0)');g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2);g.restore()}}
function txt(g,t,x,y,z,c=INK,a='center'){g.fillStyle=c;g.font=`${z}px ${FONT}`;g.textAlign=a;g.textBaseline='middle';g.lineWidth=z*.05;g.strokeStyle=c;g.strokeText(t,x,y);g.fillText(t,x,y)}

// recorte: borda branca de tesoura, espessura do papel e sombra
function sprite(b,paint,{R=4,edge=1.8,sombra=1,torto=ENTORTA.alvo}={}){if(torto){b=[...b];b[1]-=(b[3]-b[1])*(torto.alto-1)}edge*=.55;const m=edge*2+(torto?14:7),x0=b[0]-m,y0=b[1]-m,w=b[2]-b[0]+m*2,h=b[3]-b[1]+m*2,folha=mkc(w*R,h*R),g=folha.getContext('2d');let art=folha;
 g.lineCap=g.lineJoin='round';g.scale(R,R);g.translate(-x0,-y0);if(torto)g.scale(1,torto.alto);paint(g);
 if(torto){const o=mkc(art.width,art.height),k=o.getContext('2d'),W=art.width,H=art.height,base=-y0*R,eixo=-x0*R;for(let y=0;y<H;y++){const t=Math.max(0,(base-y)/base),e=1+torto.topo*t,d=torto.a*R*Math.sin(t*2.7+(torto.f||0))*t;k.drawImage(folha,0,y,W,1.6,eixo-eixo*e+d,y,W*e,1.6)}art=o}
 if(!edge)return{c:art,x:x0,y:y0,w,h};
 const sil=mkc(art.width,art.height),s=sil.getContext('2d');for(let i=0;i<20;i++){const t=i/20*TAU,k=edge*R*(1+.22*Math.sin(t*3+w));s.drawImage(art,Math.cos(t)*k,Math.sin(t)*k)}
 s.globalCompositeOperation='source-in';s.fillStyle='#cdbff0';s.fillRect(0,0,sil.width,sil.height);
 const esp=mkc(art.width,art.height),e=esp.getContext('2d');e.drawImage(sil,0,0);e.globalCompositeOperation='source-in';e.fillStyle='#33246b';e.fillRect(0,0,esp.width,esp.height);
 const out=mkc(art.width,art.height),o=out.getContext('2d');o.save();if(sombra){o.shadowColor='rgba(10,5,40,.6)';o.shadowBlur=2.2*R*sombra;o.shadowOffsetX=1.6*R*sombra;o.shadowOffsetY=2.2*R*sombra}
 o.drawImage(esp,.5*R,.8*R);o.restore();o.drawImage(sil,0,0);o.drawImage(art,0,0);return{c:out,x:x0,y:y0,w,h}}
function put(g,s,x=0,y=0,k=1,rot=0,kx=1){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(k*kx,k);s.sw?g.drawImage(s.c,s.sx,s.sy,s.sw,s.sh,s.x,s.y,s.w,s.h):g.drawImage(s.c,s.x,s.y,s.w,s.h);g.restore()}
const fita=(g,x,y,w,rot,seed)=>{g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=.85;pc(g,'papel',poly([[-w/2,-4],[w/2,-4],[w/2-1.5,0],[w/2,4],[-w/2,4],[-w/2+1.5,0]]),'#efe0ae',seed,{w:.01,amp:.3});g.restore()};
