// Canais: música e efeitos (com ambiente) passam pelo geral, que tem um limitador.
export function criarCanais(ctx,destino=ctx.destination){const no=(v,para)=>{const g=ctx.createGain();g.gain.value=v;g.connect(para);return g};
 const lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=12;lim.knee.value=6;lim.attack.value=.003;lim.release.value=.18;lim.connect(destino);
 const geral=no(.9,lim),filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=16000;filtro.connect(geral);
 const musica=no(.6,filtro),efeitos=no(.8,geral),fundo=no(1,filtro);
 const n=ctx.sampleRate*2,ruido=ctx.createBuffer(1,n,ctx.sampleRate),d=ruido.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const vai=(p,v,s=.08)=>p.setTargetAtTime(v,ctx.currentTime,s);
 return{ctx,musica,efeitos,fundo,ruido,volume(k,v){vai({musica,efeitos}[k].gain,v);if(k=='efeitos')vai(fundo.gain,Math.min(1,v*1.25))},/** atrás da cortina: grave e baixinho */abafa(v){vai(filtro.frequency,v?420:16000,.18)}}}
