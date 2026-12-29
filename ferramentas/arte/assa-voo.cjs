// Gera voo-chao.webp: a ilha vista exatamente de cima, sem mar nem barranco (esses são 3D no voo).
// Uso: npx playwright install chromium, depois node ferramentas/arte/assa-voo.cjs turma/referencia/tudo-junto. Rode de novo sempre que o mapa mudar.
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');const RAIZ=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--no-sandbox']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!='voo.local')return r.abort();let f=path.join(RAIZ,u.pathname=='/'?'index.html':u.pathname);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let body=fs.readFileSync(f);
 if(u.pathname=='/inicio.js')body='';
 if(u.pathname=='/jogo.js'){let s=body.toString();const i=s.indexOf('function criarChao()'),j=s.indexOf('// tamanho de cada peça');let f=s.slice(i,j);const tira=(a,z)=>{const m=f.indexOf(a);if(m<0)throw a;const n=f.indexOf(z,m);f=f.slice(0,m)+f.slice(n)};
  f=f.replace('criarChao','chaoVoo').replace('const R=3;chao=mkc(GW*R,GH*R);const g=chao.getContext','const R=1.42,A=10/6,cv=mkc(GW*R,GH*R*A);const g=cv.getContext').replace('g.scale(R,R)','g.scale(R,R*A)');
  tira(" cel(g,rect(GX"," for(const[w,co]");tira(" for(const[w,co]"," g.save();g.shadowColor");tira(" g.save();g.shadowColor"," for(const t of terra){const p=");tira(" for(const t of terra){const p="," for(const t of terra){t.forEach");tira(" for(const t of terra){t.forEach"," Z.forEach((z,i)=>{const t=terra[i];trace");tira(" for(const k of['a','baixo','pass']){const e=E[k],f=e.p.filter"," let n=0;");
  f=f.slice(0,f.indexOf(' let n=0;'))+` g.setTransform(R,0,0,R,-GX*R,-GY*A*R);const P=q=>{const a=iso(q[0],q[1]);return[a[0],a[1]*A]};
  const segs=[];for(const k of['a','baixo','pass']){const e=E[k],f=e.p.filter((_,i)=>k!='pass'||i<9||i>e.p.length-9);(k=='pass'?[f.slice(0,9),f.slice(9)]:[f]).forEach(s=>segs.push(s.map(P)))}
  for(const[w,c]of[[37,'#241a4e'],[30,'#dcbf86']])for(const s of segs){g.strokeStyle=c;g.lineWidth=w;trace(g,s,false);g.stroke()}g.setLineDash([.1,8]);g.lineWidth=3;g.strokeStyle='#a98a52';for(const s of segs){trace(g,s,false);g.stroke()}g.setLineDash([]);
  let n=0;for(const k of['a','baixo'])E[k].q.forEach(q=>{const[cor,s]=TIPO[n++%7],[a,b]=P(q);for(const[r,c]of[[16.5,'#160f30'],[14.4,cor]]){g.fillStyle=c;g.beginPath();g.arc(a,b,r,0,7);g.fill()}txt(g,s,a,b+1,21,'#fffaf0')});
  return cv.toDataURL('image/webp',.86)}\n`;
  s=s.slice(0,j)+f+s.slice(j);s=s.replace('window.MAPA={','window.MAPA={chaoVoo,');body=s}
 r.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(f)]})});
await p.goto('http://voo.local/');await p.waitForFunction('window.MAPA',null,{timeout:60000});const d=await p.evaluate(()=>MAPA.chaoVoo());fs.writeFileSync(path.join(RAIZ,'voo-chao.webp'),Buffer.from(d.split(',')[1],'base64'));
console.log(await p.evaluate(()=>{const q=MAPA.terra.flat(),X=q.map(a=>a[0]),Y=q.map(a=>a[1]*10/6);return JSON.stringify([Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y),MAPA.itens.length,[...new Set(MAPA.itens.map(i=>i.s))].length])}));await b.close()})()
