/** O que uma receita recebe. `n` conta quantas vezes o evento tocou; `tom` varia de leve a cada vez; `peso` vai de 0 a 1. */
export interface Fogao {
  ctx: AudioContext
  saida: AudioNode
  t: number
  n: number
  tom: number
  peso: number
  /** voz de quem fala: 0 é a mais grave, 1 a mais aguda */
  timbre: number
  ruido: AudioBuffer
}
export type Receita = (f: Fogao) => void

const envelope = ({ ctx, saida }: Fogao, t: number, pico: number, ataque: number, cai: number) => {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(pico, t + ataque)
  g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + cai)
  g.connect(saida)
  return g
}

/** Nota que escorrega de uma altura a outra. */
export function nota(f: Fogao, depois: number, de: number, ate: number, dura: number, pico: number, type: OscillatorType = 'sine', ataque = 0.004) {
  const t = f.t + depois
  const o = new OscillatorNode(f.ctx, { type })
  o.frequency.setValueAtTime(de * f.tom, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, ate * f.tom), t + dura * 0.8)
  o.connect(envelope(f, t, pico, ataque, dura))
  o.start(t)
  o.stop(t + dura + 0.1)
}
/** Sopro ou raspão: chiado passando por um filtro que anda. */
export function chiado(f: Fogao, depois: number, de: number, ate: number, Q: number, dura: number, pico: number, type: BiquadFilterType = 'bandpass', ataque = 0.002) {
  const t = f.t + depois
  const b = new AudioBufferSourceNode(f.ctx, { buffer: f.ruido, loop: true })
  const k = new BiquadFilterNode(f.ctx, { type, Q })
  k.frequency.setValueAtTime(de * f.tom, t)
  k.frequency.exponentialRampToValueAtTime(ate * f.tom, t + dura)
  b.connect(k).connect(envelope(f, t, pico, ataque, dura))
  b.start(t, Math.random())
  b.stop(t + dura + ataque + 0.1)
}
/** Pauzinho seco. */
export function toc(f: Fogao, depois: number, altura: number, pico: number) {
  nota(f, depois, altura * 1.5, altura, 0.07, pico, 'triangle', 0.001)
  chiado(f, depois, altura * 3.2, altura * 3.2, 1.5, 0.025, pico * 0.7)
}
export function guincho(f: Fogao, depois: number, altura: number, dura: number, pico: number, sobe = 1.55) {
  nota(f, depois, altura, altura * sobe, dura, pico, 'sine', 0.01)
  nota(f, depois + 0.004, altura * 2.01, altura * 2 * sobe, dura * 0.8, pico * 0.22, 'triangle', 0.01)
}
/** Voz sem palavra: dente de serra com dois formantes. */
export function voz(f: Fogao, depois: number, de: number, ate: number, dura: number, pico: number, boca: [number, number] = [700, 1200]) {
  const t = f.t + depois
  const o = new OscillatorNode(f.ctx, { type: 'sawtooth' })
  o.frequency.setValueAtTime(de * f.tom, t)
  o.frequency.exponentialRampToValueAtTime(ate * f.tom, t + dura)
  const g = envelope(f, t, pico, 0.02, dura)
  for (const frequency of boca) o.connect(new BiquadFilterNode(f.ctx, { type: 'bandpass', frequency, Q: 6 })).connect(g)
  o.start(t)
  o.stop(t + dura + 0.15)
}
