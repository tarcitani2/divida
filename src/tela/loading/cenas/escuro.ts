import { entre, FUNDO, limita, mistura, suave, treme, type Cena } from '../quadro.ts'
import type { TipoDeRato } from '../../ratos/rato.ts'

const Y = 300
const TRES: [number, TipoDeRato][] = [[136, 0], [200, 1], [264, 2]]
const [ACENDE, APAGA] = [2.7, 5.9]
const pisca = (t: number, fase: number) => ((t + fase) % 1.7 < 0.12 ? 0.12 : 1)

/** Acabou a luz. Alguém acende um fósforo. Melhor não ter acendido. */
export const escuro: Cena = {
  id: 'escuro',
  frase: 'procurando o disjuntor',
  dura: 9.4,
  desenha(p, { t, dir }) {
    const { g } = p
    const olhos = (x: number, y: number, r: number, abertos: number) => {
      for (const s of [-1, 1]) { g.fillStyle = p.cor; g.beginPath(); g.ellipse(x + s * 8, y, r, r * abertos, 0, 0, 7); g.fill() }
    }
    if (t >= ACENDE && t < APAGA) {
      // clarão chapado, com os ratos recortados em preto na frente
      const medo = t > 5.1
      const luz = suave(entre(t, ACENDE, ACENDE + 0.2)) * (1 - entre(t, APAGA - 0.12, APAGA))
      g.save()
      g.beginPath()
      g.arc(200, Y - 66, (108 + Math.sin(t * 21) * 3) * luz * (1 - treme(t - ACENDE, 17, 4) * 0.25), 0, 7)
      g.fillStyle = p.cor
      g.fill()
      g.clip()
      TRES.forEach(([x, tipo], i) => p.rato(x + (medo ? (1 - i) * 22 * suave(entre(t, 5.1, 5.35)) : 0), Y, tipo, medo ? 'treme' : i === 1 ? 'ergue' : 'danca', medo ? t : t * 0.35, i === 2 ? -1 : 1, 1.3, {}, FUNDO, p.cor))
      const [X, Z] = medo ? [214, Y - 50] : [219, Y - 76]
      p.risco(4, (q) => { q.moveTo(X, Z); q.lineTo(X + 3, Z - 15) }, FUNDO)
      const chama = Z - 36 + Math.sin(t * 19) * 2
      p.peca((c) => { c.moveTo(X + 3, chama); c.quadraticCurveTo(X + 13, Z - 18, X + 3, Z - 13); c.quadraticCurveTo(X - 7, Z - 18, X + 3, chama) }, { cor: FUNDO, vao: 0 })
      g.restore()
    }
    // o dono da casa
    const aberto = t < 4.1 ? 0 : t < 4.9 ? 0.8 - treme(t - 4.1, 15, 5) * 0.8 : t > 8.2 && t < 8.35 ? 0.06 : 0.8
    const mira = t < 7.2 ? Math.sin(t * 1.2) * 0.3 : mistura(0.9, 0, suave(entre(t, 7.5, 8)))
    if (aberto)
      for (const s of [-1, 1]) {
        const x = 200 + s * 66
        g.save()
        g.beginPath()
        g.ellipse(x, 74, 46, 36 * Math.abs(aberto), s * 0.16, 0, 7)
        Object.assign(g, { lineWidth: 9, strokeStyle: FUNDO, fillStyle: p.cor })
        g.stroke()
        g.fill()
        g.clip()
        g.fillStyle = FUNDO
        g.beginPath()
        g.ellipse(x + mira * 18, 74, t < APAGA ? 7 : 13, 35, 0, 0, 7)
        g.fill()
        g.restore()
      }
    if (t < ACENDE) TRES.forEach(([x], i) => t > 0.4 + i * 0.55 && olhos(x, Y - 62, 6, pisca(t, i * 0.6)))
    if (t >= APAGA)
      TRES.forEach(([x], i) => {
        const k = entre(t, 6.2 + (2 - i) * 0.12, 7.4 + (2 - i) * 0.12)
        if (k < 1) olhos(mistura(x, dir + 60, k * k), Y - 62 - Math.abs(Math.sin(t * 16 + i)) * (8 + k * 20), 7, pisca(t, i * 0.6))
      })
    if (t > 8.35) {
      g.globalAlpha = limita((t - 8.35) * 4)
      p.em(200, 200, () => p.letra('miau.', 34))
    }
  },
}
