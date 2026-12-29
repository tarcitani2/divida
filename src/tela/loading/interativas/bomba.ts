import { limita, type Cena } from '../quadro.ts'

type Ponto = [number, number]
const [Y, X, CX] = [302, 112, 268]
const bezier = (m: Ponto[], k: number) => [0, 1].map((e) => (1 - k) ** 3 * m[0]![e]! + 3 * (1 - k) ** 2 * k * m[1]![e]! + 3 * (1 - k) * k * k * m[2]![e]! + k ** 3 * m[3]![e]!) as Ponto

/** Cada toque é uma bombada. Parou, murcha. Encheu demais, já sabe. */
export const bomba: Cena = {
  id: 'bomba',
  frase: 'enchendo o servidor',
  desenha(p, { t, golpes, desde, dt, mem, esq, dir }) {
    const novos = golpes - (mem.golpes ?? golpes)
    mem.golpes = golpes
    mem.ar = limita((mem.ar ?? 0) + novos * 0.05 - dt * 0.09)
    if (mem.ar >= 1 && !mem.pum) mem.pum = t
    const e = mem.pum ? t - mem.pum : -1
    if (e > 3) mem.pum = mem.ar = 0
    if (e >= 0) mem.ar = mem.raio = mem.vel = 0
    // o tamanho persegue o ar com mola: cada bombada faz o corpo inteiro ondular
    const passo = Math.min(dt, 0.03)
    mem.vel = (mem.vel ?? 0) + ((mem.ar - (mem.raio ?? 0)) * 260 - (mem.vel ?? 0) * 9) * passo
    const ar = (mem.raio = limita((mem.raio ?? 0) + mem.vel * passo, 0, 1.15))
    const h = desde < 0.09 ? desde / 0.09 : Math.max(0, 1 - (desde - 0.09) * 4.2)
    // mangueira, com o caroço de ar passando
    const tubo: Ponto[] = [[X + 8, Y - 6], [X + 50, Y + 14], [CX - 90, Y - 30], [CX - 22 - ar * 20, Y - 20 - ar * 34]]
    p.risco(5, (q) => { q.moveTo(...tubo[0]!); q.bezierCurveTo(...tubo[1]!, ...tubo[2]!, ...tubo[3]!) })
    if (desde * 3.4 < 1) p.bolha(...bezier(tubo, desde * 3.4), 7.5 * Math.sin(desde * 3.4 * Math.PI) + 2.5)
    p.peca((c) => { const w = 10 + h * 4; c.moveTo(X - 7, Y - 44); c.quadraticCurveTo(X - w, Y - 20, X - 7, Y); c.lineTo(X + 7, Y); c.quadraticCurveTo(X + w, Y - 20, X + 7, Y - 44); c.closePath() })
    p.peca((c) => c.roundRect(X - 20, Y - 6, 40, 6, 3))
    const alca = Y - 86 + h * 36
    p.risco(5, (q) => { q.moveTo(X, Y - 44); q.lineTo(X, alca) })
    p.peca((c) => c.roundRect(X - 18, alca - 5, 36, 9, 4))
    p.rato(X - 44, Y, 0, 'bomba', t, 1, 1.6, { h, mx: 42 / 1.6, my: (alca - Y) / 1.6 })
    if (e < 0) {
      const sobe = Math.max(0, ar - 0.45) * 46
      p.rato(CX + (ar > 0.75 ? Math.sin(t * 60) * 2.4 : 0), Y - sobe + Math.sin(t * 5) * sobe * 0.12, 1, ar > 0.12 ? 'voa' : 'danca', t, -1, 1.35, { gordo: ar * 1.15 })
    } else if (e < 2.3) {
      const em = (z: number): Ponto => [limita(200 + Math.sin(z * 1.3) * 230, esq, dir), 150 + Math.cos(z * 1.9) * 120]
      p.em(...em(e * 4.2), () => p.rato(0, 30, 1, 'voa', t, 1, 1.5 - e * 0.3), e * 10)
      p.fumaca(CX, Y - 90, e / 0.8, 90)
      for (let i = 1; i < 7; i++) p.bolha(...em(e * 4.2 - i * 0.16), 8 - i)
    } else p.rato(CX, Y, 1, 'tonto', t, -1, 1.45)
    p.rato(352, Y, 2, (e >= 0 && e < 1.2) || ar > 0.7 ? 'treme' : ar > 0.3 ? 'acena' : 'danca', t, -1, 1.2)
  },
}
