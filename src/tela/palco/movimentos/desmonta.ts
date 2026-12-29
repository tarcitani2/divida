import { type Movimento } from './movimento.ts'

/** Aguenta firme e tomba de lado na virada. */
export const desmonta: Movimento = (p, { x, y, tranco, t }) => ({ x, y, giro: p < 1 ? Math.sin(t * 9) * p * 0.05 : 1.35 + tranco * 0.25 })
