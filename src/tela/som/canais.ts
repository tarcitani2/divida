export type Canal = 'geral' | 'musica' | 'efeitos' | 'vozes'

/** Música, efeitos e vozes passam pelo geral, que tem um limitador. */
export function abreCanais(ctx: AudioContext) {
  const ganho = (valor: number, para: AudioNode) => {
    const g = ctx.createGain()
    g.gain.value = valor
    g.connect(para)
    return g
  }
  const limite = new DynamicsCompressorNode(ctx, { threshold: -9, ratio: 12, knee: 6, attack: 0.003, release: 0.18 })
  limite.connect(ctx.destination)
  const geral = ganho(0.9, limite)
  const pano = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 16_000 })
  pano.connect(geral)
  /** só a música abaixa para abrir espaço */
  const espaco = ganho(1, pano)
  const canais = { geral, musica: ganho(0.6, espaco), efeitos: ganho(0.8, geral), vozes: ganho(0.8, geral) }

  // chiado que serve de matéria-prima para quase todo efeito
  const ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = ruido.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1

  const leva = (p: AudioParam, valor: number, tempo: number) => p.setTargetAtTime(valor, ctx.currentTime, tempo)
  return {
    ctx,
    canais,
    ruido,
    volume: (canal: Canal, valor: number) => leva(canais[canal].gain, valor, 0.08),
    /** Atrás da cortina: grave e baixinho. */
    abafa: (sim: boolean) => leva(pano.frequency, sim ? 420 : 16_000, 0.18),
    /** Baixa a música para um efeito importante e volta. */
    abreEspaco(dB: number, volta: number) {
      const agora = ctx.currentTime
      espaco.gain.cancelScheduledValues(agora)
      espaco.gain.setTargetAtTime(10 ** (-dB / 20), agora, 0.02)
      espaco.gain.setTargetAtTime(1, agora + 0.25, volta / 3)
    },
  }
}
