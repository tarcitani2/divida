// Ferramentas do HUD. Tudo se mede em --u: 1 na altura 720. Assim o HUD cresce com a tela e não com a largura.
export const el=(tag,cls,pai)=>{const e=document.createElement(tag);if(cls)e.className=cls;pai?.append(e);return e};
export const reais=v=>(v<0?'−':'')+'R$ '+Math.abs(Math.round(v)).toLocaleString('pt-BR');
/** número com mola: persegue o alvo, passa do ponto e volta */
export const mola=(w=16,d=.4)=>{let p=null,v=0;const f=(a,dt)=>{if(p===null)p=a;const n=Math.max(1,Math.ceil(dt/.008)),e=dt/n;for(let i=0;i<n;i++){v+=(w*w*(a-p)-2*d*w*v)*e;p+=v*e}return p};f.empurra=k=>v+=k;f.zera=()=>{p=null;v=0};return f};
export function ajusta(c){const p=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return null;const W=Math.round(w*p),H=Math.round(h*p);if(c.width!=W||c.height!=H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(p,0,0,p,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round';return{g,w,h}}
export const papel=(g,cam,cor,l=3)=>{g.lineJoin='round';g.lineWidth=l*2+4;g.strokeStyle='#cdbff0';g.stroke(cam);g.lineWidth=l*2;g.strokeStyle='#160f30';g.stroke(cam);g.fillStyle=cor;g.fill(cam)};
