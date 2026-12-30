import{R,mix,peca,bolha,fumaca,risco,lim,treme}from'../objetos.js';
// Cada toque é uma bombada. Parou, murcha. Encheu demais, já sabe.
export default{id:'bomba',nome:'Bomba de ar',frase:'enchendo o servidor',desenha(g,t,{golpes,desde,dt,mem,v,esq,dir}){const Y=302;
 const novos=golpes-(mem.g??golpes);mem.g=golpes;mem.ar=lim((mem.ar||0)+novos*.05-dt*.09);if(mem.ar>=1&&!mem.pum)mem.pum=t;const p=mem.pum?t-mem.pum:-1;if(p>3){mem.pum=0;mem.ar=0}if(p>=0)mem.ar=0;
 // o tamanho persegue o ar com mola: cada bombada faz o corpo inteiro ondular
 mem.vr=(mem.vr||0)+((mem.ar-(mem.r||0))*260-(mem.vr||0)*9)*Math.min(dt,.03);mem.r=lim((mem.r||0)+mem.vr*Math.min(dt,.03),0,1.15);if(p>=0)mem.r=mem.vr=0;
 const h=desde<.09?desde/.09:Math.max(0,1-(desde-.09)*4.2),X=112,cx=268,ar=mem.r;
 // mangueira com o caroço de ar passando
 const M=[[X+8,Y-6],[X+50,Y+14],[cx-90,Y-30],[cx-22-ar*20,Y-20-ar*34]],bz=k=>[0,1].map(e=>(1-k)**3*M[0][e]+3*(1-k)**2*k*M[1][e]+3*(1-k)*k*k*M[2][e]+k**3*M[3][e]);risco(g,5,q=>{q.moveTo(...M[0]);q.bezierCurveTo(...M[1],...M[2],...M[3])});const cr=desde*3.4;if(cr<1)bolha(g,...bz(cr),7.5*Math.sin(cr*Math.PI)+2.5);
 peca(g,q=>{const w=7+h*4;q.moveTo(X-7,Y-44);q.quadraticCurveTo(X-w-3,Y-20,X-7,Y);q.lineTo(X+7,Y);q.quadraticCurveTo(X+w+3,Y-20,X+7,Y-44);q.closePath()});peca(g,q=>q.roundRect(X-20,Y-6,40,6,3));const hy=Y-86+h*36;risco(g,5,q=>{q.moveTo(X,Y-44);q.lineTo(X,hy)});peca(g,q=>q.roundRect(X-18,hy-5,36,9,4));
 R(g,X-44,Y,0,'bomba',t,1,1.6,{h,mx:(42)/1.6,my:(hy-Y)/1.6});
 if(p<0){const tr=ar>.75?Math.sin(t*60)*2.4:0,fl=Math.max(0,ar-.45)*46;R(g,cx+tr,Y-fl+Math.sin(t*5)*fl*.12,1,ar>.12?'voa':'danca',t,-1,1.35,{gordo:Math.max(0,ar)*1.15})}
 else if(p<2.3){const q=p*4.2,s=1.5-p*.3;const em=z=>[lim(200+Math.sin(z*1.3)*230,esq,dir),150+Math.cos(z*1.9)*120],[a,b]=em(q);g.save();g.translate(a,b);g.rotate(q*2.4);R(g,0,30,1,'voa',t,1,s);g.restore();fumaca(g,cx,Y-90,p/.8,90);for(let i=1;i<7;i++)bolha(g,...em(q-i*.16),8-i)}
 else R(g,cx,Y,1,'tonto',t,-1,1.45);
 R(g,352,Y,2,p>=0&&p<1.2?'treme':ar>.7?'treme':ar>.3?'acena':'danca',t,-1,1.2)}};
