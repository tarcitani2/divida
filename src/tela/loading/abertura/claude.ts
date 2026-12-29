import { entre, mistura, suave, treme, type Cena } from '../quadro.ts'
import type { TipoDeRato } from '../../ratos/rato.ts'

const [LINHA1, LINHA2] = ['desenvolvido com', 'Claude AI']
const Y = 300
const TECLAS = [92, 200, 308]
/** Começo e ritmo de cada linha, quando o acento aparece e quando ele é arrancado. */
const [T1, D1, T2, D2, ACENTO, ARRANCA] = [0.7, 0.075, 2.25, 0.27, 4.6, 5.75]
const FIM1 = T1 + LINHA1.length * D1
const FIM2 = T2 + LINHA2.length * D2

/** "Desenvolvido com Claude AI": três ratos num teclado gigante. Sai um acento a mais e alguém arranca. */
export const claude: Cena = {
  id: 'claude',
  frase: '',
  dura: 8.4,
  desenha(p, { t, esq, dir }) {
    const { g } = p
    const n1 = Math.max(0, Math.min(LINHA1.length, Math.floor((t - T1) / D1)))
    const n2 = Math.max(0, Math.min(LINHA2.length, Math.floor((t - T2) / D2)))
    const fonte = (tamanho: number) => (g.font = `${tamanho}px 'Patrick Hand', cursive`)
    Object.assign(g, { fillStyle: p.cor, textBaseline: 'alphabetic', textAlign: 'left' })
    fonte(29)
    const inicio1 = 200 - g.measureText(LINHA1).width / 2
    g.fillText(LINHA1.slice(0, n1), inicio1, 112)
    const fim1 = inicio1 + g.measureText(LINHA1.slice(0, n1)).width
    fonte(66)
    const largura2 = g.measureText(LINHA2).width
    const inicio2 = 200 - largura2 / 2
    let x = inicio2
    ;[...LINHA2.slice(0, n2)].forEach((c, i) => {
      fonte(66)
      const w = g.measureText(c).width
      p.borracha(x + w / 2, 184, 1 - treme(t - T2 - (i + 1) * D2, 24, 6) * 0.4, () => p.letra(c, 66, { vao: 0 }))
      x += w
    })
    // cursor: duas piscadas por segundo
    if ((t * 1.8) % 1 < 0.6) {
      g.fillStyle = p.cor
      if (n1 < LINHA1.length) g.fillRect(fim1 + 4, 90, 3, 24)
      else g.fillRect(x + 7, 136, 5, 50)
    }
    // o acento que ninguém pediu
    fonte(66)
    const ix = inicio2 + largura2 - g.measureText('I').width / 2
    if (t > ACENTO) {
      let [ax, ay, giro] = [ix + 3, 128, -0.85]
      if (t > ARRANCA - 0.35 && t < ARRANCA) giro += Math.sin(t * 60) * 0.25
      if (t >= ARRANCA) {
        const k = entre(t, ARRANCA, ARRANCA + 0.75)
        ax = mistura(ix + 3, TECLAS[2]! - 2, k)
        ay = mistura(128, Y - 84, k * k) - Math.sin(k * Math.PI) * 26
        giro += k * 7.2
        const d = t - ARRANCA - 0.75
        if (k === 1) [ay, giro] = [Y - 84 - Math.abs(Math.sin(d * 7)) * Math.exp(-d * 2.4) * 26, 0.12 + Math.sin(t * 9) * 0.1]
      }
      const s = entre(t, ACENTO, ACENTO + 0.12)
      p.em(ax, ay, () => p.risco(9 * s, (q) => { q.moveTo(-9 * s, 0); q.lineTo(9 * s, 0) }), giro)
    }
    /** Segundos desde a última batida deste rato. */
    const batida = (i: number) => {
      if (t < T1) return 9
      if (t < FIM1) return (t - T1 + i * 0.09) % 0.27
      if (t < FIM2) return Math.floor((t - T2) / D2) % 3 === i && t >= T2 ? (t - T2) % D2 : 9
      return 9
    }
    TECLAS.forEach((tx, i) => {
      const d = batida(i)
      const afunda = d < 0.09 ? d / 0.09 : Math.max(0, 1 - (d - 0.09) * 9)
      const h = 9 * afunda
      p.peca((c) => c.roundRect(tx - 48, Y + 3, 96, 26, 7))
      p.peca((c) => c.roundRect(tx - 41, Y - 12 + h, 82, 24, 6))
      const chegou = suave(entre(t, 0.05 + i * 0.12, 0.65 + i * 0.08))
      const px = mistura(i === 2 ? dir + 60 : esq - 60 - i * 30, tx, chegou)
      const digita = t >= T1 && t < FIM2
      const salto = digita ? Math.max(0, Math.sin(Math.min(1, d / 0.27) * Math.PI)) : 0
      if (i === 1 && t > ACENTO + 0.45 && t < ARRANCA + 0.5) {
        // sobe, arranca e cai de volta na tecla
        const [s, f] = [entre(t, ACENTO + 0.45, ACENTO + 1), entre(t, ARRANCA, ARRANCA + 0.5)]
        const [X, Z] = [mistura(tx, ix - 20, suave(s)), mistura(Y - 12, 220, suave(s)) - Math.sin(s * Math.PI) * 24]
        return p.rato(mistura(X, tx, f), mistura(Z, Y - 12, f * f), 1, s < 1 || f > 0 ? 'voa' : 'ergue', t, 1, 1.15)
      }
      p.rato(px, Y - 12 + h - salto * 20, i as TipoDeRato, chegou < 1 ? 'corre' : digita ? 'pula' : t < ARRANCA + 0.7 ? 'treme' : i === 2 && t < ARRANCA + 1.5 ? 'tonto' : 'danca', t, i === 2 ? -1 : 1, 1.15, { h: salto, solo: afunda })
    })
  },
}
