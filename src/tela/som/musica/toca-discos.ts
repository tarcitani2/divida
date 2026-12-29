import type { Canal } from '../canais.ts'
import { criaBanda, type Banda } from './banda.ts'
import { faixas } from './faixas.ts'

interface Mesa {
  ctx: AudioContext
  canais: Record<Canal, GainNode>
  ruido: AudioBuffer
}
const ADIANTE = 0.9
const RITMO = 250

/** Toca uma faixa por vez, marcando um pouco à frente do relógio. Ao voltar, cada uma continua de onde parou. */
export function criaTocaDiscos({ ctx, canais, ruido }: Mesa) {
  const parou = new Map<string, { i: number; volta: number }>()
  let agora: { id: string; ganho: GainNode; relogio: ReturnType<typeof setInterval> } | null = null
  let zona = 'centrao'

  const para = () => {
    if (!agora) return
    const { ganho, relogio } = agora
    clearInterval(relogio)
    ganho.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
    setTimeout(() => ganho.disconnect(), 1800)
    agora = null
  }
  return {
    zona: (z: string) => void (zona = z),
    toca(id: string | null) {
      if (id === agora?.id) return
      para()
      const faixa = id && faixas[id]
      if (!id || !faixa) return
      const ganho = new GainNode(ctx, { gain: 0 })
      ganho.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4)
      ganho.connect(canais.musica)
      const banda: Banda = criaBanda(ctx, ganho, ruido)
      const onde = parou.get(id) ?? { i: 0, volta: 0 }
      parou.set(id, onde)
      let t = ctx.currentTime + 0.2
      const marca = () => {
        if (ctx.state !== 'running') return
        // a aba dormiu: segue do agora, sem despejar tudo de uma vez
        if (t < ctx.currentTime) t = ctx.currentTime + 0.1
        while (t < ctx.currentTime + ADIANTE) {
          faixa.toca(banda, { ...onde, t, e: faixa.colcheia, zona })
          t += faixa.colcheia * 4
          if (++onde.i === faixa.compassos) Object.assign(onde, { i: 0, volta: onde.volta + 1 })
        }
      }
      marca()
      agora = { id, ganho, relogio: setInterval(marca, RITMO) }
    },
  }
}
