/** Os instrumentos da bandinha, todos feitos na hora. Tempo em segundos do relógio do áudio. */
export function criaBanda(ctx: BaseAudioContext, saida: AudioNode, ruido: AudioBuffer) {
  const mesa = (v: number) => {
    const g = new GainNode(ctx, { gain: v })
    g.connect(saida)
    return g
  }
  const [tubas, cordas, peles, sopros, foles, metais] = [mesa(0.5), mesa(0.4), mesa(0.22), mesa(0.17), mesa(0.055), mesa(0.1)]
  // o assobio ecoa, como quem vem de longe
  const eco = new DelayNode(ctx, { delayTime: 0.45 })
  const volta = new GainNode(ctx, { gain: 0.28 })
  sopros.connect(eco).connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2200 })).connect(volta)
  volta.connect(eco)
  volta.connect(saida)

  /** Sobe até o pico e cai sem estalo. */
  const envelope = (para: AudioNode, t: number, ataque: number, pico: number, fim: number) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(pico, t + ataque)
    g.gain.exponentialRampToValueAtTime(0.001, t + fim)
    g.connect(para)
    return g
  }
  const oscila = (type: OscillatorType, f: number, t: number, dura: number, para: AudioNode, detune = 0) => {
    const o = new OscillatorNode(ctx, { type, frequency: f, detune })
    o.connect(para)
    o.start(t)
    o.stop(t + dura + 0.03)
    return o
  }
  // corda dedilhada (Karplus-Strong), guardada por nota
  const prontas = new Map<number, AudioBuffer>()
  const corda = (f: number) => {
    let b = prontas.get(f)
    if (!b) {
      const n = Math.floor(ctx.sampleRate * 0.9)
      b = ctx.createBuffer(1, n, ctx.sampleRate)
      const d = b.getChannelData(0)
      const p = Math.round(ctx.sampleRate / f)
      const anel = new Float32Array(p)
      let a = 0
      for (let i = 0; i < p; i++) anel[i] = a = a * 0.35 + (Math.random() * 2 - 1) * 0.65
      for (let i = 0; i < n; i++) {
        const [j, k] = [i % p, (i + 1) % p]
        d[i] = anel[j]!
        anel[j] = (anel[j]! * 0.5 + anel[k]! * 0.5) * 0.991
      }
      prontas.set(f, b)
    }
    return b
  }
  let ultimaDoAssobio: number | null = null

  return {
    tuba(t: number, f: number, v = 1, dura = 0.42) {
      const filtro = new BiquadFilterNode(ctx, { type: 'lowpass' })
      filtro.frequency.setValueAtTime(700, t)
      filtro.frequency.exponentialRampToValueAtTime(180, t + 0.3)
      filtro.connect(envelope(tubas, t, 0.018, 0.8 * v, dura))
      oscila('sawtooth', f, t, dura, filtro)
      oscila('sine', f, t, dura, filtro)
    },
    /** Acorde rasgado: as notas entram uma atrás da outra. */
    rasga(t: number, notas: number[], v = 1, vao = 0.011, dura = 0.32) {
      notas.forEach((f, i) => {
        const b = new AudioBufferSourceNode(ctx, { buffer: corda(f) })
        b.connect(envelope(cordas, t + i * vao, 0.002, 0.55 * v, dura))
        b.start(t + i * vao)
        b.stop(t + i * vao + dura + 0.05)
      })
    },
    pele(t: number, f: number, v: number, dura: number, Q = 1.1) {
      const b = new AudioBufferSourceNode(ctx, { buffer: ruido, loop: true })
      b.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: f, Q })).connect(envelope(peles, t, 0.002, v, dura))
      b.start(t, Math.random())
      b.stop(t + dura + 0.02)
    },
    assobia(t: number, f: number, dura: number, v = 1) {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.9 * v, t + 0.03)
      g.gain.setValueAtTime(0.8 * v, t + Math.max(0.04, dura - 0.05))
      g.gain.linearRampToValueAtTime(0, t + dura)
      g.connect(sopros)
      const o = oscila('sine', f, t, dura, g)
      o.frequency.setValueAtTime(ultimaDoAssobio ?? f * 0.94, t)
      o.frequency.exponentialRampToValueAtTime(f, t + 0.045)
      const treme = ctx.createGain()
      treme.gain.setValueAtTime(0, t)
      treme.gain.linearRampToValueAtTime(f * 0.011, t + Math.min(0.3, dura * 0.7))
      treme.connect(o.frequency)
      oscila('sine', 5.6, t, dura, treme)
      ultimaDoAssobio = f
    },
    respira: () => void (ultimaDoAssobio = null),
    fole(t: number, notas: number[], dura: number, v = 1) {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.8 * v, t + 0.12)
      g.gain.linearRampToValueAtTime(0.45 * v, t + dura * 0.8)
      g.gain.linearRampToValueAtTime(0, t + dura)
      g.connect(foles)
      const filtro = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1500 })
      filtro.connect(g)
      for (const f of notas) for (const d of [-6, 5]) oscila('sawtooth', f, t, dura, filtro, d)
    },
    metal(t: number, f: number, dura: number, v = 1) {
      const filtro = new BiquadFilterNode(ctx, { type: 'lowpass', Q: 2 })
      filtro.frequency.setValueAtTime(500, t)
      filtro.frequency.linearRampToValueAtTime(2600, t + 0.06)
      filtro.connect(envelope(metais, t, 0.02, v, dura))
      oscila('sawtooth', f, t, dura, filtro, -4)
      oscila('sawtooth', f, t, dura, filtro, 5)
    },
    /** Piano de circo: duas cordas brigadas entre si. */
    piano(t: number, f: number, dura: number, v = 1) {
      const g = envelope(cordas, t, 0.003, 0.34 * v, dura)
      oscila('triangle', f, t, dura, g, -9)
      oscila('triangle', f * 2, t, dura, g, 11)
    },
    cuica(t: number, de: number, ate: number, v = 1) {
      const filtro = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 900, Q: 3 })
      filtro.connect(envelope(metais, t, 0.03, 1.6 * v, 0.24))
      const o = oscila('sawtooth', de, t, 0.24, filtro)
      o.frequency.setValueAtTime(de, t)
      o.frequency.exponentialRampToValueAtTime(ate, t + 0.18)
    },
  }
}
export type Banda = ReturnType<typeof criaBanda>
