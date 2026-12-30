import { type Cena } from '../quadro.ts'

const Y = 302

/** Pular corda. Rápido demais, a corda vira hélice e leva todo mundo. */
export const corda: Cena = {
  id: 'corda',
  frase: 'pulando etapas',
  desenha(p, { t, v, fase, dt, mem }) {
    const antes = mem.alto ?? 0
    mem.sobe = v > 0.64 ? Math.min(130, (mem.sobe ?? 0) + dt * 170) : Math.max(-520, (mem.sobe ?? 0) - dt * 620)
    const alto = (mem.alto = Math.max(0, Math.min(170 + Math.sin(t * 3) * 12, antes + mem.sobe * dt)))
    if (antes > 8 && !alto) mem.queda = t
    if (!alto && mem.sobe < 0) mem.sobe = 0
    const caiu = !!mem.queda && t - mem.queda < 1.2
    const w = fase * 5.2
    const boia = (j: number) => (alto > 0 ? Math.sin(t * 6 + j * 1.4) * Math.min(12, alto * 0.2) : 0)
    const arco = (z: number, largura: number) => {
      const c = Math.cos(z)
      const [y0, lx, rx] = [Y - alto - 66 + (alto ? 0 : c * 16), 100 - Math.sin(z) * 7, 300 + Math.sin(z) * 7]
      const meio = y0 + c * (c > 0 ? 84 : 130)
      p.risco(largura, (q) => { q.moveTo(lx, y0 + boia(0)); q.bezierCurveTo(lx + 44, meio, rx - 44, meio + Math.sin(z) * 26, rx, y0 + boia(2)) })
    }
    const cordas = () => { for (let i = 0; i <= Math.round(v * 6); i++) arco(w - i * 0.3, Math.max(0.8, 4.4 - i * 0.55)) }
    const naFrente = Math.sin(w) > 0
    if (!naFrente && !caiu) cordas()
    // o pulo antecipa a corda: agacha, estica, encolhe as pernas e amortece
    const c = Math.cos(w - 0.2)
    const h = Math.max(0, c) ** 0.8
    const solo = c < 0 ? Math.max(0, 1 - Math.abs(c + 0.28) * 2.2) : 0
    for (const [x, tipo, lado] of [[70, 0, 1], [330, 2, -1]] as const) p.rato(x, Y - alto + boia(tipo), tipo, caiu ? 'amassa' : alto > 14 ? 'voa' : 'gira', t, lado, 1.5, { f: w + Math.PI, v })
    p.rato(200, Y - (caiu ? 0 : alto + (alto ? 0 : h * (34 + v * 20))) + boia(1), 1, caiu ? (t - mem.queda! < 0.7 ? 'amassa' : 'tonto') : alto > 14 ? 'voa' : 'pula', t, 1, 1.4, { h, solo })
    if (naFrente && !caiu) cordas()
    if (caiu) for (const x of [80, 200, 320]) p.fumaca(x, Y - 6, (t - mem.queda!) / 0.9, 46)
    if (alto > 4)
      for (let i = 0; i < 9; i++) {
        const k = (t * 2.6 + i * 0.31) % 1
        p.risco(3.4 * (1 - k), (q) => { q.moveTo(40 + i * 40, Y - alto + 20 + k * 100); q.lineTo(40 + i * 40, Y - alto + 44 + k * 76) })
      }
  },
}
