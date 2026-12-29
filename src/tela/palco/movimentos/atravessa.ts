import { type Movimento } from './movimento.ts'

/** Cruza o palco sem parar. */
export const atravessa: Movimento = (_, { y, esquerda, direita, t }) => ({ x: esquerda - 80 + ((t * 150) % (direita - esquerda + 160)), y: y - Math.abs(Math.sin(t * 8)) * 4, giro: Math.sin(t * 8) * 0.04 })
