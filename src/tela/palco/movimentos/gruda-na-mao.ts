import { type Movimento } from './movimento.ts'

/** Segue a mão do ator; x e y da situação são a distância até ela. */
export const grudaNaMao: Movimento = (_, { x, y, mao, t }) => ({ x: mao.x + x, y: mao.y + y, giro: -0.06 + Math.sin(t * 1.1) * 0.03 })
