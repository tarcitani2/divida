import { type Movimento } from './movimento.ts'

/** Está quieto; na virada, sai andando por conta própria. */
export const vaiEmbora: Movimento = (p, { x, y, direita, t, tranco }) => {
  const s = p < 1 ? 0 : t - 4
  return { x: Math.min(direita + 120, x + s * s * 40), y: y - (p < 1 ? 0 : Math.abs(Math.sin(t * 9)) * 9), giro: p < 1 ? tranco * 0.1 : Math.sin(t * 9) * 0.09 }
}
