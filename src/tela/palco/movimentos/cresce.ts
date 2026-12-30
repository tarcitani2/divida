import { type Movimento } from './movimento.ts'

/** Aparece do nada com elástico na virada. */
export const cresce: Movimento = (p, { x, y, tranco, t }) => {
  const k = p < 1 ? 0 : 1 + tranco * 0.4
  return { x, y, giro: Math.sin(t * 4) * 0.05, sx: k, sy: k }
}
