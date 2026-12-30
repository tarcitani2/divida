import { type Movimento } from './movimento.ts'

/** Vem quicando e perde força. */
export const quica: Movimento = (p, { x, y, direita, t }) => {
  const altura = Math.abs(Math.cos(p * Math.PI * 3.5)) * 170 * (1 - p)
  return { x: x + (direita - x) * (1 - p) * 0.6, y: y - altura, giro: p < 1 ? t * 5 : 0, sy: altura < 6 && p < 1 ? 0.8 : 1 }
}
