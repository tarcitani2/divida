import { amassado, type Movimento } from './movimento.ts'

/** Brota pelo alçapão. */
export const sobeDoChao: Movimento = (p, { x, y, tranco }) => ({ x, y: y + (1 - Math.min(1, p * 1.3)) * 190, ...amassado(tranco) })
