import { entre, FUNDO, mistura, treme, type Cena, type Papel } from '../quadro.ts'

const [Y, CAI] = [300, 5.6]
const bigorna = (p: Papel) =>
  p.peca((c) => {
    for (const [i, [x, y]] of ([[-34, 0], [34, 0], [20, -14], [16, -26], [52, -36], [52, -46], [-40, -46], [-22, -26], [-22, -14]] as const).entries()) i ? c.lineTo(x, y) : c.moveTo(x, y)
    c.closePath()
  })
const placar = (p: Papel, x: number, y: number, n: string, altura: number) =>
  p.borracha(x, y, altura, () => {
    p.peca((c) => c.roundRect(-15, -38, 30, 34, 4))
    p.em(0, -11, () => p.letra(n, 28, { cor: FUNDO, vao: 0 }))
  }, Math.sin(altura * 6) * 0.1)

/** Malabarismo com bola demais. O júri é duro. */
export const malabares: Cena = {
  id: 'malabares',
  frase: 'ensaiando o número',
  dura: 9.2,
  desenha(p, { t }) {
    const { g } = p
    const w = Math.min(t, CAI)
    const x = 172 + Math.sin(w * 1.9) * 34 * (1 + w * 0.07)
    const vx = Math.cos(w * 1.9)
    const d = t - CAI
    if (t < CAI) {
      const peso = 0.86 + Math.sin(t * 7) * 0.09 - Math.abs(vx) * 0.03
      const topo = 64 * peso
      g.save()
      g.translate(x, Y)
      g.transform(1, 0, -vx * 0.16, 1, 0, 0)
      p.borracha(0, 0, peso, () => {
        p.bolha(0, -32, 32)
        p.em(0, -32, () => p.risco(5, (q) => { q.moveTo(-28, 0); q.quadraticCurveTo(0, 10, 28, 0) }, FUNDO), (x - 172) / 32)
      })
      g.restore()
      p.rato(x + vx * 5, Y - topo + 3, 2, t > CAI - 0.45 ? 'treme' : 'ergue', t, 1, 1.5)
      const n = Math.min(5, 1 + Math.floor(t / 0.95))
      for (let i = 0; i < n; i++) {
        const volta = t * 0.75 + i / n
        const k = volta % 1
        const s = Math.floor(volta) % 2 ? 1 : -1
        const vy = Math.cos(k * Math.PI)
        p.borracha(x + s * mistura(-34, 34, k), Y - topo - 84 - Math.sin(k * Math.PI) * (60 + n * 9), 1 + Math.abs(vy) * 0.28, () => p.bolha(0, 0, 9), -s * vy * 0.5)
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const k = entre(d, 0, 1.5 + i * 0.12)
        const b = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.4
        p.borracha(x + (i - 2) * (20 + k * 34), Y - b * (150 + i * 12), 1 + (b < 0.08 && k < 0.95 ? -0.35 : b * 0.25), () => p.bolha(0, -9, 9))
      }
      p.borracha(mistura(x, 30, entre(d, 0, 1)), Y, 1 - treme(d, 20, 3) * 0.4, () => p.bolha(0, -32, 32))
      p.rato(x, Y, 2, 'amassa', t, 1, 1.5)
    }
    if (t > CAI - 0.35) {
      const queda = t < CAI ? mistura(-190, Y - 112, entre(t, CAI - 0.35, CAI) ** 2) : mistura(Y - 112, Y - 17, entre(d, 0, 0.1) ** 2)
      const bateu = d > 0.1
      p.borracha(x, queda - (bateu ? Math.abs(treme(d - 0.1, 13, 4)) * 14 : 0), bateu ? 1 - treme(d - 0.1, 26, 6) * 0.42 : 1.35, () => bigorna(p), bateu ? treme(d - 0.1, 17, 3) * 0.12 : 0)
    }
    p.fumaca(x, Y - 10, entre(d, 0.1, 0.9), 78)
    const julga = t > 6.9
    for (const [q, [X, tipo, nota]] of ([[316, 0, '3'], [372, 1, '2']] as const).entries()) {
      const pulo = t > CAI + 0.1 && t < CAI + 0.5 ? Math.sin(entre(t, CAI + 0.1, CAI + 0.5) * Math.PI) * 24 : 0
      p.rato(X, Y - pulo, tipo, julga ? 'ergue' : t < CAI - 0.4 ? 'danca' : t < CAI + 1 ? 'treme' : 'parado', julga ? t * 0.45 : t, -1, 1.3)
      const e = t - 6.9 - q * 0.12
      if (e > 0) placar(p, X - 4, Y - 78 + Math.sin(t * 3.1 + q) * 4, nota, 1 - treme(e, 20, 4) * 0.75)
    }
  },
}
