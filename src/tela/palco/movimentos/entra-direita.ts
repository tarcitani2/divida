import { type Movimento } from './movimento.ts'

/** Entra correndo pela direita e freia. */
export const entraDireita: Movimento = (p, { x, y, direita, tranco, t }) => ({ x: p < 1 ? direita + 120 - (direita + 120 - x) * p * p : x - tranco * 7, y: p < 1 ? y - Math.abs(Math.sin(t * 9)) * 1.6 : y, giro: Math.abs(tranco) * 0.07 })
