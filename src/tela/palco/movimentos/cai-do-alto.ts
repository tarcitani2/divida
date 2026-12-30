import { amassado, type Movimento } from './movimento.ts'

/** Despenca, achata e treme. */
export const caiDoAlto: Movimento = (p, { x, y, tranco, t }) => {
  const k = p ** 2.4
  return { x, y: y - (1 - k) * (y + 120), giro: p < 1 ? Math.sin(t * 2) * 0.09 : -0.09 + tranco * 0.2, ...amassado(tranco) }
}
