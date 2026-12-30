import { amassado, type Movimento } from './movimento.ts'

/** Fica no lugar, cada vez mais nervoso, e leva o tranco. */
export const treme: Movimento = (p, { x, y, tranco, t }) => ({ x: x + Math.sin(t * 40) * p * 2, y, giro: tranco * 0.15 + Math.sin(t * 33) * p * 0.02, ...amassado(tranco) })
