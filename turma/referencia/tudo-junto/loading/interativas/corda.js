import{cor,R,risco,fumaca,lim}from'../objetos.js';
// Pular corda. Rápido demais, a corda vira hélice e leva todo mundo.
export default{id:'corda',nome:'Pular corda',frase:'pulando etapas',desenha(g,t,{v,fase,dt,mem}){const Y=302;
 const a0=mem.alt||0;mem.vy=v>.64?Math.min(130,(mem.vy||0)+dt*170):Math.max(-520,(mem.vy||0)-dt*620);mem.alt=Math.max(0,Math.min(170+Math.sin(t*3)*12,a0+mem.vy*dt));if(a0>8&&!mem.alt)mem.queda=t;if(!mem.alt&&mem.vy<0)mem.vy=0;
 const alt=mem.alt,ch=mem.queda&&t-mem.queda<1.2,w=fase*5.2,on=j=>alt>0?Math.sin(t*6+j*1.4)*Math.min(12,alt*.2):0,mao=[W=>104+Math.sin(W)*9,W=>Y-70-Math.cos(W)*-19];
 const arco=(z,lw,o)=>{const c=Math.cos(z),y0=Y-alt-66-(alt?0:c*-16),lx=100-Math.sin(z)*7,rx=300+Math.sin(z)*7;risco(g,lw,q=>{q.moveTo(lx,y0+on(0));q.bezierCurveTo(lx+44,y0+c*(c>0?84:130),rx-44,y0+c*(c>0?84:130)+Math.sin(z)*26,rx,y0+on(2))})};
 const n=1+Math.round(v*6),frente=Math.sin(w)>0;const cordas=()=>{for(let i=0;i<n;i++)arco(w-i*.3,Math.max(.8,4.4-i*.55))};if(!frente&&!ch)cordas();
 // o pulo antecipa a corda: agacha, estica, encolhe as pernas, amortece
 const c=Math.cos(w-.2),h=Math.max(0,c)**.8,solo=c<0?Math.max(0,1-Math.abs(c+.28)*2.2):0;
 [[70,0,1],[330,2,-1]].forEach(([x,i,d])=>R(g,x,Y-alt+on(i),i,ch?'amassa':alt>14?'voa':'gira',alt>14?t:t,d,1.5,{f:w+Math.PI,v}));
 R(g,200,Y-(ch?0:alt+(alt?0:h*(34+v*20)))+on(1),1,ch?(t-mem.queda<.7?'amassa':'tonto'):alt>14?'voa':'pula',t,1,1.4,{h,solo});
 if(frente&&!ch)cordas();
 if(ch)for(const x of[80,200,320])fumaca(g,x,Y-6,(t-mem.queda)/.9,46);
 if(alt>4)for(let i=0;i<9;i++){const k=(t*2.6+i*.31)%1;risco(g,3.4*(1-k),q=>{q.moveTo(40+i*40,Y-alt+20+k*100);q.lineTo(40+i*40,Y-alt+20+k*100+24*(1-k))})}}};
