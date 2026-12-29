import { entre, FUNDO, mistura, suave, treme, type Cena } from '../quadro.ts'

const [X, L, Y] = [58, 284, 262]
const nivel = (t: number) => (t < 3.6 ? suave(entre(t, 0.4, 3.6)) * 0.92 : t < 6.6 ? 0.92 - (Math.floor(entre(t, 3.9, 6.6) * 9) / 9) * 0.86 : 0.06)

/** A barra de carregamento é de queijo. Durou pouco. */
export const queijo: Cena = {
  id: 'queijo',
  frase: 'enchendo a barra',
  dura: 9,
  porcento: (t) => nivel(t) * 100,
  desenha(p, { t, dir }) {
    const { g } = p
    const w = Math.max(12, L * nivel(t))
    const fim = X + w
    const come = t >= 3.9 && t < 6.6
    const m = (t * 3.3) % 1
    const onda = t < 3.6 ? Math.sin(t * 14) * 3.2 : (come ? treme(((m + 0.54) % 1) / 3.3, 30, 9) : 0) * 9
    const pisa = t < 3.6 ? fim - 44 : Math.min(360, fim + 44)
    // o tubo afunda onde eles pisam
    const topo = (c: Path2D, a: number, b: number, y: number, s = 1) => {
      for (let i = 0; i <= 16; i++) {
        const x = mistura(a, b, i / 16)
        c.lineTo(x, y + Math.max(0, 1 - Math.abs(x - pisa) / 70) ** 2 * (5 + onda) * s)
      }
    }
    const tubo = (folga: number) => (c: Path2D) => {
      c.moveTo(X - 4 - folga, Y)
      topo(c, X - 4, X + L + 4, Y - 4 - folga)
      c.lineTo(X + L + 4 + folga, Y + 41)
      topo(c, X + L, X, Y + 42 + folga, 0.55)
      c.closePath()
    }
    p.peca(tubo(5))
    p.peca(tubo(0), { cor: FUNDO, vao: 0 })
    g.save()
    g.beginPath()
    g.rect(X, Y - 10, w, 70)
    g.clip()
    p.peca((c) => { c.moveTo(X, Y + 4); topo(c, X, X + L, Y); topo(c, X + L, X, Y + 38, 0.55); c.closePath() }, { vao: 0 })
    g.fillStyle = FUNDO
    for (let i = 0; i < 9; i++) {
      const mexe = Math.sin(t * 9 + i)
      g.beginPath()
      g.ellipse(X + 18 + i * 33, Y + 13 + (i % 3) * 8 + mexe * 1.2, 6 - (i % 2) * 2 + mexe * 0.8, 5 - (i % 2) - mexe * 0.8, 0, 0, 7)
      g.fill()
    }
    // marcas de dente na ponta
    if (t >= 3.9) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(fim + 1, Y + 5 + i * 11.5, 6.6, 0, 7); g.fill() }
    g.restore()
    const afunda = 5 + onda
    if (t < 3.7) p.rato(fim - 46, Y - 9 + afunda, 0, 'empurra', t)
    else if (t < 6.9) p.rato(X + 12, Y - 9, 0, t < 4.3 ? 'cansado' : t < 5.5 ? 'parado' : 'treme', t)
    // quem come engorda a cada mordida
    const gordo = entre(t, 3.9, 6.6) * 0.3
    if (t < 3.9) p.rato(mistura(dir + 60, 366, suave(entre(t, 1.8, 3))), Y - 9 + (t > 3 ? afunda * 0.3 : 0), 2, t < 3 ? 'corre' : 'danca', t, -1)
    else if (t < 6.9) p.rato(Math.min(366, fim + 44), Y - 9 + afunda, 2, t < 6.6 ? 'morde' : 'treme', t, -1, 1.6, { gordo })
    if (come)
      for (let i = 0; i < 6; i++)
        p.em(fim + (i - 2) * 22 * m, Y - 18 - Math.sin(m * 3) * (16 + i * 5), () => { g.fillStyle = p.cor; g.fillRect(-3.5, -2.5, 7 * (1 - m), 5 * (1 - m)) }, m * 9 + i)
    if (t >= 6.9) {
      const k = entre(t, 6.9, 8.7)
      p.rato(mistura(fim + 44, dir + 150, k), Y - 9, 2, 'corre', t * 0.85, 1, 1.6, { gordo })
      p.rato(mistura(X + 12, dir + 70, k * k), Y - 9, 0, 'persegue', t, 1, 1.6, { marreta: true })
    }
  },
}
