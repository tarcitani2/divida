import { type Movimento } from './movimento.ts'

/** Desce em cordas e balança. */
export const pendurado: Movimento = (p, { x, y, tranco, t }) => ({ x, y: y - (1 - Math.min(1, p * 1.6)) * (y + 100), giro: Math.sin(t * 1.3) * 0.05 + tranco * 0.14 })
