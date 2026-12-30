import { type Movimento } from './movimento.ts'

/** Incha e some na virada. */
export const explode: Movimento = (p, { x, y, t }) => {
  const k = 1 + p * p * 0.35 + Math.sin(t * 30) * p * 0.03
  return { x, y, sx: k, sy: k, alfa: p < 1 ? 1 : 0 }
}
