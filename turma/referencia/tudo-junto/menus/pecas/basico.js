// Peças de menu. Não sabem em que tela estão: avisam por função.
import{som}from'../../som/index.js';import{morde,foca}from'./bico.js';
export const el=(tag,o={},...f)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(o)){if(k=='texto')e.textContent=v;else if(k.startsWith('ao'))e.addEventListener(k.slice(2).toLowerCase(),v);else if(k.startsWith('aria-'))e.setAttribute(k,String(v));else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}e.append(...f.filter(Boolean));return e};
/** palavra em letras soltas, para cada uma balançar no seu tempo */
export const letras=(texto,de=0)=>[...texto].map((c,i)=>el('b',{'aria-hidden':'true',style:`--i:${i+de}`,texto:c==' '?'\u00a0':c}));
/** item de menu: o focinho morde e só então a ação acontece. tipo 'volta' também responde ao Esc */
export function botao(texto,aoClick,o={}){let espera=0;const b=el('button',{class:'botao '+(o.tipo||''),'aria-label':texto,...(o.foco?{'data-foco':''}:{}),...(o.tipo=='volta'?{'data-volta':''}:{}),aoClick:()=>{if(b.getAttribute('aria-disabled')=='true'){som.toca('menu-erro');b.classList.remove('nega');void b.offsetWidth;b.classList.add('nega');return}if(espera)return;espera=1;som.toca(o.tipo=='volta'?'menu-volta':'menu-escolhe');morde(b).then(()=>{espera=0;if(b.isConnected)aoClick()})}},el('span',{class:'txt'},...letras(texto)));
 b.trava=v=>b.setAttribute('aria-disabled',v);return b}
export const quadro=(titulo,...f)=>el('section',{class:'quadro'},titulo&&el('h2',{'aria-label':titulo},...letras(titulo)),...f);
export function escolha(rotulo,opcoes,valor,aoMudar){const g=el('div',{class:'opcoes',role:'group','aria-label':rotulo});const pinta=()=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==valor));for(const[v,t]of opcoes)g.append(el('button',{class:'opcao',texto:t,'data-v':v,aoClick:e=>{valor=v;pinta();morde(e.currentTarget);aoMudar(v);som.toca('carimbo')}}));pinta();return el('div',{class:'linha'},el('span',{texto:rotulo}),g)}
/** janela por cima da tela; devolve { no, fecha } */
export function janela(titulo,onde,...f){const volta=document.activeElement,no=el('div',{class:'janela',role:'dialog','aria-label':titulo},quadro(titulo,...f));onde.append(no);foca(no);return{no,fecha(){no.remove();if(volta?.isConnected)volta.focus({preventScroll:true})}}}
export const ajuda=()=>matchMedia('(pointer:coarse)').matches?null:el('p',{class:'ajuda','aria-hidden':'true',texto:'setas escolhem   ·   Enter confirma   ·   Esc volta'});
