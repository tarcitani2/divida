import { entre, FUNDO, mistura, suave, treme, type Cena } from '../quadro.ts'

const [Y, FOGO] = [300, 2.9]

/** Rato-bala dá a volta na tela até voltar para casa. */
export const canhao: Cena = {
  id: 'canhao',
  frase: 'enviando os dados',
  dura: 9.2,
  desenha(p, { t, esq, dir }) {
    const { g } = p
    const d = t - FOGO
    const recuo = d > 0 ? Math.exp(-d * 4) * Math.cos(d * 9) * 30 : 0
    const puxa = suave(entre(t, 2.1, FOGO))
    const balanco = t < FOGO ? Math.sin(t * (14 + puxa * 30)) * 0.03 * (1 + puxa * 2) : 0
    // o cano engole ar, incha, cospe e fica balançando
    const incha = t < FOGO ? 1 + puxa * 0.42 : 1 - treme(d, 19, 3.4) * 0.38
    const comprido = t < FOGO ? 1 - puxa * 0.24 : 1 + treme(d, 19, 3.4) * 0.42
    p.em(96 - recuo - puxa * 9, Y - 34, () => {
      if (t < FOGO) p.rato(70 - puxa * 24, 18, 1, t < 1.9 ? 'acena' : 'treme', t, 1, 1.25)
      g.scale(comprido, 1)
      p.peca((c) => {
        const [bojo, boca] = [27.6 * incha, 20 * (2 - incha)]
        c.moveTo(-30, -24)
        c.quadraticCurveTo(-56, 0, -30, 24)
        c.bezierCurveTo(0, bojo, 30, bojo, 74, boca)
        c.lineTo(74, -boca)
        c.bezierCurveTo(30, -bojo, 0, -bojo, -30, -24)
        c.closePath()
      })
      const aro = 27 * (d > 0 ? 1 + treme(d, 19, 3.4) * 0.35 : 1 - puxa * 0.3)
      p.peca((c) => c.roundRect(68, -aro, 14, aro * 2, 5))
    }, -0.5 + balanco + recuo * 0.008)
    p.em(88 - recuo, Y - 20, () => {
      p.bolha(0, 0, 20)
      for (let i = 0; i < 4; i++) p.em(0, 0, () => p.risco(3, (q) => { q.moveTo(-17, 0); q.lineTo(17, 0) }, FUNDO), (i * Math.PI) / 4)
    }, -recuo * 0.06)
    if (t < FOGO) {
      const queima = entre(t, 1.4, FOGO)
      const [X, Z] = [mistura(18, 54, queima), mistura(Y - 52, Y - 30, queima)]
      p.risco(3, (q) => { q.moveTo(56, Y - 24); q.quadraticCurveTo(40 + Math.sin(t * 8) * 5, Y - 60, X, Z) })
      if (t > 1.3) for (let i = 0; i < 7; i++) { const a = t * 30 + i * 1.3; const r = 8 + Math.sin(t * 50 + i * 2) * 6; p.risco(3, (q) => { q.moveTo(X, Z); q.lineTo(X + Math.cos(a) * r, Z + Math.sin(a) * r) }) }
    }
    const palhaco = t < 1.1 ? mistura(dir + 50, 258, suave(entre(t, 0, 1.1))) : t < FOGO ? mistura(258, 276, entre(t, 2, 2.5)) : mistura(276, 262, entre(t, 4.3, 4.8))
    if (t < 6.95) p.rato(palhaco, Y, 2, t < 1.1 ? 'corre' : t < 2 ? 'danca' : t < FOGO ? 'treme' : t < FOGO + 1.2 ? 'tonto' : t < 5.4 ? 'parado' : 'acena', t, -1, 1.5)
    // três voos: um grande, um longe e um de cabeça para baixo
    const voo = (a: number, b: number, [x0, y0]: [number, number], [x1, y1]: [number, number], escala: number, volta: number) => {
      if (t < a || t > b) return
      const q = entre(t, a, b)
      p.em(mistura(x0, x1, q), mistura(y0, y1, q) - Math.sin(q * Math.PI) * 60, () => p.rato(0, 25 * escala, 1, 'voa', t, 1, escala), volta * q)
    }
    voo(FOGO, 3.6, [165, 215], [dir + 90, 40], 1.7, 1.2)
    voo(4.1, 5.1, [esq - 30, 110], [dir + 30, 90], 0.75, 6)
    voo(5.5, 6.3, [dir + 110, 130], [esq - 110, 170], 2.3, -7)
    if (t > 6.6 && t < 6.95) p.em(262, mistura(-140, Y - 70, entre(t, 6.6, 6.95) ** 2), () => p.rato(0, 30, 1, 'voa', t))
    if (t >= 6.95) {
      const s = entre(t, 8, 8.35)
      p.rato(262, Y, 2, t < 8.1 ? 'amassa' : 'tonto', t, -1, 1.5)
      p.rato(mistura(262, 326, s), mistura(Y - 20, Y, s) - Math.sin(s * Math.PI) * 60, 1, t < 8 ? 'amassa' : t < 8.35 ? 'voa' : 'acena', t, 1, 1.5)
    }
    p.fumaca(178, Y - 88, entre(t, FOGO, FOGO + 0.8), 76)
    p.fumaca(262, Y - 10, entre(t, 6.95, 7.6), 62)
  },
}
