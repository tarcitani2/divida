import { type Movimento } from './movimento.ts'

/** Entra correndo pela esquerda e freia. */
export const entraEsquerda: Movimento = (p, { x, y, esquerda, tranco, t }) => ({ x: p < 1 ? esquerda - 120 + (x - esquerda + 120) * p * p : x + tranco * 7, y: p < 1 ? y - Math.abs(Math.sin(t * 9)) * 1.6 : y, giro: -Math.abs(tranco) * 0.07 })
