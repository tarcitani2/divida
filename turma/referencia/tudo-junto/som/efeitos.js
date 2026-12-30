// Uma receita por evento. Assinatura: (ctx, saída, quando, {n, tom, ruido}).
const env=(ctx,s,t,pico,ataque,cai)=>{const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pico,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+ataque+cai);g.connect(s);return g};
const nota=(ctx,s,t,f0,f1,dur,pico,tipo='sine',ataque=.004)=>{const o=ctx.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur*.8);o.connect(env(ctx,s,t,pico,ataque,dur));o.start(t);o.stop(t+dur+.1)};
const chiado=(ctx,s,t,buf,f,q,dur,pico,tipo='bandpass',f1=f)=>{const b=ctx.createBufferSource(),k=ctx.createBiquadFilter();b.buffer=buf;b.loop=true;k.type=tipo;k.Q.value=q;k.frequency.setValueAtTime(f,t);k.frequency.exponentialRampToValueAtTime(f1,t+dur);b.connect(k);k.connect(env(ctx,s,t,pico,.002,dur));b.start(t,Math.random());b.stop(t+dur+.1)};
const toc=(ctx,s,t,f,pico,r)=>{nota(ctx,s,t,f*1.5,f,.07,pico,'triangle',.001);chiado(ctx,s,t,r,f*3.2,1.5,.025,pico*.7)};
const guincho=(ctx,s,t,f,dur,pico)=>{nota(ctx,s,t,f,f*1.55,dur,pico,'sine',.01);nota(ctx,s,t+.004,f*2.01,f*3,dur*.8,pico*.22,'triangle',.01)};
export const receitas={
 // focinho pula para outro item: pauzinho seco; de vez em quando, um guinchinho
 'menu-passa':(c,s,t,{n,tom,ruido})=>{toc(c,s,t,[620,700,560,660][n%4]*tom,.75,ruido);if(n%4==1)guincho(c,s,t+.03,1750*tom,.06,.10)},
 // dentada no item: "nhac" e duas notas do tema
 'menu-escolhe':(c,s,t,{tom,ruido})=>{chiado(c,s,t+.10,ruido,900,1.2,.05,.7,'bandpass',2600);toc(c,s,t+.13,240*tom,.6,ruido);chiado(c,s,t+.135,ruido,3200,.8,.03,.35);nota(c,s,t+.15,587,587,.22,.20,'triangle');nota(c,s,t+.23,880,880,.34,.20,'triangle');guincho(c,s,t+.17,1500*tom,.09,.06)},
 'menu-volta':(c,s,t,{tom,ruido})=>{chiado(c,s,t,ruido,2400,.9,.16,.28,'bandpass',500);toc(c,s,t+.12,300*tom,.4,ruido);nota(c,s,t+.12,587,440,.24,.16,'triangle')},
 // buzina de bicicleta murcha
 'menu-erro':(c,s,t,{tom})=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1300;f.Q.value=5;f.connect(s);nota(c,f,t,330*tom,300*tom,.12,.22,'sawtooth',.01);nota(c,f,t+.15,290*tom,150*tom,.32,.24,'sawtooth',.01)},
 'carimbo':(c,s,t,{tom,ruido})=>{nota(c,s,t,170*tom,70,.12,1,'sine',.002);chiado(c,s,t,ruido,1500,.7,.05,.8);chiado(c,s,t+.07,ruido,4200,1,.04,.10)},
 // holofote de teatro ligando e desligando
 'luz-acende':(c,s,t,{tom,ruido})=>{toc(c,s,t,190,1.1,ruido);chiado(c,s,t+.01,ruido,5200,2,.05,.25);nota(c,s,t+.03,120,124,.5,.10,'sawtooth',.05);nota(c,s,t+.05,880*tom,1175*tom,.25,.10,'sine',.02)},
 'luz-apaga':(c,s,t,{tom,ruido})=>{toc(c,s,t,150,1.1,ruido);nota(c,s,t+.02,660*tom,260*tom,.28,.12,'sine',.01)}};
