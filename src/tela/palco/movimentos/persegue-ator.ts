import { type Movimento } from './movimento.ts'

/** Ronda o ator, chegando mais perto. */
export const persegueAtor: Movimento = (p, { x, y, t, tranco }) => ({ x: x + Math.sin(t * 2.6) * 130 * (1 - p * 0.75), y: y - Math.abs(Math.sin(t * 7)) * 14, giro: Math.sin(t * 7) * 0.12 + tranco * 0.2 })
