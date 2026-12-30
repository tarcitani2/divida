// Poses: para onde cada parte quer ir. t = relógio da cena, d = segundos desde que entrou nesta pose, o = ajustes da cena.
// h quadril, c peito, n cabeça, a ângulo do focinho (negativo = para cima), b boca, sq altura (1 = normal), e orelha, q rabo erguido, w onda do rabo, f pés, m mãos
const S=Math.sin,C=Math.cos,A=Math.abs,PI=Math.PI,base={hx:-3,hy:-12,cx:0,cy:-25,nx:4,ny:-36,a:.12,b:0,sq:1,rot:0,e:0,q:.35,w:.5,f1x:5,f1y:0,f1r:0,f2x:-5,f2y:0,f2r:0,m1x:9,m1y:-15,m2x:-7,m2y:-15};
const P=o=>({...base,...o}),suave=k=>k*k*(3-2*k),ent=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
// passada de corrida: o pé desenha um círculo achatado e bate no chão
const pe=(c,r,h,x0=0)=>({x:x0+C(c)*r,y:-Math.max(0,S(c))*h,r:S(c)>0?.9*C(c-.6):-.1});
export const poses={
 parado:t=>{const s=S(t*3.2),l=S(t*1.4);return P({sq:1+s*.05,hx:-3+l*2.4,cx:l*1,nx:4-l*2,ny:-36-s*1.8,a:.12+S(t*1.9)*.24,m1x:9+l*2,m1y:-14-s*1.6,m2x:-8+l*2,m2y:-14-s*1.4,q:.4+l*.2,w:.7})},
 danca:(t,d,o,i)=>{const c=t*7+i*1.3,s=S(c),h=A(C(c));return P({sq:.88+h*.24,hx:-3+s*6,cx:-s*2,nx:4+s*5,ny:-34-h*3,a:s*.35,rot:s*.09,f1y:-Math.max(0,s)*6,f2y:-Math.max(0,-s)*6,m1x:13+s*4,m1y:-30-s*15,m2x:-13+s*4,m2y:-30+s*15,w:1.2,b:.25})},
 acena:t=>{const c=t*12,h=A(S(t*6));return P({sq:.86+h*.3,hy:-12-h*4,cy:-26-h*4,ny:-38-h*5,cx:2,nx:6+S(t*6)*3,a:-.45+S(t*6)*.12,b:.55+h*.4,f1y:-h*5,f2y:-h*5,f1r:h*.4,f2r:h*.4,m1x:14+S(c)*12,m1y:-60-C(c*2)*2,m2x:-13,m2y:-22-h*8,e:h*.3,w:1.1,q:.8})},
 ergue:t=>{const s=S(t*7);return P({sq:1.02+s*.11,hx:-2-s*1.5,cy:-26-s*2,ny:-38,a:-.55+s*.1,b:.2,f1x:8,f2x:-9,m1x:13+s*2,m1y:-59-s*8,m2x:-11+s*2,m2y:-59+s*8,q:.7,w:.8})},
 empurra:t=>{const c=t*14,p=S(c*.5),a=pe(c,11,8,-17),b=pe(c+PI,11,8,-17);return P({sq:.94-p*.13,hx:-12+p*6,hy:-14-p*2,cx:2-p*2,cy:-27+p*2,nx:12+p*1,ny:-36+p*4,a:.35-p*.2,b:.35,e:-.7,rot:p*.04,f1x:a.x,f1y:a.y,f1r:a.r,f2x:b.x,f2y:b.y,f2r:b.r,m1x:28,m1y:-27,m2x:28,m2y:-13,q:.7,w:1.3})},
 corre:t=>{const c=t*17,a=pe(c,17,13,2),b=pe(c+2.5,17,13,2),v=S(c*2+.7),u=S(c);return P({sq:1-v*.15,hx:-8-u*2.5,hy:-14-v*3.5,cx:5+u*2,cy:-26-v*2.5,nx:14+u*3,ny:-36-v*2+u*1.5,a:.02+v*.16,b:.3,e:-.5,rot:.1+u*.09,f1x:a.x,f1y:a.y,f1r:a.r,f2x:b.x,f2y:b.y,f2r:b.r,m1x:10+C(c+PI)*13,m1y:-19-S(c+PI)*8,m2x:4+C(c+2.5+PI)*13,m2y:-19-S(c+2.5+PI)*8,q:.8,w:1.2})},
 persegue:t=>{const r=poses.corre(t),k=S(t*13);return{...r,m1x:8+k*15,m1y:-56+k*k*8+k*8,b:.9,a:-.1,nx:15}},
 voa:t=>{const c=t*21;return P({sq:1+S(c*.5)*.1,hx:-4+S(c*.5)*5,cx:S(c*.5+1)*3,nx:4-S(c*.5)*6,a:-.35+S(c*.5)*.35,b:1.1,e:-.6,f1x:8+C(c)*9,f1y:-3+S(c)*7,f1r:.7+S(c)*.6,f2x:-8+C(c+2)*9,f2y:-3+S(c+2)*7,f2r:.7+S(c+2)*.6,m1x:16+C(c+1)*9,m1y:-42+S(c+1)*13,m2x:-15+C(c+3)*9,m2y:-42+S(c+3)*13,q:.9,w:1.8})},
 amassa:(t,d)=>P({sq:.26+Math.exp(-d*3.6)*C(d*24)*.2+S(t*15)*.012,hx:-3,cx:2,nx:8,ny:-30,a:.1,b:.6,f1x:17,f2x:-17,f1r:.1,f2r:-.1,m1x:25,m1y:-16+S(t*20)*6,m2x:-23,m2y:-16-S(t*20)*6,e:S(t*11)*.4,q:.1,w:1}),
 cai:t=>{const c=t*17;return P({rot:-1.45+S(t*6)*.13,sq:.95+S(c)*.06,a:-.1+S(c*.5)*.3,b:.8,f1x:11+C(c)*8,f1y:-6+S(c)*7,f1r:.7,f2x:4-C(c)*8,f2y:-3-S(c)*7,f2r:.7,m1x:21+C(c+1)*7,m1y:-30+S(c+1)*8,m2x:17-C(c)*7,m2y:-20-S(c)*8,w:1.4})},
 tonto:t=>{const c=t*4.6;return P({sq:.93+S(c*2)*.06,hx:-3-C(c)*5,cx:C(c)*3,cy:-24,nx:5+C(c)*13,ny:-33+S(c)*4,a:.55+S(c)*.4,b:.45,rot:C(c)*.08,f1x:7,f2x:-8,f1y:-Math.max(0,S(c))*4,f2y:-Math.max(0,-S(c))*4,m1x:12+C(c)*7,m1y:-10,m2x:-9+C(c)*7,m2y:-9,e:S(c)*.6,q:.1,w:1})},
 cansado:t=>{const s=S(t*12);return P({sq:.9+s*.09,hx:-7,cx:3,cy:-20-s*1.6,nx:13,ny:-23-s*2.4,a:.85+s*.1,b:.75+s*.25,e:.5,m1x:9,m1y:-8,m2x:4,m2y:-8,q:0,w:.3})},
 morde:t=>{const p=(t*3.3)%1,r=ent(p,0,.34),m=ent(p,.34,.46),v=ent(p,.62,1);let k=suave(r)*(1-m);const j=m*(1-v);return P({sq:1+k*.2-j*.24,hx:-6+j*3,cx:1-k*5+j*7,cy:-25-k*3+j*5,nx:5-k*9+j*12,ny:-36-k*7+j*13,a:.1-k*.95+j*.75,b:k*1.25+(v>0?A(S(t*30))*.3*(1-v):0),e:-k*.5+j*.5,m1x:16+j*5,m1y:-16-k*8,m2x:11+j*4,m2y:-13-k*8,q:.5+j*.5,w:1})},
 treme:t=>{const v=S(t*62),w=S(t*57+1);return P({sq:.93+w*.035,hx:-4+v*1.4,cx:v*1.6,cy:-24,nx:1+w*1.8,ny:-36,a:-.25+v*.05,b:.75+w*.2,e:-.95,f1x:3+v,f2x:-4+w,m1x:11+v*1.4,m1y:-29,m2x:2+w*1.4,m2y:-30,q:.95,w:.4})},
 // cenas de apertar: a cena manda a força da batida
 pula:(t,d,o)=>{const h=o.h||0,s=o.solo||0;return P({sq:1.12+h*.12-s*.42,hx:-3-s*2,cy:-25+s*3,ny:-36+s*3,a:-.15-h*.25+s*.5,b:h*.7,f1y:-h*9,f2y:-h*7,f1r:h*.7,f2r:h*.7,f1x:4+s*4,f2x:-4-s*4,m1x:14+h*4,m1y:-20-h*24,m2x:-12-h*4,m2y:-20-h*24,q:.4+h*.5,w:1})},
 bomba:(t,d,o)=>{const h=o.h||0;return P({sq:1.1-h*.24,hx:-7-h*5,hy:-12+h*1,cx:4+h*4,cy:-27+h*7,nx:11+h*5,ny:-38+h*12,a:-.05+h*.55,b:.2+h*.5,e:-h*.4,f1x:4,f2x:-9,m1x:o.mx,m1y:o.my,m2x:o.mx-5,m2y:o.my,q:.4+h*.6,w:1})},
 gira:(t,d,o)=>{const c=o.f||0,v=o.v||0;return P({sq:1+C(c)*(.05+v*.12),hx:-5-C(c)*3,cx:1+S(c)*3,nx:5+S(c)*5,ny:-36+C(c)*3,a:-.1+C(c)*.2,b:.2+v*.7,rot:S(c)*.05,m1x:19+S(c)*6,m1y:-42-C(c)*13,m2x:15+S(c)*6,m2y:-36-C(c)*13,q:.5,w:1+v})}};
